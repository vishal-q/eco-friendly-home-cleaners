import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Razorpay integration. Raw REST calls, no SDK dependency.
 *
 * Secrets are passed in by the caller, which reads them from the environment.
 * Nothing here reads process.env, so the functions are easy to test.
 * Card data never reaches this module: the hosted checkout collects it.
 */
export type RazorpayOrder = {
  id: string;
  amount: number;
  currency: string;
  receipt: string | null;
  status: string;
};

const API = "https://api.razorpay.com/v1";

export function isConfigured(keyId?: string, keySecret?: string) {
  return Boolean(keyId && keySecret);
}

export async function createProviderOrder(
  input: {
    amountMinor: number;
    currency: string;
    receipt: string;
    notes?: Record<string, string>;
  },
  credentials: { keyId: string; keySecret: string },
): Promise<RazorpayOrder> {
  const auth = Buffer.from(
    `${credentials.keyId}:${credentials.keySecret}`,
  ).toString("base64");

  const response = await fetch(`${API}/orders`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Basic ${auth}`,
    },
    body: JSON.stringify({
      amount: input.amountMinor,
      currency: input.currency,
      receipt: input.receipt,
      notes: input.notes ?? {},
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Razorpay order failed: ${response.status} ${detail.slice(0, 200)}`);
  }

  return (await response.json()) as RazorpayOrder;
}

export async function fetchProviderPayment(
  paymentId: string,
  credentials: { keyId: string; keySecret: string },
) {
  const auth = Buffer.from(
    `${credentials.keyId}:${credentials.keySecret}`,
  ).toString("base64");

  const response = await fetch(`${API}/payments/${encodeURIComponent(paymentId)}`, {
    headers: { authorization: `Basic ${auth}` },
    cache: "no-store",
  });

  if (!response.ok) throw new Error(`Razorpay payment lookup failed: ${response.status}`);
  return (await response.json()) as {
    id: string;
    order_id: string;
    status: string;
    amount: number;
    currency: string;
  };
}

/**
 * Checkout signature: HMAC-SHA256 of `${order_id}|${payment_id}` using the key
 * secret. Compared in constant time.
 */
export function verifyPaymentSignature(
  input: { orderId: string; paymentId: string; signature: string },
  keySecret: string,
): boolean {
  const expected = createHmac("sha256", keySecret)
    .update(`${input.orderId}|${input.paymentId}`)
    .digest("hex");
  return safeEqual(expected, input.signature);
}

/** Webhook signature: HMAC-SHA256 of the raw request body. */
export function verifyWebhookSignature(
  rawBody: string,
  signature: string,
  webhookSecret: string,
): boolean {
  const expected = createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");
  return safeEqual(expected, signature);
}

function safeEqual(expected: string, received: string) {
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(received ?? "", "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
