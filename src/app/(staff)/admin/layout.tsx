import { StaffShell } from "@/components/layout/staff-shell";
import { requirePageRole } from "@/lib/auth/page-guards";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requirePageRole(["ADMIN"], "/admin");

  return (
    <StaffShell area="admin" userName={user.name} userEmail={user.email}>
      {children}
    </StaffShell>
  );
}
