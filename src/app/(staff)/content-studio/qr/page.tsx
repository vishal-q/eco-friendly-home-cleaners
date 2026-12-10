import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { QrAdmin } from "@/components/admin/qr-admin";

export const metadata: Metadata = { title: "QR codes and preparation" };

export default function QrPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catalog"
        title="QR codes and preparation"
        description="Create batch codes, generate QR labels and publish preparation instructions."
      />
      <Alert tone="note" title="Approved content only">
        Customers see only approved instructions. Leave a notice blank if no
        approved safety text exists.
      </Alert>
      <QrAdmin />
    </div>
  );
}
