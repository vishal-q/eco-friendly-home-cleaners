import { withErrorHandling } from "@/lib/http/handler";
import { created } from "@/lib/http/responses";
import { requireUser } from "@/lib/auth/guards";
import { reorderFromOrder } from "@/lib/services/subscription.service";

/** Adds the available lines of an old order to the cart at current prices. */
export const POST = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (_request, context) => {
    const user = await requireUser();
    const { id } = await context.params;
    return created(await reorderFromOrder(user.id, id));
  },
);
