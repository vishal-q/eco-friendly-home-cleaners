/**
 * Phase 8 payment verification.
 *
 * Runs against a server started with TEST-ONLY provider secrets:
 *   RAZORPAY_KEY_ID=rzp_test_localonly
 *   RAZORPAY_KEY_SECRET=local_test_secret
 *   RAZORPAY_WEBHOOK_SECRET=local_webhook_secret
 *
 * No real Razorpay account is used and no money moves. The signature maths,
 * idempotency and status transitions are what this checks.
 */
import { PrismaClient } from "@prisma/client";
import { hash } from "@node-rs/argon2";
import { createHmac } from "node:crypto";
import { verifyPaymentSignature, verifyWebhookSignature } from "../src/lib/providers/payment/razorpay.ts";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3001";
const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET ?? "local_test_secret";
const WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET ?? "local_webhook_secret";
const prisma = new PrismaClient();
const stamp = Date.now();
const password = "CorrectHorse9Battery";

let passed = 0;
let failed = 0;
function check(name, condition, detail = "") {
  if (condition) {
    passed += 1;
    console.log(`PASS  ${name}`);
  } else {
    failed += 1;
    console.log(`FAIL  ${name} ${detail}`);
  }
}

const sign = (value) => createHmac("sha256", KEY_SECRET).update(value).digest("hex");
const signWebhook = (body) => createHmac("sha256", WEBHOOK_SECRET).update(body).digest("hex");

async function api(path, { cookie, method = "GET", body, raw, headers = {} } = {}) {
  const response = await fetch(BASE + path, {
    method,
    redirect: "manual",
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}), ...headers },
    ...(raw ? { body: raw } : body ? { body: JSON.stringify(body) } : {}),
  });
  const text = await response.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }
  return { status: response.status, json };
}

const ids = [];
const orderIds = [];
let cookie = "";

try {
  // 1. Signature functions directly.
  const okSig = sign("order_TEST|pay_TEST");
  check("valid checkout signature is accepted", verifyPaymentSignature({ orderId: "order_TEST", paymentId: "pay_TEST", signature: okSig }, KEY_SECRET));
  check("tampered signature is rejected", !verifyPaymentSignature({ orderId: "order_TEST", paymentId: "pay_TEST", signature: okSig.replace(/.$/, "0") }, KEY_SECRET));
  check("signature with wrong secret is rejected", !verifyPaymentSignature({ orderId: "order_TEST", paymentId: "pay_TEST", signature: okSig }, "wrong_secret"));
  check("empty signature is rejected", !verifyPaymentSignature({ orderId: "order_TEST", paymentId: "pay_TEST", signature: "" }, KEY_SECRET));

  const hookBody = JSON.stringify({ event: "payment.captured" });
  check("valid webhook signature is accepted", verifyWebhookSignature(hookBody, signWebhook(hookBody), WEBHOOK_SECRET));
  check("edited webhook body is rejected", !verifyWebhookSignature(hookBody + " ", signWebhook(hookBody), WEBHOOK_SECRET));
  check("webhook signature from another secret is rejected", !verifyWebhookSignature(hookBody, sign(hookBody), WEBHOOK_SECRET));

  // 2. API setup.
  const customer = await prisma.role.findUniqueOrThrow({ where: { name: "CUSTOMER" } });
  const user = await prisma.user.create({
    data: {
      email: `pay-${stamp}@example.com`,
      name: "Pay Tester",
      passwordHash: await hash(password, { memoryCost: 19456, timeCost: 2, parallelism: 1 }),
      roles: { create: { roleId: customer.id } },
    },
  });
  ids.push(user.id);

  const login = await fetch(`${BASE}/api/v1/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: user.email, password }),
  });
  cookie = login.headers.get("set-cookie") ?? "";

  const config = await api("/api/v1/payments/config");
  check("config endpoint reports the provider", config.json?.data?.provider === "razorpay");
  check("config reports configured when keys are set", config.json?.data?.configured === true);
  check("config reports test mode", config.json?.data?.mode === "test");
  check("config hides the secret key", !JSON.stringify(config.json).includes(KEY_SECRET));

  const unauth = await api("/api/v1/payments/verify", { method: "POST", body: {} });
  check("verify without sign-in returns 401", unauth.status === 401);

  const variant = await prisma.productVariant.findFirstOrThrow({
    where: { isActive: true, product: { status: "ACTIVE" } },
  });

  async function makeOrder() {
    await api("/api/v1/cart/items", {
      method: "POST",
      cookie,
      body: { variantId: variant.id, quantity: 1 },
    });
    const address = await api("/api/v1/me/addresses", {
      method: "POST",
      cookie,
      body: {
        recipient: "Pay Tester",
        phone: "+44 7700 900456",
        line1: "2 Pay Street",
        city: "Leeds",
        postalCode: "LS1 2BB",
        country: "United Kingdom",
      },
    });
    const placed = await api("/api/v1/checkout", {
      method: "POST",
      cookie,
      body: {
        addressId: address.json.data.id,
        acceptTerms: true,
        idempotencyKey: `pay-${stamp}-${Math.random().toString(36).slice(2)}`,
      },
    });
    orderIds.push(placed.json?.data?.id);
    return placed.json.data;
  }

  const order = await makeOrder();
  check("order starts unpaid", order.paymentStatus === "UNPAID" && order.status === "PENDING");

  // 3. Provider order creation. With these local-only keys the Razorpay API
  //    cannot accept the request, so the failure must be clean, not a crash.
  const pay = await api(`/api/v1/orders/${order.id}/pay`, { method: "POST", cookie });
  check(
    "provider order call fails cleanly with the local test keys",
    [502, 503, 200].includes(pay.status),
    String(pay.status),
  );
  check("no provider order id is stored when the call fails", !(await prisma.order.findUnique({ where: { id: order.id } })).providerOrderId);

  // 4. Simulate the provider order id, as Razorpay would supply it.
  const providerOrderId = `order_TEST${stamp}`;
  await prisma.order.update({ where: { id: order.id }, data: { providerOrderId } });

  const badSig = await api("/api/v1/payments/verify", {
    method: "POST",
    cookie,
    body: { razorpayOrderId: providerOrderId, razorpayPaymentId: "pay_TEST", razorpaySignature: sign("order_TEST|pay_TEST") },
  });
  check("verify with a signature for another order returns 400", badSig.status === 400);

  const wrongOrder = await api("/api/v1/payments/verify", {
    method: "POST",
    cookie,
    body: { razorpayOrderId: "order_UNKNOWN", razorpayPaymentId: "pay_TEST", razorpaySignature: sign("order_UNKNOWN|pay_TEST") },
  });
  check("verify for an unknown provider order returns 404", wrongOrder.status === 404);

  const paymentId = `pay_TEST${stamp}`;
  const good = await api("/api/v1/payments/verify", {
    method: "POST",
    cookie,
    body: { razorpayOrderId: providerOrderId, razorpayPaymentId: paymentId, razorpaySignature: sign(`${providerOrderId}|${paymentId}`) },
  });
  check("verified payment marks the order paid", good.status === 200 && good.json?.data?.paymentStatus === "PAID");
  check("verified payment confirms the order", good.json?.data?.status === "CONFIRMED");
  check("first confirmation is not flagged as a repeat", good.json?.data?.alreadyProcessed === false);

  const stored = await prisma.order.findUnique({ where: { id: order.id } });
  check("payment reference is stored", stored?.providerSessionId === paymentId);
  check("paid timestamp is stored", Boolean(stored?.paidAt));

  const again = await api("/api/v1/payments/verify", {
    method: "POST",
    cookie,
    body: { razorpayOrderId: providerOrderId, razorpayPaymentId: paymentId, razorpaySignature: sign(`${providerOrderId}|${paymentId}`) },
  });
  check("duplicate verification is idempotent", again.json?.data?.alreadyProcessed === true);
  check(
    "duplicate verification creates one payment event",
    (await prisma.paymentEvent.count({ where: { orderId: order.id } })) === 1,
  );

  const payPaid = await api(`/api/v1/orders/${order.id}/pay`, { method: "POST", cookie });
  check("a paid order cannot start a new payment", payPaid.status === 400);

  const cancelPaid = await api(`/api/v1/orders/${order.id}/cancel`, { method: "POST", cookie });
  check("a paid order cannot be cancelled", cancelPaid.status === 400);

  const status = await api(`/api/v1/orders/${order.id}/payment-status`, { cookie });
  check("payment status endpoint returns PAID", status.json?.data?.paymentStatus === "PAID");

  // 5. Webhooks.
  const badHook = await api("/api/v1/webhooks/razorpay", {
    method: "POST",
    raw: JSON.stringify({ event: "payment.captured" }),
    headers: { "x-razorpay-signature": "deadbeef" },
  });
  check("webhook with a bad signature returns 400", badHook.status === 400);

  const missingHook = await api("/api/v1/webhooks/razorpay", {
    method: "POST",
    raw: JSON.stringify({ event: "payment.captured" }),
  });
  check("webhook without a signature returns 400", missingHook.status === 400);

  const failedOrder = await makeOrder();
  const failedProviderOrder = `order_FAIL${stamp}`;
  await prisma.order.update({ where: { id: failedOrder.id }, data: { providerOrderId: failedProviderOrder } });

  const failedEvent = JSON.stringify({
    event: "payment.failed",
    payload: { payment: { entity: { id: `pay_FAIL${stamp}`, order_id: failedProviderOrder, status: "failed", amount: failedOrder.totalMinor } } },
  });
  const failedHook = await api("/api/v1/webhooks/razorpay", {
    method: "POST",
    raw: failedEvent,
    headers: { "x-razorpay-signature": signWebhook(failedEvent) },
  });
  check("payment.failed webhook is accepted", failedHook.status === 200 && failedHook.json?.data?.duplicate === false);
  const failedRow = await prisma.order.findUnique({ where: { id: failedOrder.id } });
  check("failed payment sets PAYMENT_FAILED", failedRow?.status === "PAYMENT_FAILED");
  check("failed payment sets payment status FAILED", failedRow?.paymentStatus === "FAILED");

  const failedRepeat = await api("/api/v1/webhooks/razorpay", {
    method: "POST",
    raw: failedEvent,
    headers: { "x-razorpay-signature": signWebhook(failedEvent) },
  });
  check("duplicate webhook is reported as duplicate", failedRepeat.json?.data?.duplicate === true);
  check(
    "duplicate webhook records one event",
    (await prisma.paymentEvent.count({ where: { providerEventId: `payment.failed:pay_FAIL${stamp}` } })) === 1,
  );

  const capturedOrder = await makeOrder();
  const capturedProviderOrder = `order_CAP${stamp}`;
  await prisma.order.update({ where: { id: capturedOrder.id }, data: { providerOrderId: capturedProviderOrder } });
  const capturedEvent = JSON.stringify({
    event: "payment.captured",
    payload: { payment: { entity: { id: `pay_CAP${stamp}`, order_id: capturedProviderOrder, status: "captured", amount: capturedOrder.totalMinor } } },
  });
  const capturedHook = await api("/api/v1/webhooks/razorpay", {
    method: "POST",
    raw: capturedEvent,
    headers: { "x-razorpay-signature": signWebhook(capturedEvent) },
  });
  check("payment.captured webhook is accepted", capturedHook.status === 200);
  const capturedRow = await prisma.order.findUnique({ where: { id: capturedOrder.id } });
  check("captured webhook confirms the order", capturedRow?.paymentStatus === "PAID" && capturedRow?.status === "CONFIRMED");

  // 6. Cancellation of an unpaid order.
  const cancelOrder = await makeOrder();
  const cancelled = await api(`/api/v1/orders/${cancelOrder.id}/cancel`, { method: "POST", cookie });
  check("unpaid order can be cancelled", cancelled.json?.data?.status === "CANCELLED");
  check(
    "cancelled order is stored as CANCELLED",
    (await prisma.order.findUnique({ where: { id: cancelOrder.id } })).status === "CANCELLED",
  );

  const otherCookie = await (async () => {
    const other = await prisma.user.create({
      data: {
        email: `pay-other-${stamp}@example.com`,
        name: "Other",
        passwordHash: await hash(password, { memoryCost: 19456, timeCost: 2, parallelism: 1 }),
        roles: { create: { roleId: customer.id } },
      },
    });
    ids.push(other.id);
    const response = await fetch(`${BASE}/api/v1/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: other.email, password }),
    });
    return response.headers.get("set-cookie") ?? "";
  })();

  const otherStatus = await api(`/api/v1/orders/${order.id}/payment-status`, { cookie: otherCookie });
  check("another customer cannot read the payment status", otherStatus.status === 404);
  const otherPay = await api(`/api/v1/orders/${order.id}/pay`, { method: "POST", cookie: otherCookie });
  check("another customer cannot pay the order", otherPay.status === 404);
} catch (error) {
  failed += 1;
  console.log("FAIL  unexpected error", error?.stack ?? error);
} finally {
  await prisma.paymentEvent.deleteMany({ where: { orderId: { in: orderIds } } });
  await prisma.orderItem.deleteMany({ where: { orderId: { in: orderIds } } });
  await prisma.order.deleteMany({ where: { id: { in: orderIds } } });
  await prisma.cartItem.deleteMany({ where: { cart: { userId: { in: ids } } } });
  await prisma.cart.deleteMany({ where: { userId: { in: ids } } });
  await prisma.address.deleteMany({ where: { userId: { in: ids } } });
  await prisma.auditLog.deleteMany({ where: { actorId: { in: ids } } });
  await prisma.user.deleteMany({ where: { id: { in: ids } } });
  await prisma.$disconnect();
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
