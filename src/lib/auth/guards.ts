import { forbidden, unauthenticated } from "@/lib/http/errors";
import { getSessionUser, type SessionUser } from "@/lib/auth/session";

export const STAFF_ROLES = [
  "SUPPORT_AGENT",
  "PRODUCT_CONTENT_MANAGER",
  "QA_REGULATORY",
  "EDITOR",
  "ADMIN",
] as const;

export type Role =
  | "CUSTOMER"
  | "SUPPORT_AGENT"
  | "PRODUCT_CONTENT_MANAGER"
  | "QA_REGULATORY"
  | "EDITOR"
  | "ADMIN";

export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) throw unauthenticated();
  return user;
}

export function hasRole(user: SessionUser, ...roles: Role[]): boolean {
  return roles.some((role) => user.roles.includes(role));
}

export async function requireRole(...roles: Role[]): Promise<SessionUser> {
  const user = await requireUser();
  if (!hasRole(user, ...roles)) throw forbidden();
  return user;
}

export function hasPermission(user: SessionUser, permission: string): boolean {
  return user.permissions.includes(permission);
}

/**
 * Staff access always needs a second factor once MFA is enrolled. This helper
 * is the single gate; it is used by staff routes added from Phase 5.
 */
export function requireStaffMfa(user: SessionUser): SessionUser {
  if (!user.mfaEnabled) throw forbidden();
  return user;
}
