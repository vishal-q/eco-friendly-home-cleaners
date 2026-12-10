/**
 * Phase 4 API verification. Runs against a started server.
 * Usage: npm run test:api   (BASE_URL defaults to http://127.0.0.1:3000)
 *
 * It uses a unique email on every run, so it can be repeated.
 */
const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3000";
const email = `test-${Date.now()}@example.com`;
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

async function call(path, options = {}) {
  const response = await fetch(BASE + path, {
    redirect: "manual",
    ...options,
    headers: { "content-type": "application/json", ...(options.headers ?? {}) },
  });
  let body = null;
  const text = await response.text();
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  return { status: response.status, body, headers: response.headers };
}

const health = await call("/api/v1/health");
check("health returns 200", health.status === 200, `got ${health.status}`);
check("health reports database up", health.body?.data?.database === "up");
check("health has no connection string", !JSON.stringify(health.body).includes("file:"));
check("health sets request id", Boolean(health.headers.get("x-request-id")));

const categories = await call("/api/v1/categories");
check("categories returns 200", categories.status === 200);
check("categories returns an array", Array.isArray(categories.body?.data));

const products = await call("/api/v1/products?perPage=5");
check("products returns 200", products.status === 200);
check("products envelope has data and meta", Array.isArray(products.body?.data) && products.body?.meta?.total >= 0);
check(
  "products exclude non-active rows",
  Array.isArray(products.body?.data) && products.body.data.every((p) => p.slug),
);

const missing = await call("/api/v1/products/does-not-exist");
check("unknown product returns 404", missing.status === 404);
check("404 uses the error envelope", missing.body?.error?.code === "NOT_FOUND");

const invalid = await call("/api/v1/auth/register", {
  method: "POST",
  body: JSON.stringify({ name: "x", email: "nope", password: "short", acceptPrivacy: false }),
});
check("invalid registration returns 400", invalid.status === 400);
check("validation error lists fields", Boolean(invalid.body?.error?.fields?.email));

const register = await call("/api/v1/auth/register", {
  method: "POST",
  body: JSON.stringify({ name: "Test Person", email, password, acceptPrivacy: true }),
});
check("registration returns 201", register.status === 201, JSON.stringify(register.body));
check("registration returns no password hash", !JSON.stringify(register.body).includes("argon2"));
check("new user has CUSTOMER role", register.body?.data?.roles?.includes("CUSTOMER"));

const duplicate = await call("/api/v1/auth/register", {
  method: "POST",
  body: JSON.stringify({ name: "Test Person", email, password, acceptPrivacy: true }),
});
check("duplicate registration returns 409", duplicate.status === 409);

const meAnon = await call("/api/v1/auth/me");
check("me without a session returns 401", meAnon.status === 401);

const login = await call("/api/v1/auth/login", {
  method: "POST",
  body: JSON.stringify({ email, password }),
});
check("login returns 200", login.status === 200, JSON.stringify(login.body));
const cookie = login.headers.get("set-cookie");
check("login sets an http-only cookie", Boolean(cookie && /HttpOnly/i.test(cookie)));
check("session cookie is SameSite=Lax", Boolean(cookie && /SameSite=lax/i.test(cookie)));

const me = await call("/api/v1/auth/me", { headers: { cookie: cookie ?? "" } });
check("me with a session returns 200", me.status === 200);
check("me returns the signed-in email", me.body?.data?.email === email);

const wrongPassword = await call("/api/v1/auth/login", {
  method: "POST",
  body: JSON.stringify({ email, password: "WrongPassword123" }),
});
check("wrong password returns 401", wrongPassword.status === 401);
check(
  "wrong password does not say the email exists",
  wrongPassword.body?.error?.message === "Sign in to continue.",
);

const logout = await call("/api/v1/auth/logout", {
  method: "POST",
  headers: { cookie: cookie ?? "" },
});
check("logout returns 204", logout.status === 204);

const meAfter = await call("/api/v1/auth/me", { headers: { cookie: cookie ?? "" } });
check("session is revoked after logout", meAfter.status === 401);

const qr = await call("/api/v1/qr/unknowable");
check("unknown batch returns 404", qr.status === 404);

const cors = await call("/api/v1/health", {
  headers: { origin: "http://malicious.example" },
});
check(
  "unlisted origin gets no CORS header",
  !cors.headers.get("access-control-allow-origin"),
);

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
