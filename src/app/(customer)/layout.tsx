import { CustomerShell } from "@/components/layout/customer-shell";
import { requirePageUser } from "@/lib/auth/page-guards";

export default async function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requirePageUser("/account");

  return (
    <CustomerShell userName={user.name} userEmail={user.email}>
      {children}
    </CustomerShell>
  );
}
