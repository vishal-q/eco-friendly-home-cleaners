import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireUser } from "@/lib/auth/guards";
import { updateQuantitySchema } from "@/lib/validation/cart.schema";
import { removeItem, updateQuantity } from "@/lib/services/cart.service";

export const PATCH = withErrorHandling<{ params: Promise<{ variantId: string }> }>(
  async (request, context) => {
    const user = await requireUser();
    const { variantId } = await context.params;
    const input = updateQuantitySchema.parse(await request.json().catch(() => ({})));
    return ok(await updateQuantity(user.id, variantId, input.quantity));
  },
);

export const DELETE = withErrorHandling<{ params: Promise<{ variantId: string }> }>(
  async (_request, context) => {
    const user = await requireUser();
    const { variantId } = await context.params;
    return ok(await removeItem(user.id, variantId));
  },
);
