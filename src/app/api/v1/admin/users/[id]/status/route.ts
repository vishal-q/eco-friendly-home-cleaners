import { z } from "zod";
import { prisma } from "@/db/prisma";
import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireRole } from "@/lib/auth/guards";
import { badRequest, notFound } from "@/lib/http/errors";

const schema = z.object({ status: z.enum(["ACTIVE", "SUSPENDED"]) });

/** ADMIN only. Suspension revokes every open session for that account. */
export const PATCH = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (request, context) => {
    const admin = await requireRole("ADMIN");
    const { id } = await context.params;
    if (id === admin.id) throw badRequest("You cannot change your own account status.");

    const { status } = schema.parse(await request.json().catch(() => ({})));
    const target = await prisma.user.findUnique({
      where: { id },
      select: { id: true, status: true, email: true },
    });
    if (!target) throw notFound("User not found.");

    await prisma.$transaction(async (tx) => {
      await tx.user.update({ where: { id }, data: { status } });
      if (status === "SUSPENDED") {
        await tx.session.updateMany({
          where: { userId: id, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      }
      await tx.auditLog.create({
        data: {
          actorId: admin.id,
          action: "user.status_changed",
          entityType: "User",
          entityId: id,
          beforeJson: JSON.stringify({ status: target.status }),
          afterJson: JSON.stringify({ status }),
        },
      });
    });

    return ok({ id, status });
  },
);
