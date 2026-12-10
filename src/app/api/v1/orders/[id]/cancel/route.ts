import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireUser } from "@/lib/auth/guards";
import { cancelUnpaidOrder } from "@/lib/services/payment.service";

/** Cancels an unpaid order. A paid order is refused. */
export const POST = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (_request, context) => {
    const user = await requireUser();
    const { id } = await context.params;
    return ok(await cancelUnpaidOrder(user.id, id));
  },
);
