import { createHash, randomBytes } from "node:crypto";
import { prisma } from "@/db/prisma";

/**
 * Single-use hashed auth tokens (email verification, password reset). The raw
 * token exists only in the outbound email link; the database stores its
 * SHA-256 hash, mirroring the session-token design.
 */

export const AUTH_TOKEN_TYPES = {
  EMAIL_VERIFY: "EMAIL_VERIFY",
  PASSWORD_RESET: "PASSWORD_RESET",
} as const;

export type AuthTokenType =
  (typeof AUTH_TOKEN_TYPES)[keyof typeof AUTH_TOKEN_TYPES];

export const TOKEN_TTL_MINUTES = {
  EMAIL_VERIFY: 24 * 60,
  PASSWORD_RESET: 60,
} as const;

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

/**
 * Issues a fresh token and retires any previous live token of the same type,
 * so at most one outstanding link per purpose exists per user. Returns the raw
 * token for the email link only; it is never persisted or logged.
 */
export async function issueAuthToken(input: {
  userId: string;
  type: AuthTokenType;
  ttlMinutes: number;
  ip?: string;
}): Promise<string> {
  const token = randomBytes(32).toString("base64url");

  await prisma.authToken.updateMany({
    where: {
      userId: input.userId,
      type: input.type,
      consumedAt: null,
    },
    data: { consumedAt: new Date() },
  });

  await prisma.authToken.create({
    data: {
      userId: input.userId,
      type: input.type,
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + input.ttlMinutes * 60 * 1000),
      requestedIp: input.ip,
    },
  });

  return token;
}

/**
 * Consumes a token exactly once. The conditional update matches only an
 * unconsumed, unexpired row of the expected type, so concurrent submissions
 * cannot both succeed. Returns the owning userId, or null for any bad token.
 */
export async function consumeAuthToken(
  type: AuthTokenType,
  rawToken: string,
): Promise<string | null> {
  if (typeof rawToken !== "string" || rawToken.length < 20 || rawToken.length > 200) {
    return null;
  }

  const consumed = await prisma.authToken.updateMany({
    where: {
      tokenHash: hashToken(rawToken),
      type,
      consumedAt: null,
      expiresAt: { gt: new Date() },
    },
    data: { consumedAt: new Date() },
  });

  if (consumed.count !== 1) return null;

  const row = await prisma.authToken.findUnique({
    where: { tokenHash: hashToken(rawToken) },
    select: { userId: true },
  });

  return row?.userId ?? null;
}
