import { z } from "zod";
import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireUser } from "@/lib/auth/guards";
import { confirmPayment } from "@/lib/services/payment.service";

const schema = z.object({
  razorpayOrderId: z.string().trim().min(3, "Missing payment order."),
  razorpayPaymentId: z.string().trim().min(3, "Missing payment id."),
  razorpaySignature: z.string().trim().min(16, "Missing payment signature."),
});

/** Verifies the checkout signature on the server. Never trusts the client. */
export const POST = withErrorHandling(async (request) => {
  const user = await requireUser();
  const input = schema.parse(await request.json().catch(() => ({})));
  return ok(await confirmPayment(user.id, input));
});
