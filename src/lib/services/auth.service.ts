import { prisma } from "@/db/prisma";
import { conflict, badRequest, unauthenticated } from "@/lib/http/errors";
import { hashPassword, verifyPassword, passwordProblem } from "@/lib/auth/password";
import { createSession, revokeAllSessions } from "@/lib/auth/session";
import {
  AUTH_TOKEN_TYPES,
  TOKEN_TTL_MINUTES,
  issueAuthToken,
  consumeAuthToken,
} from "@/lib/auth/tokens";
import { sendEmail } from "@/lib/providers/email";
import { passwordResetEmail } from "@/lib/email/templates";
import { env } from "@/lib/config/env";
import { logger } from "@/lib/logging/logger";
import type {
  LoginInput,
  RegisterInput,
  ForgotPasswordInput,
  ResetPasswordInput,
} from "@/lib/validation/auth.schema";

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

const RESET_LINK_INVALID = "This password reset link is invalid or has expired.";

/**
 * Always returns successfully. Whether or not an account exists, the caller
 * answers with one generic message, so the endpoint cannot be used to probe
 * which emails are registered.
 */
export async function requestPasswordReset(
  input: ForgotPasswordInput,
  ip?: string,
) {
  const user = await prisma.user.findFirst({
    where: {
      email: input.email,
      status: "ACTIVE",
      deletedAt: null,
      passwordHash: { not: null },
    },
    select: { id: true, name: true, email: true },
  });

  if (!user) return;

  const token = await issueAuthToken({
    userId: user.id,
    type: AUTH_TOKEN_TYPES.PASSWORD_RESET,
    ttlMinutes: TOKEN_TTL_MINUTES.PASSWORD_RESET,
    ip,
  });

  const resetUrl = `${env.APP_URL}/reset-password?token=${encodeURIComponent(token)}`;

  try {
    await sendEmail({
      to: user.email,
      ...passwordResetEmail(user.name, resetUrl),
    });
  } catch (error) {
    // Delivery failure must not change the response; it is logged without the
    // token-bearing URL.
    logger.error("email.password_reset.send_failed", {
      reason: error instanceof Error ? error.message : String(error),
      userId: user.id,
    });
  }

  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      action: "auth.reset_requested",
      entityType: "User",
      entityId: user.id,
      ip,
    },
  });
}

/**
 * Consumes the single-use reset token, stores the new Argon2id hash, stamps
 * email verification (resetting proves mailbox control), revokes every session
 * of the account, and audits the change.
 */
export async function resetPassword(
  input: ResetPasswordInput,
  ip?: string,
) {
  const userId = await consumeAuthToken(
    AUTH_TOKEN_TYPES.PASSWORD_RESET,
    input.token,
  );
  if (!userId) throw badRequest(RESET_LINK_INVALID);

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.status !== "ACTIVE" || user.deletedAt || !user.passwordHash) {
    throw badRequest(RESET_LINK_INVALID);
  }

  const problem = passwordProblem(input.password);
  if (problem) throw badRequest(problem, { password: problem });

  await prisma.user.update({
    where: { id: userId },
    data: {
      passwordHash: await hashPassword(input.password),
      ...(user.emailVerifiedAt ? {} : { emailVerifiedAt: new Date() }),
    },
  });

  await revokeAllSessions(userId);

  await prisma.auditLog.create({
    data: {
      actorId: userId,
      action: "auth.reset_completed",
      entityType: "User",
      entityId: userId,
      ip,
    },
  });
}
