import type { Metadata } from "next";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth/session";
import { PageHeader } from "@/components/layout/page-header";
import { EnquiriesManager } from "@/components/admin/cms/managers";

export const metadata: Metadata = { title: "Contact enquiries" };

export default async function AdminCmsEnquiriesPage() {
  const user = await getSessionUser();
  const isAdmin = Boolean(user?.roles.includes("ADMIN"));
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Website CMS"
        title="Contact and enquiries"
        description="Every message from the public contact form is stored here. Update the status as you handle each enquiry."
        action={
          <Link href="/admin/cms/pages/contact" className="text-xs font-medium text-forest-800 underline underline-offset-4">
            Edit contact page content
          </Link>
        }
      />
      <EnquiriesManager canDelete={isAdmin} />
    </div>
  );
}
