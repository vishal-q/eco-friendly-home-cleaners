import { prisma } from "@/db/prisma";
import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireRole } from "@/lib/auth/guards";
import { notFound } from "@/lib/http/errors";

export const GET = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (_request, context) => {
    await requireRole("ADMIN", "SUPPORT_AGENT");
    const { id } = await context.params;

    const user = await prisma.user.findFirst({
      where: { id, deletedAt: null },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        status: true,
        emailVerifiedAt: true,
        mfaEnabled: true,
        createdAt: true,
        addresses: { orderBy: { isDefault: "desc" } },
        orders: { orderBy: { createdAt: "desc" }, include: { items: true } },
        subscriptions: { select: { id: true, status: true, nextDeliveryDate: true } },
        roles: { select: { role: { select: { name: true } } } },
      },
    });
    if (!user) throw notFound("Customer not found.");

    return ok({
      ...user,
      roles: user.roles.map((entry) => entry.role.name),
      emailVerifiedAt: user.emailVerifiedAt?.toISOString() ?? null,
      createdAt: user.createdAt.toISOString(),
      subscriptions: user.subscriptions.map((row) => ({
        ...row,
        nextDeliveryDate: row.nextDeliveryDate?.toISOString() ?? null,
      })),
      orders: user.orders.map((order) => ({
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        paymentStatus: order.paymentStatus,
        totalMinor: order.totalMinor,
        currency: order.currency,
        createdAt: order.createdAt.toISOString(),
        items: order.items.map((item) => ({
          name: item.nameSnapshot,
          sku: item.skuSnapshot,
          quantity: item.quantity,
          lineTotalMinor: item.lineTotalMinor,
        })),
      })),
    });
  },
);
