import { withErrorHandling } from "@/lib/http/handler";
import { created } from "@/lib/http/responses";
import { getSessionUser } from "@/lib/auth/session";
import { trackEventSchema } from "@/lib/validation/analytics.schema";
import { trackEvent } from "@/lib/services/analytics.service";

export const POST = withErrorHandling(async (request) => {
  const input = trackEventSchema.parse(await request.json().catch(() => ({})));
  const user = await getSessionUser();
  await trackEvent(input, user?.id);
  return created({ ok: true });
});
