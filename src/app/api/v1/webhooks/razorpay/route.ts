import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { handleWebhook } from "@/lib/services/payment.service";

/**
 * Provider webhook. The signature covers the raw body, so the body is read as
 * text and never parsed before verification.
 */
export const POST = withErrorHandling(async (request) => {
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");
  return ok(await handleWebhook(rawBody, signature));
});
