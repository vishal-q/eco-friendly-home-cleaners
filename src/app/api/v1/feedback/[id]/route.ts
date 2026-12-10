import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireUser, hasRole } from "@/lib/auth/guards";
import { forbidden } from "@/lib/http/errors";
import { updateFeedbackStatusSchema } from "@/lib/validation/feedback.schema";
import { updateFeedbackStatus } from "@/lib/services/feedback.service";

export const PATCH = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (request, context) => {
    const session = await requireUser();
    if (!hasRole(session, "ADMIN", "PRODUCT_CONTENT_MANAGER", "QA_REGULATORY")) {
      throw forbidden();
    }
    const { id } = await context.params;
    const input = updateFeedbackStatusSchema.parse(await request.json().catch(() => ({})));
    return ok(await updateFeedbackStatus(id, input));
  },
);
