/**
 * Phase 7 cart, address and checkout verification.
 * Creates two customers, runs the flow, then removes every record.
 * Usage: npm run test:cart   (server must be running)
 */
import { PrismaClient } from "@prisma/client";
import { hash } from "@node-rs/argon2";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3000";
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

async function api(path, { cookie, method = "GET", body } = {}) {
  const response = await fetch(BASE + path, {
    method,
    redirect: "manual",
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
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

async function login(email) {
  const response = await fetch(BASE + "/api/v1/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return response.headers.get("set-cookie") ?? "";
}

const userIds = [];
let orderId = null;

async function createCustomer(suffix) {
  const role = await prisma.role.findUniqueOrThrow({ where: { name: "CUSTOMER" } });
  const user = await prisma.user.create({
    data: {
      email: `cart-${suffix}-${stamp}@example.com`,
      name: `Cart Tester ${suffix}`,
      passwordHash: await hash(password, { memoryCost: 19456, timeCost: 2, parallelism: 1 }),
      roles: { create: { roleId: role.id } },
    },
  });
  userIds.push(user.id);
  return user;
}

const addressPayload = {
  label: "Home",
  recipient: "Test Person",
  phone: "+44 7700 900123",
  line1: "1 Test Street",
  line2: "",
  city: "Leeds",
  region: "West Yorkshire",
  postalCode: "LS1 1AA",
  country: "United Kingdom",
};

try {
  const variant = await prisma.productVariant.findFirstOrThrow({
    where: { isActive: true, product: { status: "ACTIVE" } },
    include: { product: true },
  });
  const cheaper = await prisma.productVariant.findFirst({
    where: { isActive: true, product: { status: "ACTIVE" }, id: { not: variant.id } },
  });

  const alice = await createCustomer("a");
  const bob = await createCustomer("b");
  const aliceCookie = await login(alice.email);
  const bobCookie = await login(bob.email);

  const anon = await api("/api/v1/cart");
  check("anonymous cart returns 401", anon.status === 401);

  const empty = await api("/api/v1/cart", { cookie: aliceCookie });
  check("new customer cart is empty", empty.status === 200 && empty.json?.data?.items?.length === 0);

  const added = await api("/api/v1/cart/items", {
    method: "POST",
    cookie: aliceCookie,
    body: { variantId: variant.id, quantity: 2 },
  });
  check("add to cart returns 201", added.status === 201, JSON.stringify(added.json?.error));
  check("cart holds 2 units", added.json?.data?.itemCount === 2);
  check(
    "subtotal is calculated from the database price",
    added.json?.data?.subtotalMinor === variant.priceMinor * 2,
  );
  check("total equals subtotal when nothing else is configured", added.json?.data?.totalMinor === added.json?.data?.subtotalMinor);

  const ignoredPrice = await api("/api/v1/cart/items", {
    method: "POST",
    cookie: aliceCookie,
    body: { variantId: variant.id, quantity: 1, priceMinor: 1, totalMinor: 1 },
  });
  check(
    "a price sent by the client is ignored",
    ignoredPrice.json?.data?.subtotalMinor === variant.priceMinor * 3,
  );

  const updated = await api(`/api/v1/cart/items/${variant.id}`, {
    method: "PATCH",
    cookie: aliceCookie,
    body: { quantity: 1 },
  });
  check("quantity update works", updated.json?.data?.itemCount === 1);

  const overLimit = await api(`/api/v1/cart/items/${variant.id}`, {
    method: "PATCH",
    cookie: aliceCookie,
    body: { quantity: 25 },
  });
  check("quantity above 20 is rejected", overLimit.status === 400);

  if (cheaper) {
    await api("/api/v1/cart/items", {
      method: "POST",
      cookie: aliceCookie,
      body: { variantId: cheaper.id, quantity: 2 },
    });
  }

  const removed = await api(`/api/v1/cart/items/${variant.id}`, {
    method: "DELETE",
    cookie: aliceCookie,
  });
  check("remove item works", removed.status === 200 && !removed.json?.data?.items.some((i) => i.variantId === variant.id));

  const invalid = await api("/api/v1/cart/items", {
    method: "POST",
    cookie: aliceCookie,
    body: { variantId: "does-not-exist", quantity: 1 },
  });
  check("invalid product id returns 404", invalid.status === 404);

  const otherCart = await api("/api/v1/cart", { cookie: bobCookie });
  check(
    "another customer cannot see the first customer's cart",
    otherCart.json?.data?.items?.length === 0,
  );

  // Addresses
  const badAddress = await api("/api/v1/me/addresses", {
    method: "POST",
    cookie: aliceCookie,
    body: { ...addressPayload, postalCode: "" },
  });
  check("address validation rejects a missing postal code", badAddress.status === 400);

  const address = await api("/api/v1/me/addresses", {
    method: "POST",
    cookie: aliceCookie,
    body: addressPayload,
  });
  check("address created", address.status === 201, JSON.stringify(address.json?.error));
  const addressId = address.json?.data?.id;
  check("first address becomes default", address.json?.data?.isDefault === true);

  const list = await api("/api/v1/me/addresses", { cookie: aliceCookie });
  check("address list returns the address", list.json?.data?.length === 1);

  const edited = await api(`/api/v1/me/addresses/${addressId}`, {
    method: "PATCH",
    cookie: aliceCookie,
    body: { ...addressPayload, city: "York" },
  });
  check("address edit works", edited.json?.data?.city === "York");

  const bobEdit = await api(`/api/v1/me/addresses/${addressId}`, {
    method: "PATCH",
    cookie: bobCookie,
    body: { ...addressPayload, city: "Hack" },
  });
  check("another customer cannot edit the address", bobEdit.status === 404);

  const bobDelete = await api(`/api/v1/me/addresses/${addressId}`, {
    method: "DELETE",
    cookie: bobCookie,
  });
  check("another customer cannot delete the address", bobDelete.status === 404);

  // Checkout
  await api("/api/v1/cart", { method: "DELETE", cookie: aliceCookie });
  const emptyCheckout = await api("/api/v1/checkout", {
    method: "POST",
    cookie: aliceCookie,
    body: { addressId, acceptTerms: true, idempotencyKey: `empty-${stamp}` },
  });
  check("checkout with an empty cart returns 400", emptyCheckout.status === 400);

  await api("/api/v1/cart/items", {
    method: "POST",
    cookie: aliceCookie,
    body: { variantId: variant.id, quantity: 2 },
  });

  const noTerms = await api("/api/v1/checkout", {
    method: "POST",
    cookie: aliceCookie,
    body: { addressId, acceptTerms: false, idempotencyKey: `terms-${stamp}` },
  });
  check("checkout without accepting terms returns 400", noTerms.status === 400);

  const bobAddress = await api("/api/v1/me/addresses", {
    method: "POST",
    cookie: bobCookie,
    body: { ...addressPayload, recipient: "Bob" },
  });
  const wrongAddress = await api("/api/v1/checkout", {
    method: "POST",
    cookie: aliceCookie,
    body: { addressId: bobAddress.json?.data?.id, acceptTerms: true, idempotencyKey: `addr-${stamp}` },
  });
  check("checkout with another customer's address returns 400", wrongAddress.status === 400);

  const key = `key-${stamp}`;
  const placed = await api("/api/v1/checkout", {
    method: "POST",
    cookie: aliceCookie,
    body: { addressId, acceptTerms: true, idempotencyKey: key },
  });
  check("order created", placed.status === 201, JSON.stringify(placed.json?.error));
  orderId = placed.json?.data?.id ?? null;
  check("order status is PENDING", placed.json?.data?.status === "PENDING");
  check("payment status is UNPAID", placed.json?.data?.paymentStatus === "UNPAID");
  check(
    "order total is recalculated on the server",
    placed.json?.data?.totalMinor === variant.priceMinor * 2,
  );

  const cartAfter = await api("/api/v1/cart", { cookie: aliceCookie });
  check("cart is cleared after checkout", cartAfter.json?.data?.items?.length === 0);

  const repeat = await api("/api/v1/checkout", {
    method: "POST",
    cookie: aliceCookie,
    body: { addressId, acceptTerms: true, idempotencyKey: key },
  });
  check("repeat request returns the same order", repeat.json?.data?.id === orderId);
  check("repeat request reports repeated", repeat.json?.data?.repeated === true);

  const orderCount = await prisma.order.count({ where: { userId: alice.id } });
  check("only one order exists for the customer", orderCount === 1);

  const savedOrder = orderId
    ? await prisma.order.findUnique({ where: { id: orderId }, include: { items: true } })
    : null;
  check("order items store price snapshots", savedOrder?.items[0]?.unitPriceMinor === variant.priceMinor);
  check("order payment status is not set to paid", savedOrder?.paymentStatus === "UNPAID");
  check("address snapshot is stored as text", typeof savedOrder?.addressSnapshot === "string");

  const bobOrders = await api("/api/v1/orders", { cookie: bobCookie });
  check("another customer sees no orders", (bobOrders.json?.data ?? []).length === 0);

  const aliceOrders = await api("/api/v1/orders", { cookie: aliceCookie });
  check("owner sees the order", (aliceOrders.json?.data ?? []).some((order) => order.id === orderId));
} catch (error) {
  failed += 1;
  console.log("FAIL  unexpected error", error?.message ?? error);
} finally {
  if (orderId) {
    await prisma.orderItem.deleteMany({ where: { orderId } });
    await prisma.paymentEvent.deleteMany({ where: { orderId } });
    await prisma.order.deleteMany({ where: { id: orderId } });
  }
  await prisma.cartItem.deleteMany({ where: { cart: { userId: { in: userIds } } } });
  await prisma.cart.deleteMany({ where: { userId: { in: userIds } } });
  await prisma.address.deleteMany({ where: { userId: { in: userIds } } });
  await prisma.auditLog.deleteMany({
    where: { OR: [{ actorId: { in: userIds } }, { entityId: { in: userIds } }] },
  });
  await prisma.user.deleteMany({ where: { id: { in: userIds } } });
  await prisma.$disconnect();
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
