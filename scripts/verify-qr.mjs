/**
 * Phase 10 verification: QR codes and preparation instructions.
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

async function makeUser(roleName, label) {
  const role = await prisma.role.findUniqueOrThrow({ where: { name: roleName } });
  const user = await prisma.user.create({
    data: {
      email: `qr-${label}-${stamp}@example.com`,
      name: `QR ${label}`,
      passwordHash: await hash(password, { memoryCost: 19456, timeCost: 2, parallelism: 1 }),
      roles: { create: { roleId: role.id } },
    },
  });
  const login = await fetch(`${BASE}/api/v1/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: user.email, password }),
  });
  return { id: user.id, cookie: login.headers.get("set-cookie") ?? "" };
}

const userIds = [];
const batchIds = [];

try {
  const staff = await makeUser("PRODUCT_CONTENT_MANAGER", "staff");
  const customer = await makeUser("CUSTOMER", "cust");
  userIds.push(staff.id, customer.id);

  const variant = await prisma.productVariant.findFirstOrThrow({
    where: { isActive: true, product: { status: "ACTIVE", deletedAt: null } },
  });

  // 1. Unauthorized access.
  const unauthList = await api("/api/v1/batches");
  check("batch list needs sign-in", unauthList.status === 401);
  const custList = await api("/api/v1/batches", { cookie: customer.cookie });
  check("a customer cannot list batches", custList.status === 403);

  // 2. Create a batch.
  const create = await api("/api/v1/batches", {
    method: "POST",
    cookie: staff.cookie,
    body: { variantId: variant.id },
  });
  const batch = create.json?.data;
  if (batch?.id) batchIds.push(batch.id);
  check("staff can create a batch", create.status === 201, String(create.status));
  check("batch has a code", Boolean(batch?.code));
  check("batch has a public code", Boolean(batch?.publicCode));
  check("batch starts active", batch?.isActive === true);

  const duplicate = await api("/api/v1/batches", {
    method: "POST",
    cookie: staff.cookie,
    body: { variantId: variant.id, publicCode: batch.publicCode },
  });
  check("duplicate public code is rejected", duplicate.status === 409);

  // 3. List and get.
  const list = await api("/api/v1/batches", { cookie: staff.cookie });
  check("batch appears in the list", list.json?.data?.some((item) => item.id === batch.id));
  const detail = await api(`/api/v1/batches/${batch.id}`, { cookie: staff.cookie });
  check("batch detail loads", detail.status === 200);

  // 4. QR generation.
  const qr = await api(`/api/v1/batches/${batch.id}/qr`, { cookie: staff.cookie });
  check("QR endpoint returns 200", qr.status === 200);
  check("QR includes an SVG", typeof qr.json?.data?.svg === "string" && qr.json.data.svg.includes("<svg"));
  check("QR includes a PNG data URL", typeof qr.json?.data?.dataUrl === "string" && qr.json.data.dataUrl.startsWith("data:image/png"));
  check("QR URL points at the public page", qr.json?.data?.url?.includes(`/p/${batch.publicCode}`));

  const publicPage = await fetch(`${BASE}/p/${batch.publicCode}`, { redirect: "manual" });
  check("public preparation page renders", publicPage.status === 200);

  // 5. Invalid QR handling.
  const invalidApi = await api("/api/v1/qr/does-not-exist");
  check("invalid public code returns 404", invalidApi.status === 404);
  const invalidPage = await fetch(`${BASE}/p/does-not-exist`, { redirect: "manual" });
  check("invalid QR page renders a helpful state", invalidPage.status === 200);

  // 6. Instructions: unapproved are not public.
  const noInstruction = await api(`/api/v1/qr/${batch.publicCode}`);
  check("a batch with no approved instruction returns 404", noInstruction.status === 404);

  const enSave = await api(`/api/v1/batches/${batch.id}/instructions`, {
    method: "POST",
    cookie: staff.cookie,
    body: {
      locale: "en-GB",
      steps: [
        { title: "Fill the bottle", body: "Fill with warm water to the line." },
        { title: "Add the pod", body: "Drop one pod into the bottle." },
      ],
      safetyNotice: "Keep away from children.",
      approved: true,
    },
  });
  check("English instructions can be saved and approved", enSave.status === 201, String(enSave.status));

  const enPublic = await api(`/api/v1/qr/${batch.publicCode}?locale=en-GB`);
  check("approved English instructions are public", enPublic.status === 200);
  check("public data has the product name", Boolean(enPublic.json?.data?.productName));
  check("public data has 2 steps", enPublic.json?.data?.steps?.length === 2);
  check("public data has the safety notice", enPublic.json?.data?.safetyNotice === "Keep away from children.");

  const hiSave = await api(`/api/v1/batches/${batch.id}/instructions`, {
    method: "POST",
    cookie: staff.cookie,
    body: {
      locale: "hi-IN",
      steps: [{ title: "बोतल भरें", body: "गरम पानी से रेखा तक भरें।" }],
      approved: false,
    },
  });
  check("Hindi instructions can be saved as a draft", hiSave.status === 201);

  const hiPublicDraft = await api(`/api/v1/qr/${batch.publicCode}?locale=hi-IN`);
  check("draft Hindi instructions are not public", hiPublicDraft.status === 404);

  const hiApprove = await api(`/api/v1/batches/${batch.id}/instructions`, {
    method: "POST",
    cookie: staff.cookie,
    body: {
      locale: "hi-IN",
      steps: [{ title: "बोतल भरें", body: "गरम पानी से रेखा तक भरें।" }],
      approved: true,
    },
  });
  check("Hindi instructions can be approved", hiApprove.status === 201);
  const hiPublic = await api(`/api/v1/qr/${batch.publicCode}?locale=hi-IN`);
  check("approved Hindi instructions are public", hiPublic.status === 200);

  const pageEn = await fetch(`${BASE}/p/${batch.publicCode}?lang=en`, { redirect: "manual" });
  check("English preparation page renders", pageEn.status === 200);
  const pageHi = await fetch(`${BASE}/p/${batch.publicCode}?lang=hi`, { redirect: "manual" });
  check("Hindi preparation page renders", pageHi.status === 200);

  // 7. Activate/deactivate.
  const deactivated = await api(`/api/v1/batches/${batch.id}/active`, {
    method: "POST",
    cookie: staff.cookie,
    body: { isActive: false },
  });
  check("batch can be deactivated", deactivated.json?.data?.isActive === false);
  const publicAfter = await api(`/api/v1/qr/${batch.publicCode}`);
  check("an inactive batch is not public", publicAfter.status === 404);
  await api(`/api/v1/batches/${batch.id}/active`, {
    method: "POST",
    cookie: staff.cookie,
    body: { isActive: true },
  });

  // 8. Validation.
  const badLocale = await api(`/api/v1/batches/${batch.id}/instructions`, {
    method: "POST",
    cookie: staff.cookie,
    body: { locale: "fr-FR", steps: [{ title: "x", body: "y" }] },
  });
  check("an unsupported locale is rejected", badLocale.status === 400);
  const emptySteps = await api(`/api/v1/batches/${batch.id}/instructions`, {
    method: "POST",
    cookie: staff.cookie,
    body: { locale: "en-GB", steps: [] },
  });
  check("empty steps are rejected", emptySteps.status === 400);

  const noVariant = await api("/api/v1/batches", {
    method: "POST",
    cookie: staff.cookie,
    body: {},
  });
  check("batch creation needs a variant", noVariant.status === 400);
} catch (error) {
  failed += 1;
  console.log("FAIL  unexpected error", error?.stack ?? error);
} finally {
  await prisma.preparationInstruction.deleteMany({
    where: { batchId: { in: batchIds } },
  });
  await prisma.batch.deleteMany({ where: { id: { in: batchIds } } });
  await prisma.auditLog.deleteMany({ where: { actorId: { in: userIds } } });
  await prisma.user.deleteMany({ where: { id: { in: userIds } } });
  await prisma.$disconnect();
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
