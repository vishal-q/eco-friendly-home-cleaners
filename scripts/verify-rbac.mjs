/**
 * Phase 5 RBAC verification.
 * Creates four temporary staff accounts and two customers, checks permissions
 * through the real API, then deletes every record it created.
 *
 * Usage: npm run test:rbac   (server must be running)
 */
import { PrismaClient } from "@prisma/client";
import { hash } from "@node-rs/argon2";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3000";
const prisma = new PrismaClient();
const stamp = Date.now();
const password = "CorrectHorse9Battery";

const accounts = {
  customerA: { email: `cust-a-${stamp}@example.com`, role: "CUSTOMER", name: "Customer A" },
  customerB: { email: `cust-b-${stamp}@example.com`, role: "CUSTOMER", name: "Customer B" },
  support: { email: `support-${stamp}@example.com`, role: "SUPPORT_AGENT", name: "Sam Support" },
  content: { email: `content-${stamp}@example.com`, role: "PRODUCT_CONTENT_MANAGER", name: "Priya Content" },
  qa: { email: `qa-${stamp}@example.com`, role: "QA_REGULATORY", name: "Quinn QA" },
  admin: { email: `admin-${stamp}@example.com`, role: "ADMIN", name: "Ari Admin" },
};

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

async function request(path, { cookie, method = "GET", body } = {}) {
  const response = await fetch(BASE + path, {
    method,
    redirect: "manual",
    headers: {
      "content-type": "application/json",
      ...(cookie ? { cookie } : {}),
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
  return { status: response.status, json, location: response.headers.get("location") };
}

async function login(email) {
  const result = await request("/api/v1/auth/login", {
    method: "POST",
    body: { email, password },
  });
  const cookie = result.json ? result.cookie : null;
  return result;
}

async function loginCookie(email) {
  const response = await fetch(BASE + "/api/v1/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return { status: response.status, cookie: response.headers.get("set-cookie") };
}

const createdIds = [];

async function createAccount(account) {
  const role = await prisma.role.findUniqueOrThrow({ where: { name: account.role } });
  const user = await prisma.user.create({
    data: {
      email: account.email,
      name: account.name,
      passwordHash: await hash(password, { memoryCost: 19456, timeCost: 2, parallelism: 1 }),
      roles: { create: { roleId: role.id } },
    },
  });
  createdIds.push(user.id);
  return user;
}

async function main() {
  const users = {};
  for (const [key, account] of Object.entries(accounts)) {
    users[key] = await createAccount(account);
  }

  const cookies = {};
  for (const key of Object.keys(accounts)) {
    const result = await loginCookie(accounts[key].email);
    cookies[key] = result.cookie ?? "";
    check(`${key} can sign in`, result.status === 200 && Boolean(result.cookie));
  }

  // Authentication
  const anon = await request("/api/v1/me");
  check("no cookie on /me returns 401", anon.status === 401);
  const forged = await request("/api/v1/me", { cookie: "eco_session=fake-token" });
  check("forged cookie returns 401", forged.status === 401);

  const me = await request("/api/v1/me", { cookie: cookies.customerA });
  check("customer /me returns own email", me.json?.data?.email === accounts.customerA.email);
  check("customer /me returns CUSTOMER role", me.json?.data?.roles?.includes("CUSTOMER"));
  check("customer /me hides the password hash", !JSON.stringify(me.json).includes("argon2"));

  // Customer ownership
  const ownOrders = await request("/api/v1/orders", { cookie: cookies.customerA });
  check("customer reads own orders", ownOrders.status === 200);
  const otherOrders = await request(
    `/api/v1/orders?userId=${users.customerB.id}`,
    { cookie: cookies.customerA },
  );
  check("customer cannot read another customer's orders", otherOrders.status === 403);
  const addresses = await request("/api/v1/me/addresses", { cookie: cookies.customerA });
  check("customer reads own addresses", addresses.status === 200);

  // Customer denied on staff endpoints
  check(
    "customer cannot list users",
    (await request("/api/v1/admin/users", { cookie: cookies.customerA })).status === 403,
  );
  check(
    "customer cannot read the audit log",
    (await request("/api/v1/admin/audit", { cookie: cookies.customerA })).status === 403,
  );
  check(
    "customer cannot change a role",
    (
      await request(`/api/v1/admin/users/${users.customerA.id}/role`, {
        cookie: cookies.customerA,
        method: "PATCH",
        body: { role: "ADMIN" },
      })
    ).status === 403,
  );

  // Support agent
  check(
    "support agent reads the ticket queue",
    (await request("/api/v1/tickets", { cookie: cookies.support })).status === 200,
  );
  check(
    "support agent cannot list users",
    (await request("/api/v1/admin/users", { cookie: cookies.support })).status === 403,
  );
  check(
    "support agent cannot assign a role",
    (
      await request(`/api/v1/admin/users/${users.support.id}/role`, {
        cookie: cookies.support,
        method: "PATCH",
        body: { role: "ADMIN" },
      })
    ).status === 403,
  );

  // Content manager
  check(
    "content manager cannot list users",
    (await request("/api/v1/admin/users", { cookie: cookies.content })).status === 403,
  );
  check(
    "content manager cannot read the audit log",
    (await request("/api/v1/admin/audit", { cookie: cookies.content })).status === 403,
  );

  // QA read-only
  check(
    "QA reads the audit log",
    (await request("/api/v1/admin/audit", { cookie: cookies.qa })).status === 200,
  );
  check(
    "QA cannot change a role",
    (
      await request(`/api/v1/admin/users/${users.customerB.id}/role`, {
        cookie: cookies.qa,
        method: "PATCH",
        body: { role: "ADMIN" },
      })
    ).status === 403,
  );

  // Admin
  const adminUsers = await request("/api/v1/admin/users", { cookie: cookies.admin });
  check("admin lists users", adminUsers.status === 200 && adminUsers.json?.meta?.total >= 6);
  const adminAudit = await request("/api/v1/admin/audit", { cookie: cookies.admin });
  check("admin reads the audit log", adminAudit.status === 200);

  const selfRole = await request(`/api/v1/admin/users/${users.admin.id}/role`, {
    cookie: cookies.admin,
    method: "PATCH",
    body: { role: "CUSTOMER" },
  });
  check("admin cannot change their own role", selfRole.status === 400);

  const badRole = await request(`/api/v1/admin/users/${users.customerB.id}/role`, {
    cookie: cookies.admin,
    method: "PATCH",
    body: { role: "SUPERUSER" },
  });
  check("unknown role name is rejected", badRole.status === 400);

  const promote = await request(`/api/v1/admin/users/${users.customerB.id}/role`, {
    cookie: cookies.admin,
    method: "PATCH",
    body: { role: "SUPPORT_AGENT" },
  });
  check("admin can change another user's role", promote.status === 200);

  const demoted = await request("/api/v1/me", { cookie: cookies.customerB });
  check("role change revokes the old session", demoted.status === 401);

  // Page protection
  const page = await request("/account");
  check(
    "signed-out page request redirects to sign-in",
    page.status === 307 && (page.location ?? "").includes("/sign-in"),
  );
  const staffPage = await request("/admin", { cookie: cookies.customerA });
  check(
    "customer is redirected away from an admin page",
    staffPage.status === 307 && (staffPage.location ?? "").includes("/account"),
  );
  const adminPage = await request("/admin", { cookie: cookies.admin });
  check("admin can open the admin page", adminPage.status === 200);

  // Invalid login
  const badPassword = await request("/api/v1/auth/login", {
    method: "POST",
    body: { email: accounts.customerA.email, password: "WrongPassword123" },
  });
  check("wrong password returns 401", badPassword.status === 401);
}

try {
  await main();
} finally {
  if (createdIds.length) {
    await prisma.auditLog.deleteMany({ where: { actorId: { in: createdIds } } });
    await prisma.auditLog.deleteMany({ where: { entityId: { in: createdIds } } });
    await prisma.user.deleteMany({ where: { id: { in: createdIds } } });
  }
  await prisma.$disconnect();
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
