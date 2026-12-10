import { withErrorHandling } from "@/lib/http/handler";
import { created, ok } from "@/lib/http/responses";
import { requireUser, hasRole } from "@/lib/auth/guards";
import { createFeedbackSchema } from "@/lib/validation/feedback.schema";
import { createFeedback, listFeedbackForUser, listAllFeedback } from "@/lib/services/feedback.service";

export const GET = withErrorHandling(async (request) => {
  const user = await requireUser();
  const url = new URL(request.url);
  const wantsAll = url.searchParams.get("all") === "1";
  if (wantsAll && hasRole(user, "ADMIN", "PRODUCT_CONTENT_MANAGER", "QA_REGULATORY")) {
    return ok(await listAllFeedback());
  }
  return ok(await listFeedbackForUser(user.id));
});

export const POST = withErrorHandling(async (request) => {
  const user = await requireUser();
  const input = createFeedbackSchema.parse(await request.json().catch(() => ({})));
  return created(await createFeedback(user.id, input));
});
