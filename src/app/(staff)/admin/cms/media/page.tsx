import type { Metadata } from "next";
import { getSessionUser } from "@/lib/auth/session";
import { PageHeader } from "@/components/layout/page-header";
import { CmsMediaManager } from "@/components/admin/cms/managers";

export const metadata: Metadata = { title: "Media library" };

export default async function AdminCmsMediaPage() {
  const user = await getSessionUser();
  const roles = user?.roles ?? [];
  const canUpload = roles.includes("ADMIN") || roles.includes("PRODUCT_CONTENT_MANAGER");
  const canDelete = roles.includes("ADMIN");
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Website CMS"
        title="Media library"
        description="Upload images, logos, banners and documents. Files are stored in Turso and served from a stable URL. Copy a URL and paste it into any image field."
      />
      <CmsMediaManager canUpload={canUpload} canDelete={canDelete} />
    </div>
  );
}
