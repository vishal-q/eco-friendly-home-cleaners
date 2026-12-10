/**
 * Phase 6 catalogue verification. Creates temporary staff accounts, exercises
 * the real product API, then removes everything it created.
 * Usage: npm run test:products   (server must be running)
 */
import { PrismaClient } from "@prisma/client";
import { hash } from "@node-rs/argon2";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3000";
const prisma = new PrismaClient();
const stamp = Date.now();
const password = "CorrectHorse9Battery";
const slug = `test-product-${stamp}`;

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
  return { status: response.status, cookie: response.headers.get("set-cookie") ?? "" };
}

const createdUserIds = [];
let createdProductId = null;

async function createUser(email, roleName, name) {
  const role = await prisma.role.findUniqueOrThrow({ where: { name: roleName } });
  const user = await prisma.user.create({
    data: {
      email,
      name,
      passwordHash: await hash(password, { memoryCost: 19456, timeCost: 2, parallelism: 1 }),
      roles: { create: { roleId: role.id } },
    },
  });
  createdUserIds.push(user.id);
  return user;
}

const productPayload = {
  name: "Automated Test Cleaner",
  slug,
  categorySlug: "refills",
  productType: "REFILL",
  tagline: "Test row, not a real product",
  shortDescription: "Created by the automated catalogue check.",
  fullDescription: "This row is deleted at the end of the check.",
  ingredients: "Not published.",
  usageInstructions: "Follow the label.",
  safetyInfo: "Follow the label.",
  kitContents: ["One test pod"],
  pricePerRefillMinor: 80,
  pricePer500mlMinor: 190,
  imageUrls: ["/images/pods.jpg"],
  variants: [{ sku: `TEST-${stamp}`, label: "12 pods", priceMinor: 950, currency: "GBP", isActive: true }],
};

try {
  await createUser(`cm-${stamp}@example.com`, "PRODUCT_CONTENT_MANAGER", "Content Manager");
  await createUser(`admin-${stamp}@example.com`, "ADMIN", "Admin");
  await createUser(`qa-${stamp}@example.com`, "QA_REGULATORY", "QA");
  await createUser(`cust-${stamp}@example.com`, "CUSTOMER", "Customer");

  const cm = await login(`cm-${stamp}@example.com`);
  const admin = await login(`admin-${stamp}@example.com`);
  const qa = await login(`qa-${stamp}@example.com`);
  const customer = await login(`cust-${stamp}@example.com`);
  check("staff accounts can sign in", [cm, admin, qa, customer].every((r) => r.status === 200));

  // Public reads
  const list = await api("/api/v1/products?perPage=50");
  check("public product list returns 200", list.status === 200);
  check("public list has active demo products", (list.json?.data ?? []).length > 0);
  check(
    "public list contains no drafts or archived rows",
    (list.json?.data ?? []).every((item) => item.status === "ACTIVE"),
  );

  const first = list.json?.data?.[0];
  const bySlug = await api(`/api/v1/products/${first.slug}`);
  check("product by slug returns 200", bySlug.status === 200);
  check("product by slug returns variants", Array.isArray(bySlug.json?.data?.variants));
  check("product by slug returns kit contents array", Array.isArray(bySlug.json?.data?.kitContents));

  const byId = await api(`/api/v1/products/id/${first.id}`);
  check("product by id returns 200", byId.status === 200);

  const filtered = await api("/api/v1/products?productType=REFILL&perPage=50");
  check(
    "filter by product type works",
    (filtered.json?.data ?? []).every((item) => item.productType === "REFILL"),
  );

  const searched = await api("/api/v1/products?q=glass&perPage=50");
  check("search returns matching rows", (searched.json?.data ?? []).length >= 1);
  check(
    "search does not return unrelated rows",
    (searched.json?.data ?? []).every((item) =>
      `${item.name} ${item.shortDescription}`.toLowerCase().includes("glass"),
    ),
  );

  const category = await api("/api/v1/products?category=starter-kits&perPage=50");
  check(
    "filter by category works",
    (category.json?.data ?? []).every((item) => item.category.slug === "starter-kits"),
  );

  const badCategory = await api("/api/v1/products?productType=NOPE");
  check("invalid filter value returns 400", badCategory.status === 400);

  // Authorisation
  const anon = await api("/api/v1/admin/products", { method: "POST", body: productPayload });
  check("anonymous create returns 401", anon.status === 401);

  const byCustomer = await api("/api/v1/admin/products", {
    method: "POST",
    cookie: customer.cookie,
    body: productPayload,
  });
  check("customer create returns 403", byCustomer.status === 403);

  const byQa = await api("/api/v1/admin/products", {
    method: "POST",
    cookie: qa.cookie,
    body: productPayload,
  });
  check("QA create returns 403 (read-only quality role)", byQa.status === 403);

  const staffList = await api("/api/v1/admin/products?perPage=100", { cookie: cm.cookie });
  check("content manager can list all products", staffList.status === 200);

  // Validation
  const invalid = await api("/api/v1/admin/products", {
    method: "POST",
    cookie: cm.cookie,
    body: { ...productPayload, slug: "Bad Slug!", variants: [] },
  });
  check("invalid product returns 400", invalid.status === 400);
  check("validation names the fields", Boolean(invalid.json?.error?.fields?.slug));

  // Create
  const created = await api("/api/v1/admin/products", {
    method: "POST",
    cookie: cm.cookie,
    body: productPayload,
  });
  check("content manager creates a product", created.status === 201, JSON.stringify(created.json?.error));
  createdProductId = created.json?.data?.id ?? null;
  check("new product starts as DRAFT", created.json?.data?.status === "DRAFT");

  const staffAfterCreate = await api("/api/v1/admin/products?perPage=100", {
    cookie: cm.cookie,
  });
  check(
    "staff list includes the new draft",
    (staffAfterCreate.json?.data ?? []).some(
      (item) => item.id === createdProductId && item.status === "DRAFT",
    ),
  );

  const publicBefore = await api("/api/v1/products?perPage=100");
  check(
    "draft product is hidden from the public list",
    !(publicBefore.json?.data ?? []).some((item) => item.slug === slug),
  );

  const hidden = await api(`/api/v1/products/${slug}`);
  check("draft product slug returns 404 in public", hidden.status === 404);

  // Duplicate slug
  const duplicate = await api("/api/v1/admin/products", {
    method: "POST",
    cookie: cm.cookie,
    body: { ...productPayload, variants: [{ ...productPayload.variants[0], sku: `TEST2-${stamp}` }] },
  });
  check("duplicate slug returns 409", duplicate.status === 409);

  // Update price and content
  const updated = await api(`/api/v1/admin/products/${createdProductId}`, {
    method: "PATCH",
    cookie: cm.cookie,
    body: {
      variants: [
        {
          id: created.json?.data?.variants?.[0]?.id,
          sku: `TEST-${stamp}`,
          label: "24 pods",
          priceMinor: 1650,
          currency: "GBP",
          isActive: true,
        },
      ],
      status: "ACTIVE",
    },
  });
  check("content manager updates price", updated.status === 200, JSON.stringify(updated.json?.error));
  check("updated price is stored", updated.json?.data?.variants?.[0]?.priceMinor === 1650);
  check("product can be activated", updated.json?.data?.status === "ACTIVE");

  const publicAfter = await api("/api/v1/products?perPage=100");
  check(
    "activated product appears in the public list",
    (publicAfter.json?.data ?? []).some((item) => item.slug === slug),
  );

  // Admin can also manage
  const adminPatch = await api(`/api/v1/admin/products/${createdProductId}`, {
    method: "PATCH",
    cookie: admin.cookie,
    body: { tagline: "Updated by admin" },
  });
  check("admin can update a product", adminPatch.status === 200);

  // Deactivation is a soft delete
  const removed = await api(`/api/v1/admin/products/${createdProductId}`, {
    method: "DELETE",
    cookie: cm.cookie,
  });
  check("deactivation returns 200", removed.status === 200);
  check("deactivation sets ARCHIVED", removed.json?.data?.status === "ARCHIVED");

  const publicEnd = await api("/api/v1/products?perPage=100");
  check(
    "archived product disappears from the public list",
    !(publicEnd.json?.data ?? []).some((item) => item.slug === slug),
  );

  const gone = await api(`/api/v1/products/${slug}`);
  check("archived product slug returns 404", gone.status === 404);

  // No hard delete: the row still exists for audit
  const row = createdProductId
    ? await prisma.product.findUnique({ where: { id: createdProductId } })
    : null;
  check("row is kept in the database after deactivation", Boolean(row));
} catch (error) {
  failed += 1;
  console.log("FAIL  unexpected error", error?.message ?? error);
} finally {
  if (createdProductId) {
    const variants = await prisma.productVariant.findMany({
      where: { productId: createdProductId },
      select: { id: true },
    });
    const variantIds = variants.map((variant) => variant.id);
    await prisma.productImage.deleteMany({ where: { productId: createdProductId } });
    await prisma.subscriptionItem.deleteMany({ where: { variantId: { in: variantIds } } });
    await prisma.orderItem.deleteMany({ where: { variantId: { in: variantIds } } });
    await prisma.productVariant.deleteMany({ where: { productId: createdProductId } });
    await prisma.product.deleteMany({ where: { id: createdProductId } });
  }
  await prisma.auditLog.deleteMany({
    where: { OR: [{ actorId: { in: createdUserIds } }, { entityId: { in: createdUserIds } }] },
  });
  await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } });
  await prisma.$disconnect();
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
