import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { forgotPasswordSchema } from "@/lib/validation/auth.schema";
import { requestPasswordReset } from "@/lib/services/auth.service";
import { clientKey, rateLimit } from "@/lib/http/rate-limit";
import { AppError, ErrorCode } from "@/lib/http/errors";

const GENERIC_RESPONSE = {
  message:
    "If an account exists for that email, a reset link has been sent. It expires in 60 minutes.",
};

export const POST = withErrorHandling(async (request) => {
  // Per IP and per address, so one client cannot farm links for many
  // addresses and one address cannot be spammed.
  const ipLimit = rateLimit(clientKey(request, "forgot-password"), 5, 15 * 60 * 1000);
  if (!ipLimit.allowed) {
    throw new AppError(
      ErrorCode.RATE_LIMITED,
      429,
      "Too many attempts. Try again later.",
    );
  }

  const body = await request.json().catch(() => ({}));
  const input = forgotPasswordSchema.parse(body);

  const emailLimit = rateLimit(
    `forgot-password-email:${input.email}`,
    3,
    15 * 60 * 1000,
  );
  if (!emailLimit.allowed) {
    throw new AppError(
      ErrorCode.RATE_LIMITED,
      429,
      "Too many attempts. Try again later.",
    );
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  await requestPasswordReset(input, ip);

  // Identical response whether or not the account exists.
  return ok(GENERIC_RESPONSE);
});
