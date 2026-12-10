import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { MfaSetup } from "@/components/account/mfa-setup";

export const metadata: Metadata = { title: "Security" };

export default function SecurityPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Customer area"
        title="Security"
        description="Add a second factor to protect your account."
      />
      <MfaSetup />
    </div>
  );
}
