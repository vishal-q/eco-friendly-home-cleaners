import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/db/prisma";
import { env, isProduction } from "@/lib/config/env";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  status: string;
  mfaEnabled: boolean;
  roles: string[];
  permissions: string[];
};

const ttlHours = env.SESSION_TTL_HOURS;

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

/**
 * Creates a database-backed session. Only the SHA-256 hash of the bearer token
 * is stored, so a database read cannot be replayed as a cookie.
 */
export async function createSession(input: {
  userId: string;
  ip?: string;
  userAgent?: string;
}) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + ttlHours * 60 * 60 * 1000);

  await prisma.session.create({
    data: {
      userId: input.userId,
      tokenHash: hashToken(token),
      expiresAt,
      ip: input.ip,
      userAgent: input.userAgent,
    },
  });

  const store = await cookies();
  store.set(env.SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });

  return { token, expiresAt };
}

export async function destroyCurrentSession() {
  const store = await cookies();
  const token = store.get(env.SESSION_COOKIE_NAME)?.value;
  if (token) {
    await prisma.session.updateMany({
      where: { tokenHash: hashToken(token), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
  store.delete(env.SESSION_COOKIE_NAME);
}

export async function revokeAllSessions(userId: string) {
  await prisma.session.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

/** Returns the signed-in user, or null. Never throws. */
export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(env.SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: {
      user: {
        include: {
          roles: {
            include: {
              role: { include: { permissions: { include: { permission: true } } } },
            },
          },
        },
      },
    },
  });

  if (!session) return null;
  if (session.revokedAt || session.expiresAt <= new Date()) return null;
  if (session.user.status !== "ACTIVE" || session.user.deletedAt) return null;

  const roles = session.user.roles.map((entry) => entry.role.name);
  const permissions = [
    ...new Set(
      session.user.roles.flatMap((entry) =>
        entry.role.permissions.map((item) => item.permission.key),
      ),
    ),
  ];

  return {
    id: session.user.id,
    email: session.user.email,
    name: session.user.name,
    status: session.user.status,
    mfaEnabled: session.user.mfaEnabled,
    roles,
    permissions,
  };
}
