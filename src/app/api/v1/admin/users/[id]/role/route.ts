import { z } from "zod";
import { prisma } from "@/db/prisma";
import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireRole, STAFF_ROLES } from "@/lib/auth/guards";
import { badRequest, notFound } from "@/lib/http/errors";

const schema = z.object({
  role: z.enum([
    "CUSTOMER",
    "SUPPORT_AGENT",
    "PRODUCT_CONTENT_MANAGER",
    "QA_REGULATORY",
    "ADMIN",
  ]),
});

/**
 * ADMIN only. Two escalation guards: an admin cannot change their own role, and
 * the role must be one of the five fixed names. Both are checked on the server.
 */
export const PATCH = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (request, context) => {
    const admin = await requireRole("ADMIN");
    const { id } = await context.params;

    if (id === admin.id) {
      throw badRequest("You cannot change your own role.", {
        role: "Ask another admin to change your role.",
      });
    }

    const { role } = schema.parse(await request.json().catch(() => ({})));
    const target = await prisma.user.findUnique({
      where: { id },
      include: { roles: { include: { role: true } } },
    });
    if (!target) throw notFound("User not found.");

    const roleRow = await prisma.role.findUniqueOrThrow({ where: { name: role } });
    const previous = target.roles.map((entry) => entry.role.name);

    await prisma.$transaction(async (tx) => {
      await tx.userRole.deleteMany({ where: { userId: id } });
      await tx.userRole.create({ data: { userId: id, roleId: roleRow.id } });
      await tx.session.updateMany({
        where: { userId: id, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      await tx.auditLog.create({
        data: {
          actorId: admin.id,
          action: "user.role_changed",
          entityType: "User",
          entityId: id,
          beforeJson: JSON.stringify({ roles: previous }),
          afterJson: JSON.stringify({ roles: [role] }),
          requestId: context.requestId,
        },
      });
    });

    return ok({ id, roles: [role], staffRole: STAFF_ROLES.includes(role as never) });
  },
);
