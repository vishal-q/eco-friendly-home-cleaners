import type { Metadata } from "next";
import { getSessionUser } from "@/lib/auth/session";
import { PageHeader } from "@/components/layout/page-header";
import { BlogManager } from "@/components/admin/cms/managers";

export const metadata: Metadata = { title: "Blog management" };

export default async function AdminCmsBlogPage() {
  const user = await getSessionUser();
  const isAdmin = Boolean(user?.roles.includes("ADMIN"));
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Website CMS"
        title="Blog management"
        description="Create, edit, publish and unpublish articles. Drafts are visible only to signed-in CMS staff through the preview link."
      />
      <BlogManager canPublish={isAdmin} canDelete={isAdmin} />
    </div>
  );
}
