import type { Metadata } from "next";
import { getSessionUser } from "@/lib/auth/session";
import { PageHeader } from "@/components/layout/page-header";
import { PageEditor } from "@/components/admin/cms/content-editor";

export const metadata: Metadata = { title: "Privacy policy and terms" };

export default async function AdminCmsLegalPage() {
  const user = await getSessionUser();
  const canPublish = Boolean(user?.roles.includes("ADMIN"));
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Website CMS"
        title="Privacy policy and terms of service"
        description="Edit and publish both legal documents. Text inside square brackets marks details that the business must confirm. Do not add claims or certifications that are not approved."
      />
      <PageEditor
        resource="legal"
        slug="privacy"
        mode="legal"
        heading="Privacy policy"
        description="Shown at /legal/privacy when published."
        publicHref="/legal/privacy"
        canPublish={canPublish}
      />
      <PageEditor
        resource="legal"
        slug="terms"
        mode="legal"
        heading="Terms of service"
        description="Shown at /legal/terms when published."
        publicHref="/legal/terms"
        canPublish={canPublish}
      />
    </div>
  );
}
