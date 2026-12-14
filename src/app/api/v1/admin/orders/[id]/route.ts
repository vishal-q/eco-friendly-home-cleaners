import { z } from "zod";
import { prisma } from "@/db/prisma";
import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireRole } from "@/lib/auth/guards";
import { badRequest, notFound } from "@/lib/http/errors";

const statuses = [
  "PENDING",
  "CONFIRMED",
  "PAYMENT_FAILED",
  "CANCELLED",
  "FULFILLED",
  "EXPIRED",
] as const;

const patchSchema = z.object({ status: z.enum(statuses) });

const roles = ["ADMIN", "SUPPORT_AGENT"] as const;

export const GET = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (_request, context) => {
    await requireRole(...roles);
    const { id } = await context.params;

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        items: true,
        paymentEvents: { orderBy: { receivedAt: "desc" }, take: 20 },
      },
    });
    if (!order) throw notFound("Order not found.");
    return ok(order);
  },
);

/**
 * Status only. Payment status changes come from the payment provider webhook,
 * so this route never marks an order paid.
 */
export const PATCH = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (request, context) => {
    const user = await requireRole(...roles);
    const { id } = await context.params;

    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) throw notFound("Order not found.");

    const { status } = patchSchema.parse(await request.json().catch(() => ({})));
    if (status === existing.status) {
      throw badRequest("The order is already in that state.");
    }
    if (existing.status === "FULFILLED" && status !== "FULFILLED") {
      throw badRequest("A fulfilled order cannot go back. Use a refund instead.");
    }

    const updated = await prisma.$transaction(async (tx) => {
      const row = await tx.order.update({ where: { id }, data: { status } });
      await tx.auditLog.create({
        data: {
          actorId: user.id,
          action: "order.status_changed",
          entityType: "Order",
          entityId: id,
          beforeJson: JSON.stringify({ status: existing.status }),
          afterJson: JSON.stringify({ status }),
        },
      });
      return row;
    });

    return ok({ id: updated.id, status: updated.status });
  },
);
