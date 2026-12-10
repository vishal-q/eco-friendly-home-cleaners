import { StaffShell } from "@/components/layout/staff-shell";
import { requirePageRole } from "@/lib/auth/page-guards";

export default async function SupportDeskLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requirePageRole(
    ["SUPPORT_AGENT", "ADMIN"],
    "/support-desk",
  );

  return (
    <StaffShell area="support" userName={user.name} userEmail={user.email}>
      {children}
    </StaffShell>
  );
}
