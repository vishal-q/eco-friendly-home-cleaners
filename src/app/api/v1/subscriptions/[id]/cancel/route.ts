import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireUser } from "@/lib/auth/guards";
import { cancelSubscriptionSchema } from "@/lib/validation/subscription.schema";
import { cancelSubscription } from "@/lib/services/subscription.service";

export const POST = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (request, context) => {
    const user = await requireUser();
    const { id } = await context.params;
    const input = cancelSubscriptionSchema.parse(
      await request.json().catch(() => ({})),
    );
    return ok(await cancelSubscription(user.id, id, input.reason));
  },
);
