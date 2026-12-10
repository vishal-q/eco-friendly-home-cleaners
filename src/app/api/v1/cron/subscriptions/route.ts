import { timingSafeEqual } from "node:crypto";
import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { AppError, ErrorCode } from "@/lib/http/errors";
import { runSubscriptionScheduler } from "@/lib/services/subscription.service";

function safeEqual(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/**
 * Runs the subscription schedule. It creates UNPAID orders only; it never
 * charges a customer. Protected by CRON_SECRET, which must be set.
 */
export const POST = withErrorHandling(async (request) => {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    throw new AppError(
      ErrorCode.PROVIDER_UNAVAILABLE,
      503,
      "The scheduler is not configured. Set CRON_SECRET.",
    );
  }

  const header = request.headers.get("x-cron-secret") ?? "";
  if (!safeEqual(header, secret)) {
    throw new AppError(ErrorCode.FORBIDDEN, 403, "Invalid scheduler secret.");
  }

  return ok(await runSubscriptionScheduler(new Date()));
});
