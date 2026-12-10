import { withErrorHandling } from "@/lib/http/handler";
import { created } from "@/lib/http/responses";
import { registerSchema } from "@/lib/validation/auth.schema";
import { registerUser } from "@/lib/services/auth.service";
import { clientKey, rateLimit } from "@/lib/http/rate-limit";
import { AppError, ErrorCode } from "@/lib/http/errors";

export const POST = withErrorHandling(async (request) => {
  const limit = rateLimit(clientKey(request, "register"), 5, 15 * 60 * 1000);
  if (!limit.allowed) {
    throw new AppError(
      ErrorCode.RATE_LIMITED,
      429,
      "Too many attempts. Try again later.",
    );
  }

  const body = await request.json().catch(() => ({}));
  const input = registerSchema.parse(body);
  const user = await registerUser(input);
  return created(user);
});
