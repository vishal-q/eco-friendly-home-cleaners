import { prisma } from "@/db/prisma";
import { conflict, badRequest, unauthenticated } from "@/lib/http/errors";
import { hashPassword, verifyPassword, passwordProblem } from "@/lib/auth/password";
import { createSession, revokeAllSessions } from "@/lib/auth/session";
import type { LoginInput, RegisterInput } from "@/lib/validation/auth.schema";

/**
 * Registration creates a CUSTOMER only. There is no public staff sign-up and no
 * seeded admin account, so no default credentials exist anywhere.
 */
export async function registerUser(input: RegisterInput) {
  const problem = passwordProblem(input.password);
  if (problem) throw badRequest(problem, { password: problem });

  const existing = await prisma.user.findUnique({
    where: { email: input.email },
  });
  if (existing) throw conflict("An account with this email already exists.");

  const customerRole = await prisma.role.findUnique({
    where: { name: "CUSTOMER" },
  });
  if (!customerRole) {
    throw new Error("Roles are not seeded. Run the seed script first.");
  }

  const passwordHash = await hashPassword(input.password);

  const user = await prisma.$transaction(async (tx) => {
    const record = await tx.user.create({
      data: {
        email: input.email,
        name: input.name,
        passwordHash,
        roles: { create: { roleId: customerRole.id } },
        consents: {
          create: { essential: true, analytics: false, marketing: false },
        },
      },
      include: { roles: { include: { role: true } } },
    });

    await tx.auditLog.create({
      data: {
        actorId: record.id,
        action: "user.registered",
        entityType: "User",
        entityId: record.id,
      },
    });

    return record;
  });

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    roles: user.roles.map((entry) => entry.role.name),
  };
}

export async function loginUser(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });

  // Constant response for unknown email and wrong password.
  if (!user?.passwordHash) throw unauthenticated();
  if (user.status !== "ACTIVE" || user.deletedAt) throw unauthenticated();

  const valid = await verifyPassword(input.password, user.passwordHash);
  if (!valid) throw unauthenticated();

  return user;
}

export async function changePassword(
  userId: string,
  current: string,
  next: string,
) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user?.passwordHash) throw unauthenticated();

  const valid = await verifyPassword(current, user.passwordHash);
  if (!valid) throw badRequest("Current password is not correct.", { current: "Incorrect password." });

  const problem = passwordProblem(next);
  if (problem) throw badRequest(problem, { password: problem });

  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: await hashPassword(next) },
  });
  await revokeAllSessions(userId);
}
