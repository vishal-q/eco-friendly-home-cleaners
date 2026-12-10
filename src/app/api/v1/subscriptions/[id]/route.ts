import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireUser } from "@/lib/auth/guards";
import { updateSubscriptionSchema } from "@/lib/validation/subscription.schema";
import {
  getSubscription,
  updateSubscription,
} from "@/lib/services/subscription.service";

/** Ownership is enforced by the service: another customer's id returns 404. */
export const GET = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (_request, context) => {
    const user = await requireUser();
    const { id } = await context.params;
    return ok(await getSubscription(user.id, id));
  },
);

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
