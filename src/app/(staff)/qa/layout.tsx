import { StaffShell } from "@/components/layout/staff-shell";
import { requirePageRole } from "@/lib/auth/page-guards";

export default async function QaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requirePageRole(["QA_REGULATORY", "ADMIN"], "/qa");

  return (
    <StaffShell area="qa" userName={user.name} userEmail={user.email}>
      {children}
    </StaffShell>
  );
}
