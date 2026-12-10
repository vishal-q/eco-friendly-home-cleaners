import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { paymentConfigStatus } from "@/lib/services/payment.service";

/** Safe to expose: only the publishable key id and booleans leave the server. */
export const GET = withErrorHandling(async () => ok(paymentConfigStatus()));
