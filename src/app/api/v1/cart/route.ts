import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireUser } from "@/lib/auth/guards";
import { clearCart, priceCart } from "@/lib/services/cart.service";

/** The cart is always the signed-in user's own. No id is accepted from the client. */
export const GET = withErrorHandling(async () => {
  const user = await requireUser();
  return ok(await priceCart(user.id));
});

export const DELETE = withErrorHandling(async () => {
  const user = await requireUser();
  return ok(await clearCart(user.id));
});
