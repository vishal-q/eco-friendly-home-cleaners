import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireUser } from "@/lib/auth/guards";
import { updateSubscriptionSchema } from "@/lib/validation/subscription.schema";
import { updateSubscription } from "@/lib/services/subscription.service";

/** Changes the delivery address of one subscription. Owned addresses only. */
export const PATCH = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (request, context) => {
    const user = await requireUser();
    const { id } = await context.params;
    const input = updateSubscriptionSchema.parse(
      await request.json().catch(() => ({})),
    );
    return ok(await updateSubscription(user.id, id, input));
  },
);
