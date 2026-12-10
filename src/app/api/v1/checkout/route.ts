import { withErrorHandling } from "@/lib/http/handler";
import { created, ok } from "@/lib/http/responses";
import { requireUser } from "@/lib/auth/guards";
import { checkoutSchema } from "@/lib/validation/cart.schema";
import { createPendingOrder } from "@/lib/services/checkout.service";

/**
 * Creates a PENDING, UNPAID order. No payment is taken here and nothing is
 * marked as paid. The same idempotency key returns the same order.
 */
export const POST = withErrorHandling(async (request) => {
  const user = await requireUser();
  const input = checkoutSchema.parse(await request.json().catch(() => ({})));
  const result = await createPendingOrder(user.id, input);

  const payload = {
    id: result.order.id,
    orderNumber: result.order.orderNumber,
    status: result.order.status,
    paymentStatus: result.order.paymentStatus,
    subtotalMinor: result.order.subtotalMinor,
    shippingMinor: result.order.shippingMinor,
    totalMinor: result.order.totalMinor,
    currency: result.order.currency,
    createdAt: result.order.createdAt,
    paymentRequired: true,
    repeated: result.repeated,
  };

  return result.repeated ? ok(payload) : created(payload);
});
