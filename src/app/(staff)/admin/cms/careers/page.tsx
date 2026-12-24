import type { Metadata } from "next";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth/session";
import { PageHeader } from "@/components/layout/page-header";
import { ApplicationsManager, JobsManager } from "@/components/admin/cms/managers";

export const metadata: Metadata = { title: "Careers and applications" };

export default async function AdminCmsCareersPage() {
  const user = await getSessionUser();
  const isAdmin = Boolean(user?.roles.includes("ADMIN"));
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Website CMS"
        title="Careers and applications"
        description="Create, edit, open, close and delete job listings. Review applications and track their status. Resume files are private to CMS staff."
        action={
          <Link href="/admin/cms/pages/careers" className="text-xs font-medium text-forest-800 underline underline-offset-4">
            Edit careers page text
          </Link>
        }
      />
      <JobsManager canPublish={isAdmin} canDelete={isAdmin} />
      <ApplicationsManager canDelete={isAdmin} />
    </div>
  );
}
