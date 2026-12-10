import { StaffShell } from "@/components/layout/staff-shell";
import { requirePageRole } from "@/lib/auth/page-guards";

export default async function ContentStudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requirePageRole(
    ["PRODUCT_CONTENT_MANAGER", "ADMIN"],
    "/content-studio",
  );

  return (
    <StaffShell area="content" userName={user.name} userEmail={user.email}>
      {children}
    </StaffShell>
  );
}
