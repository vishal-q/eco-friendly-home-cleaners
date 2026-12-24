import { StaffShell } from "@/components/layout/staff-shell";
import { requirePageRole } from "@/lib/auth/page-guards";

export default async function AdminCmsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requirePageRole(
    ["ADMIN", "PRODUCT_CONTENT_MANAGER", "EDITOR"],
    "/admin/cms",
  );
  if (!user.mfaEnabled) {
    const { redirect } = await import("next/navigation");
    redirect("/account/security?next=/admin/cms");
  }

  return (
    <StaffShell area="cms" userName={user.name} userEmail={user.email}>
      {children}
    </StaffShell>
  );
}
