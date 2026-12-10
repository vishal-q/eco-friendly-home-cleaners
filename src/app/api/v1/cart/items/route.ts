import { withErrorHandling } from "@/lib/http/handler";
import { created } from "@/lib/http/responses";
import { requireUser } from "@/lib/auth/guards";
import { addItemSchema } from "@/lib/validation/cart.schema";
import { addItem } from "@/lib/services/cart.service";

export const POST = withErrorHandling(async (request) => {
  const user = await requireUser();
  const input = addItemSchema.parse(await request.json().catch(() => ({})));
  const cart = await addItem(user.id, input.variantId, input.quantity);
  return created(cart);
});
