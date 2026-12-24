import { forbidden } from "@/lib/http/errors";
import { requireRole } from "@/lib/auth/guards";
import type { SessionUser } from "@/lib/auth/session";

export const CMS_ROLES = ["ADMIN", "PRODUCT_CONTENT_MANAGER", "EDITOR"] as const;
export const CMS_UPLOAD_ROLES = ["ADMIN", "PRODUCT_CONTENT_MANAGER"] as const;

/** ADMIN = Super Admin, PRODUCT_CONTENT_MANAGER = Content Admin, EDITOR = Editor. */
export function isCmsAdmin(user: SessionUser): boolean {
  return user.roles.includes("ADMIN");
}

export async function requireCmsReader(): Promise<SessionUser> {
  return requireRole(...CMS_ROLES);
}

export async function requireCmsEditor(): Promise<SessionUser> {
  return requireRole(...CMS_ROLES);
}

export async function requireCmsUploader(): Promise<SessionUser> {
  return requireRole(...CMS_UPLOAD_ROLES);
}

/** Only a Super Admin can publish, unpublish or delete content. */
export async function requireCmsPublisher(): Promise<SessionUser> {
  return requireRole("ADMIN");
}

export function assertPublishPermission(
  user: SessionUser,
  resource: string,
  data: Record<string, unknown>,
): void {
  if (isCmsAdmin(user)) return;
  const publishes =
    data.status === "PUBLISHED" ||
    data.status === "OPEN" ||
    data.status === "APPROVED" ||
    data.isPublished === true;
  if (publishes) {
    throw forbidden();
  }
}
