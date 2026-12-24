import { redirect } from "next/navigation";
import { getSessionUser, type SessionUser } from "@/lib/auth/session";
import type { Role } from "@/lib/auth/guards";

/**
 * Server-side guard for pages. The middleware only checks that a session cookie
 * exists; this check reads the database, so it is the real control.
 */
export async function requirePageUser(next: string): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(next)}`);
  return user;
}

export async function requirePageRole(
  roles: Role[],
  next: string,
): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(next)}`);
  if (!roles.some((role) => user.roles.includes(role))) redirect("/account");
  return user;
}

export function dashboardFor(user: SessionUser): string {
  if (user.roles.includes("ADMIN")) return "/admin";
  if (user.roles.includes("SUPPORT_AGENT")) return "/support-desk";
  if (user.roles.includes("PRODUCT_CONTENT_MANAGER")) return "/content-studio";
  if (user.roles.includes("EDITOR")) return "/admin/cms";
  if (user.roles.includes("QA_REGULATORY")) return "/qa";
  return "/account";
}
