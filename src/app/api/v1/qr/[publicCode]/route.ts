import { prisma } from "@/db/prisma";
import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { notFound } from "@/lib/http/errors";
import { clientKey, rateLimit } from "@/lib/http/rate-limit";
import { AppError, ErrorCode } from "@/lib/http/errors";
import { getPublicPreparation } from "@/lib/services/batch.service";

/**
 * Public preparation content for a printed batch code.
 * Returns an approved instruction only. It never returns customer data.
 * Locale defaults to English (en-GB); pass ?locale=hi-IN for Hindi.
 */
export const GET = withErrorHandling<{
  params: Promise<{ publicCode: string }>;
}>(async (request, context) => {
  const limit = rateLimit(clientKey(request, "qr"), 60, 60 * 1000);
  if (!limit.allowed) {
    throw new AppError(ErrorCode.RATE_LIMITED, 429, "Too many requests.");
  }

  const { publicCode } = await context.params;
  const code = String(publicCode ?? "").trim();
  if (!/^[A-Za-z0-9-]{4,32}$/.test(code)) throw notFound("Batch not found.");

  const url = new URL(request.url);
  const locale = url.searchParams.get("locale") === "hi-IN" ? "hi-IN" : "en-GB";

  const data = await getPublicPreparation(code, locale);
  return ok(data);
});
