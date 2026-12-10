import { withErrorHandling } from "@/lib/http/handler";
import { created, ok } from "@/lib/http/responses";
import { requireUser } from "@/lib/auth/guards";
import { createSubscriptionSchema } from "@/lib/validation/subscription.schema";
import {
  createSubscription,
  listSubscriptions,
} from "@/lib/services/subscription.service";

/** A customer always reads and creates only their own subscriptions. */
export const GET = withErrorHandling(async () => {
  const user = await requireUser();
  return ok(await listSubscriptions(user.id));
});

export const POST = withErrorHandling(async (request) => {
  const user = await requireUser();
  const input = createSubscriptionSchema.parse(
    await request.json().catch(() => ({})),
  );
  return created(await createSubscription(user.id, input));
});
