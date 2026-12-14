/**
 * Secure first-admin provisioning. There is no public admin sign-up endpoint.
 * Run this from your own machine or a trusted terminal, with the production
 * DATABASE_URL in the environment:
 *
 *   ADMIN_EMAIL="you@example.com" ADMIN_PASSWORD="a long passphrase 123" \
 *   ADMIN_NAME="Your Name" node --env-file=.env scripts/create-admin.mjs
 *
 * The account is created with the ADMIN role only. Two-step sign-in (MFA) is
 * enrolled by the admin after the first sign-in, at /account/security. The
 * admin panel stays closed until MFA is on.
 */
import { hash } from "@node-rs/argon2";
import { PrismaClient } from "@prisma/client";
import { PrismaLibSQL } from "@prisma/adapter-libsql";
import { createClient } from "@libsql/client";

const email = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD ?? "";
const name = (process.env.ADMIN_NAME ?? "Administrator").trim();

function fail(message) {
  console.error(`Error: ${message}`);
  process.exit(1);
}

if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) fail("Set ADMIN_EMAIL to a valid email address.");
if (password.length < 12) fail("Set ADMIN_PASSWORD to at least 12 characters.");
if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
  fail("ADMIN_PASSWORD must include a letter and a number.");
}
const url = (process.env.TURSO_DATABASE_URL ?? process.env.DATABASE_URL ?? "").trim();
const authToken = process.env.TURSO_AUTH_TOKEN?.trim();

if (!url) fail("Set TURSO_DATABASE_URL (production) or DATABASE_URL (local).");

const client = createClient({ url, ...(authToken ? { authToken } : {}) });
const prisma = new PrismaClient({ adapter: new PrismaLibSQL(client) });
const passwordHash = await hash(password, {
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
});

try {
  const role = await prisma.role.findUnique({ where: { name: "ADMIN" } });
  if (!role) fail("The ADMIN role is missing. Run the seed script first.");

  const user = await prisma.user.upsert({
    where: { email },
    update: { name, passwordHash, status: "ACTIVE", deletedAt: null },
    create: { email, name, passwordHash, status: "ACTIVE" },
  });

  await prisma.userRole.deleteMany({ where: { userId: user.id } });
  await prisma.userRole.create({ data: { userId: user.id, roleId: role.id } });
  await prisma.session.updateMany({
    where: { userId: user.id, revokedAt: null },
    data: { revokedAt: new Date() },
  });

  console.log(`Admin ready: ${email}`);
  console.log("1. Sign in at /admin/login");
  console.log("2. Enrol two-step sign-in at /account/security");
  console.log("3. Open /admin");
} finally {
  await prisma.$disconnect();
}
