import type { Metadata } from "next";
import { getSessionUser } from "@/lib/auth/session";
import { PageHeader } from "@/components/layout/page-header";
import { ClientsManager } from "@/components/admin/cms/managers";

export const metadata: Metadata = { title: "Clients and partners" };

export default async function AdminCmsClientsPage() {
  const user = await getSessionUser();
  const isAdmin = Boolean(user?.roles.includes("ADMIN"));
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Website CMS"
        title="Clients and partners"
        description="Add, edit, reorder and remove client and partner entries. Only active entries appear on the public page."
      />
      <ClientsManager canDelete={isAdmin} />
    </div>
  );
}
