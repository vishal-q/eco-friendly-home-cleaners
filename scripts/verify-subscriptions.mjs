/**
 * Phase 9 verification: subscriptions, schedule and reordering.
 *
 * Start a server with a scheduler secret:
 *   CRON_SECRET=test_cron_secret npx next dev --port 3002
 * then:
 *   BASE_URL=http://127.0.0.1:3002 CRON_SECRET=test_cron_secret npm run test:subscriptions
 *
 * No payment is made. The scheduler must create UNPAID orders only.
 */
import { PrismaClient } from "@prisma/client";
import { hash } from "@node-rs/argon2";
import { addMonthsClamped } from "../src/lib/subscriptions/schedule.ts";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3002";
const CRON_SECRET = process.env.CRON_SECRET ?? "test_cron_secret";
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

async function api(path, { cookie, method = "GET", body, headers = {} } = {}) {
  const response = await fetch(BASE + path, {
    method,
    redirect: "manual",
    headers: {
      "content-type": "application/json",
      ...(cookie ? { cookie } : {}),
      ...headers,
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const text = await response.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }
  return { status: response.status, json, text };
}

async function makeUser(label) {
  const role = await prisma.role.findUniqueOrThrow({ where: { name: "CUSTOMER" } });
  const user = await prisma.user.create({
    data: {
      email: `sub-${label}-${stamp}@example.com`,
      name: `Sub ${label}`,
      passwordHash: await hash(password, { memoryCost: 19456, timeCost: 2, parallelism: 1 }),
      roles: { create: { roleId: role.id } },
    },
  });
  const login = await fetch(`${BASE}/api/v1/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: user.email, password }),
  });
  return {
    id: user.id,
    cookie: login.headers.get("set-cookie") ?? "",
    email: user.email,
  };
}

const userIds = [];
const subscriptionIds = [];
const orderIds = [];

try {
  // 1. Date maths.
  const jan31 = new Date(Date.UTC(2027, 0, 31, 12));
  check("31 Jan plus 1 month is the last day of February", addMonthsClamped(jan31, 1).toISOString().slice(0, 10) === "2027-02-28");
  check("31 Jan plus 2 months is 31 March", addMonthsClamped(jan31, 2).toISOString().slice(0, 10) === "2027-03-31");
  check("31 Jan plus 3 months is 30 April", addMonthsClamped(jan31, 3).toISOString().slice(0, 10) === "2027-04-30");
  check("31 Dec plus 1 month is 31 January", addMonthsClamped(new Date(Date.UTC(2026, 11, 31, 9)), 1).toISOString().slice(0, 10) === "2027-01-31");

  // 2. Setup.
  const customer = await makeUser("one");
  const other = await makeUser("two");
  userIds.push(customer.id, other.id);

  const variant = await prisma.productVariant.findFirstOrThrow({
    where: { isActive: true, product: { status: "ACTIVE", deletedAt: null } },
    include: { product: true },
  });
  const secondVariant = await prisma.productVariant.findFirst({
    where: { isActive: true, product: { status: "ACTIVE" }, id: { not: variant.id } },
    include: { product: true },
  });

  async function addressFor(user, line1 = "1 Plan Street") {
    const response = await api("/api/v1/me/addresses", {
      method: "POST",
      cookie: user.cookie,
      body: {
        recipient: "Plan Tester",
        phone: "+44 7700 900789",
        line1,
        city: "Leeds",
        postalCode: "LS1 4AA",
        country: "United Kingdom",
      },
    });
    return response.json.data;
  }

  const address = await addressFor(customer);
  const otherAddress = await addressFor(other, "9 Other Road");

  const create = await api("/api/v1/subscriptions", {
    method: "POST",
    cookie: customer.cookie,
    body: {
      items: [{ variantId: variant.id, quantity: 2 }],
      intervalMonths: 1,
      addressId: address.id,
    },
  });
  const subscription = create.json?.data;
  if (subscription?.id) subscriptionIds.push(subscription.id);
  check("create subscription returns 201", create.status === 201, String(create.status));
  check("new subscription is ACTIVE", subscription?.status === "ACTIVE");
  check("interval is 1 month", subscription?.intervalMonths === 1);
  check("a first cycle is planned", subscription?.cycles?.[0]?.status === "SCHEDULED");
  check(
    "next delivery date is about one month ahead",
    subscription?.nextDeliveryDate &&
      new Date(subscription.nextDeliveryDate).getUTCMonth() ===
        addMonthsClamped(new Date(), 1).getUTCMonth(),
  );
  check("plan holds the requested quantity", subscription?.items?.[0]?.quantity === 2);
  check("automatic billing is reported as off", subscription?.autoBilling === false);

  const unauth = await api("/api/v1/subscriptions");
  check("subscription list needs sign-in", unauth.status === 401);

  const list = await api("/api/v1/subscriptions", { cookie: customer.cookie });
  check("customer sees the subscription in the list", list.json?.data?.length === 1);

  const detail = await api(`/api/v1/subscriptions/${subscription.id}`, { cookie: customer.cookie });
  check("subscription detail loads", detail.status === 200 && detail.json?.data?.id === subscription.id);

  // 3. Validation.
  for (const bad of [0, 4, 12]) {
    const result = await api("/api/v1/subscriptions", {
      method: "POST",
      cookie: customer.cookie,
      body: {
        items: [{ variantId: variant.id, quantity: 1 }],
        intervalMonths: bad,
        addressId: address.id,
      },
    });
    check(`interval ${bad} is rejected`, result.status === 400);
  }

  const unknownVariant = await api("/api/v1/subscriptions", {
    method: "POST",
    cookie: customer.cookie,
    body: {
      items: [{ variantId: "variant_does_not_exist", quantity: 1 }],
      intervalMonths: 1,
      addressId: address.id,
    },
  });
  check("unknown product option is rejected", unknownVariant.status === 400);

  const badAddress = await api("/api/v1/subscriptions", {
    method: "POST",
    cookie: customer.cookie,
    body: {
      items: [{ variantId: variant.id, quantity: 1 }],
      intervalMonths: 1,
      addressId: otherAddress.id,
    },
  });
  check("another customer's address is rejected", badAddress.status === 400);

  // 4. Two- and three-month intervals.
  for (const months of [2, 3]) {
    const result = await api("/api/v1/subscriptions", {
      method: "POST",
      cookie: customer.cookie,
      body: {
        items: [{ variantId: variant.id, quantity: 1 }],
        intervalMonths: months,
        addressId: address.id,
      },
    });
    if (result.json?.data?.id) subscriptionIds.push(result.json.data.id);
    check(
      `${months}-month interval is accepted`,
      result.status === 201 && result.json?.data?.intervalMonths === months,
    );
  }

  // 5. Ownership.
  for (const path of ["", "/pause", "/resume", "/skip", "/cancel"]) {
    const result = await api(`/api/v1/subscriptions/${subscription.id}${path}`, {
      method: path ? "POST" : "GET",
      cookie: other.cookie,
      body: path ? {} : undefined,
    });
    check(
      `another customer cannot use ${path || "the detail"} (${result.status})`,
      result.status === 404,
    );
  }

  // 6. Interval change.
  const changed = await api(`/api/v1/subscriptions/${subscription.id}`, {
    method: "PATCH",
    cookie: customer.cookie,
    body: { intervalMonths: 2 },
  });
  check("interval can be changed to 2 months", changed.json?.data?.intervalMonths === 2);
  check(
    "interval change keeps the next delivery date",
    changed.json?.data?.nextDeliveryDate === subscription.nextDeliveryDate,
  );
  const badInterval = await api(`/api/v1/subscriptions/${subscription.id}`, {
    method: "PATCH",
    cookie: customer.cookie,
    body: { intervalMonths: 5 },
  });
  check("an unapproved interval is rejected on update", badInterval.status === 400);

  // 7. Address change.
  const newAddress = await addressFor(customer, "22 New Lane");
  const moved = await api(`/api/v1/subscriptions/${subscription.id}/address`, {
    method: "PATCH",
    cookie: customer.cookie,
    body: { addressId: newAddress.id },
  });
  check("delivery address can be changed", moved.json?.data?.address?.id === newAddress.id);
  const foreignAddress = await api(`/api/v1/subscriptions/${subscription.id}/address`, {
    method: "PATCH",
    cookie: customer.cookie,
    body: { addressId: otherAddress.id },
  });
  check("delivery address must belong to the customer", foreignAddress.status === 400);

  // 8. Pause and resume.
  const paused = await api(`/api/v1/subscriptions/${subscription.id}/pause`, {
    method: "POST",
    cookie: customer.cookie,
    body: {},
  });
  check("subscription can be paused", paused.json?.data?.status === "PAUSED");
  const pauseAgain = await api(`/api/v1/subscriptions/${subscription.id}/pause`, {
    method: "POST",
    cookie: customer.cookie,
    body: {},
  });
  check("a paused subscription cannot be paused again", pauseAgain.status === 409);
  const skipPaused = await api(`/api/v1/subscriptions/${subscription.id}/skip`, {
    method: "POST",
    cookie: customer.cookie,
    body: {},
  });
  check("a paused subscription cannot skip a delivery", skipPaused.status === 409);

  // 9. A paused subscription gets no scheduled order.
  await prisma.subscription.update({
    where: { id: subscription.id },
    data: { nextDeliveryDate: new Date(Date.now() - 60 * 1000) },
  });
  const pausedRun = await api("/api/v1/cron/subscriptions", {
    method: "POST",
    headers: { "x-cron-secret": CRON_SECRET },
  });
  check("the scheduler runs", pausedRun.status === 200);
  check(
    "a paused subscription is not processed",
    !pausedRun.json?.data?.created?.some((row) => row.subscriptionId === subscription.id),
  );

  const badSecret = await api("/api/v1/cron/subscriptions", {
    method: "POST",
    headers: { "x-cron-secret": "wrong" },
  });
  check("the scheduler rejects a wrong secret", badSecret.status === 403);
  const noSecret = await api("/api/v1/cron/subscriptions", { method: "POST" });
  check("the scheduler rejects a missing secret", noSecret.status === 403);

  const resumed = await api(`/api/v1/subscriptions/${subscription.id}/resume`, {
    method: "POST",
    cookie: customer.cookie,
    body: {},
  });
  check("subscription can be resumed", resumed.json?.data?.status === "ACTIVE");
  check(
    "resume moves a past delivery date forward",
    new Date(resumed.json.data.nextDeliveryDate) > new Date(),
  );
  const resumeAgain = await api(`/api/v1/subscriptions/${subscription.id}/resume`, {
    method: "POST",
    cookie: customer.cookie,
    body: {},
  });
  check("an active subscription cannot be resumed again", resumeAgain.status === 409);

  // 10. Skip.
  const beforeSkip = resumed.json.data.nextDeliveryDate;
  const skipped = await api(`/api/v1/subscriptions/${subscription.id}/skip`, {
    method: "POST",
    cookie: customer.cookie,
    body: {},
  });
  check("skip is accepted", skipped.status === 200);
  const expectedSkip = addMonthsClamped(new Date(beforeSkip), 2).toISOString();
  check(
    "skip moves the date by one interval",
    skipped.json?.data?.nextDeliveryDate === expectedSkip,
    skipped.json?.data?.nextDeliveryDate,
  );
  check(
    "the skipped delivery is recorded",
    skipped.json?.data?.cycles?.some(
      (cycle) => cycle.status === "SKIPPED" && cycle.scheduledFor === beforeSkip,
    ),
  );
  check(
    "there is one record for the skipped date",
    (await prisma.subscriptionCycle.count({
      where: { subscriptionId: subscription.id, scheduledFor: new Date(beforeSkip) },
    })) === 1,
  );

  // 11. Scheduler creates one unpaid order per due date.
  const dueDate = new Date(Date.now() - 5 * 60 * 1000);
  await prisma.subscription.update({
    where: { id: subscription.id },
    data: { nextDeliveryDate: dueDate },
  });
  const firstRun = await api("/api/v1/cron/subscriptions", {
    method: "POST",
    headers: { "x-cron-secret": CRON_SECRET },
  });
  const created = firstRun.json?.data?.created?.find(
    (row) => row.subscriptionId === subscription.id,
  );
  if (created?.orderId) orderIds.push(created.orderId);
  check("the scheduler creates an order for a due delivery", Boolean(created));
  const createdOrder = created
    ? await prisma.order.findUnique({ where: { id: created.orderId } })
    : null;
  check("the scheduled order is unpaid", createdOrder?.paymentStatus === "UNPAID");
  check("the scheduled order is pending", createdOrder?.status === "PENDING");
  check(
    "the scheduled order has no paid time",
    createdOrder?.paidAt === null,
  );
  check(
    "the scheduled order price comes from the variant",
    createdOrder?.subtotalMinor === variant.priceMinor * 2,
    String(createdOrder?.subtotalMinor),
  );

  const secondRun = await api("/api/v1/cron/subscriptions", {
    method: "POST",
    headers: { "x-cron-secret": CRON_SECRET },
  });
  check(
    "a second run creates no order for the same cycle",
    !secondRun.json?.data?.created?.some((row) => row.subscriptionId === subscription.id),
  );
  check(
    "one order exists for the cycle",
    (await prisma.order.count({
      where: { idempotencyKey: { startsWith: `sub:${subscription.id}:` } },
    })) === 1,
  );
  check(
    "one ORDER_CREATED cycle exists",
    (await prisma.subscriptionCycle.count({
      where: { subscriptionId: subscription.id, status: "ORDER_CREATED" },
    })) === 1,
  );

  const updatedRow = await prisma.subscription.findUnique({ where: { id: subscription.id } });
  check("the next date moved after processing", updatedRow.nextDeliveryDate > new Date());

  // 12. Reorder from the scheduled order.
  await api("/api/v1/cart", { method: "DELETE", cookie: customer.cookie });
  const reorder = await api(`/api/v1/orders/${created.orderId}/reorder`, {
    method: "POST",
    cookie: customer.cookie,
  });
  check("reorder returns 201", reorder.status === 201, String(reorder.status));
  check("reorder adds the items to the cart", reorder.json?.data?.cart?.items?.length === 1);
  check(
    "reorder uses the current variant price",
    reorder.json?.data?.cart?.items?.[0]?.unitPriceMinor === variant.priceMinor,
  );
  check(
    "reorder reports the order number",
    reorder.json?.data?.orderNumber === createdOrder?.orderNumber,
  );

  const oldTotal = createdOrder.totalMinor;
  await prisma.productVariant.update({
    where: { id: variant.id },
    data: { priceMinor: variant.priceMinor + 500 },
  });
  const reorderAgain = await api(`/api/v1/orders/${created.orderId}/reorder`, {
    method: "POST",
    cookie: customer.cookie,
  });
  check(
    "old order prices are not reused",
    reorderAgain.json?.data?.cart?.items?.[0]?.unitPriceMinor === variant.priceMinor + 500 &&
      oldTotal === variant.priceMinor * 2,
  );

  // 13. Unavailable item handling.
  await prisma.productVariant.update({
    where: { id: variant.id },
    data: { isActive: false },
  });
  await api("/api/v1/cart", { method: "DELETE", cookie: customer.cookie });
  const unavailableReorder = await api(`/api/v1/orders/${created.orderId}/reorder`, {
    method: "POST",
    cookie: customer.cookie,
  });
  check(
    "an unavailable item is reported",
    unavailableReorder.json?.data?.unavailable?.length === 1,
  );
  check(
    "an unavailable item is not added",
    unavailableReorder.json?.data?.cart?.items?.length === 0,
  );
  check(
    "an unavailable item gives no added line",
    unavailableReorder.json?.data?.added?.length === 0,
  );
  await prisma.productVariant.update({
    where: { id: variant.id },
    data: { isActive: true, priceMinor: variant.priceMinor },
  });

  const reorderOther = await api(`/api/v1/orders/${created.orderId}/reorder`, {
    method: "POST",
    cookie: other.cookie,
  });
  check("another customer cannot reorder the order", reorderOther.status === 404);
  const reorderUnauth = await api(`/api/v1/orders/${created.orderId}/reorder`, {
    method: "POST",
  });
  check("reorder needs sign-in", reorderUnauth.status === 401);

  // 14. Cancel.
  const cancelled = await api(`/api/v1/subscriptions/${subscription.id}/cancel`, {
    method: "POST",
    cookie: customer.cookie,
    body: { reason: "Moving house" },
  });
  check("subscription can be cancelled", cancelled.json?.data?.status === "CANCELLED");
  check("the cancel reason is stored", cancelled.json?.data?.cancellationReason === "Moving house");
  check("a cancelled plan has no next date", cancelled.json?.data?.nextDeliveryDate === null);
  const cancelAgain = await api(`/api/v1/subscriptions/${subscription.id}/cancel`, {
    method: "POST",
    cookie: customer.cookie,
    body: {},
  });
  check("a cancelled plan cannot be cancelled again", cancelAgain.status === 409);
  const pauseCancelled = await api(`/api/v1/subscriptions/${subscription.id}/pause`, {
    method: "POST",
    cookie: customer.cookie,
    body: {},
  });
  check("a cancelled plan cannot be paused", pauseCancelled.status === 409);
  const patchCancelled = await api(`/api/v1/subscriptions/${subscription.id}`, {
    method: "PATCH",
    cookie: customer.cookie,
    body: { intervalMonths: 3 },
  });
  check("a cancelled plan cannot change interval", patchCancelled.status === 409);

  const cancelRun = await api("/api/v1/cron/subscriptions", {
    method: "POST",
    headers: { "x-cron-secret": CRON_SECRET },
  });
  check(
    "a cancelled plan is never scheduled",
    !cancelRun.json?.data?.created?.some((row) => row.subscriptionId === subscription.id),
  );

  // 15. Frontend pages.
  const pages = [
    "/account",
    "/account/subscriptions",
    `/account/subscriptions/${subscription.id}`,
    "/account/orders",
    `/account/orders/${created.orderId}`,
    `/order/${created.orderId}`,
  ];
  for (const path of pages) {
    const page = await api(path, { cookie: customer.cookie });
    check(`page ${path} renders for the owner`, page.status === 200, String(page.status));
  }
  const foreignPage = await api(`/account/subscriptions/${subscription.id}`, {
    cookie: other.cookie,
  });
  check("another customer gets 404 on the subscription page", foreignPage.status === 404);

  const second = secondVariant
    ? await api("/api/v1/subscriptions", {
        method: "POST",
        cookie: customer.cookie,
        body: {
          items: [{ variantId: secondVariant.id, quantity: 1 }],
          intervalMonths: 3,
          addressId: address.id,
        },
      })
    : null;
  if (second?.json?.data?.id) subscriptionIds.push(second.json.data.id);
  check(
    "a plan can hold another product",
    !secondVariant || second?.status === 201,
  );
} catch (error) {
  failed += 1;
  console.log("FAIL  unexpected error", error?.stack ?? error);
} finally {
  await prisma.subscriptionCycle.deleteMany({
    where: { subscriptionId: { in: subscriptionIds } },
  });
  await prisma.subscriptionItem.deleteMany({
    where: { subscriptionId: { in: subscriptionIds } },
  });
  await prisma.subscription.deleteMany({ where: { id: { in: subscriptionIds } } });
  await prisma.orderItem.deleteMany({ where: { orderId: { in: orderIds } } });
  await prisma.order.deleteMany({
    where: { OR: [{ id: { in: orderIds } }, { idempotencyKey: { startsWith: "sub:" } }] },
  });
  await prisma.cartItem.deleteMany({ where: { cart: { userId: { in: userIds } } } });
  await prisma.cart.deleteMany({ where: { userId: { in: userIds } } });
  await prisma.address.deleteMany({ where: { userId: { in: userIds } } });
  await prisma.auditLog.deleteMany({ where: { actorId: { in: userIds } } });
  await prisma.user.deleteMany({ where: { id: { in: userIds } } });
  await prisma.$disconnect();
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
