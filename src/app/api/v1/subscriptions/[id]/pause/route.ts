import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireUser } from "@/lib/auth/guards";
import { pauseSubscriptionSchema } from "@/lib/validation/subscription.schema";
import { pauseSubscription } from "@/lib/services/subscription.service";

export const POST = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (request, context) => {
    const user = await requireUser();
    const { id } = await context.params;
    const input = pauseSubscriptionSchema.parse(
      await request.json().catch(() => ({})),
    );
    return ok(await pauseSubscription(user.id, id, input.pausedUntil));
  },
);
