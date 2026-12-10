import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireUser } from "@/lib/auth/guards";
import { resumeSubscription } from "@/lib/services/subscription.service";

export const POST = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (_request, context) => {
    const user = await requireUser();
    const { id } = await context.params;
    return ok(await resumeSubscription(user.id, id));
  },
);
