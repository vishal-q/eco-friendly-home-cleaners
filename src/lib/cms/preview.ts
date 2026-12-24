import { getSessionUser } from "@/lib/auth/session";

/** Draft preview is allowed only for signed-in CMS staff with ?preview=1. */
export async function canPreviewCms(): Promise<boolean> {
  const user = await getSessionUser();
  if (!user) return false;
  return user.roles.some((role) =>
    ["ADMIN", "PRODUCT_CONTENT_MANAGER", "EDITOR"].includes(role),
  );
}
