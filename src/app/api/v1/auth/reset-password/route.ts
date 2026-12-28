import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { resetPasswordSchema } from "@/lib/validation/auth.schema";
import { resetPassword } from "@/lib/services/auth.service";
import { clientKey, rateLimit } from "@/lib/http/rate-limit";
import { AppError, ErrorCode } from "@/lib/http/errors";

export const POST = withErrorHandling(async (request) => {
  const limit = rateLimit(clientKey(request, "reset-password"), 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    throw new AppError(
      ErrorCode.RATE_LIMITED,
      429,
      "Too many attempts. Try again later.",
    );
  }

  const body = await request.json().catch(() => ({}));
  const input = resetPasswordSchema.parse(body);

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  await resetPassword(input, ip);

  return ok({ message: "Your password has been updated. Sign in with the new password." });
});
