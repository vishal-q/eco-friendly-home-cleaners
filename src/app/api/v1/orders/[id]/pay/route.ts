import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireUser } from "@/lib/auth/guards";
import { preparePayment } from "@/lib/services/payment.service";

/** Creates a provider order for this order. The amount is read from the DB. */
export const POST = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (_request, context) => {
    const user = await requireUser();
    const { id } = await context.params;
    return ok(await preparePayment(user.id, id));
  },
);
