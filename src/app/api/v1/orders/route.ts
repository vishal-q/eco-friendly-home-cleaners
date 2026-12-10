import { prisma } from "@/db/prisma";
import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireUser, hasRole } from "@/lib/auth/guards";
import { forbidden } from "@/lib/http/errors";

/**
 * A customer sees only their own orders. Staff may read all orders. A customer
 * who asks for another user's orders gets 403, not a filtered empty list, so the
 * attempt is visible.
 */
export const GET = withErrorHandling(async (request) => {
  const session = await requireUser();
  const requested = new URL(request.url).searchParams.get("userId");

  const isStaff = hasRole(session, "SUPPORT_AGENT", "ADMIN");
  if (requested && requested !== session.id && !isStaff) throw forbidden();

  const where = isStaff && requested ? { userId: requested } : { userId: session.id };

  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      orderNumber: true,
      status: true,
      totalMinor: true,
      currency: true,
      createdAt: true,
      _count: { select: { items: true } },
    },
  });

  return ok(
    orders.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      totalMinor: order.totalMinor,
      currency: order.currency,
      itemCount: order._count.items,
      createdAt: order.createdAt,
    })),
  );
});
