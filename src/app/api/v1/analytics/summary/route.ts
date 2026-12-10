import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireUser, hasRole } from "@/lib/auth/guards";
import { forbidden } from "@/lib/http/errors";
import { analyticsSummary } from "@/lib/services/analytics.service";

export const GET = withErrorHandling(async () => {
  const session = await requireUser();
  if (!hasRole(session, "ADMIN", "PRODUCT_CONTENT_MANAGER", "QA_REGULATORY", "SUPPORT_AGENT")) {
    throw forbidden();
  }
  return ok(await analyticsSummary());
});
