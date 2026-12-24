import type { Metadata } from "next";
import { getSessionUser } from "@/lib/auth/session";
import { PageHeader } from "@/components/layout/page-header";
import { FaqsManager } from "@/components/admin/cms/managers";

export const metadata: Metadata = { title: "FAQ management" };

export default async function AdminCmsFaqsPage() {
  const user = await getSessionUser();
  const isAdmin = Boolean(user?.roles.includes("ADMIN"));
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Website CMS"
        title="FAQ management"
        description="Add, edit, delete, categorise and reorder questions. Published FAQs appear on the public FAQ page and the homepage."
      />
      <FaqsManager canPublish={isAdmin} canDelete={isAdmin} />
    </div>
  );
}
