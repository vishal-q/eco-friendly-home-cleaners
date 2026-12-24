import type { Metadata } from "next";
import { getSessionUser } from "@/lib/auth/session";
import { PageHeader } from "@/components/layout/page-header";
import { TestimonialsManager } from "@/components/admin/cms/managers";

export const metadata: Metadata = { title: "Testimonials management" };

export default async function AdminCmsTestimonialsPage() {
  const user = await getSessionUser();
  const isAdmin = Boolean(user?.roles.includes("ADMIN"));
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Website CMS"
        title="Testimonials and reviews"
        description="Add and edit reviews. A review appears publicly only after a Super Admin approves and publishes it. Featured reviews appear on the homepage."
      />
      <TestimonialsManager canPublish={isAdmin} canDelete={isAdmin} />
    </div>
  );
}
