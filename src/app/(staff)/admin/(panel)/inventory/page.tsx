import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { InventoryManager } from "@/components/admin/inventory-manager";

export const metadata: Metadata = { title: "Inventory" };

export default function AdminInventoryPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operations"
        title="Inventory"
        description="Stock on hand, low stock alerts and adjustments. Every change is checked on the server."
      />
      <InventoryManager />
    </div>
  );
}
