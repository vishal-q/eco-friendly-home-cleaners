import { prisma } from "@/db/prisma";
import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireUser } from "@/lib/auth/guards";
import { profileUpdateSchema } from "@/lib/validation/profile.schema";

/** Own profile only. The id comes from the session, never from the request. */
export const GET = withErrorHandling(async () => {
  const session = await requireUser();
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: session.id },
    include: { roles: { include: { role: true } } },
  });

  return ok({
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    status: user.status,
    emailVerifiedAt: user.emailVerifiedAt,
    mfaEnabled: user.mfaEnabled,
    roles: user.roles.map((entry) => entry.role.name),
    createdAt: user.createdAt,
  });
});

export const PATCH = withErrorHandling(async (request) => {
  const session = await requireUser();
  const input = profileUpdateSchema.parse(await request.json().catch(() => ({})));

  const user = await prisma.user.update({
    where: { id: session.id },
    data: {
      ...(input.name ? { name: input.name } : {}),
      ...(input.phone !== undefined ? { phone: input.phone || null } : {}),
    },
    select: { id: true, name: true, email: true, phone: true },
  });

  await prisma.auditLog.create({
    data: {
      actorId: session.id,
      action: "user.profile_updated",
      entityType: "User",
      entityId: session.id,
    },
  });

  return ok(user);
});
