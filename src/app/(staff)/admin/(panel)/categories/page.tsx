import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { CategoriesManager } from "@/components/admin/categories-manager";

export const metadata: Metadata = { title: "Categories" };

export default function AdminCategoriesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catalogue"
        title="Categories"
        description="Categories group the catalogue. A category that still holds products cannot be deleted."
      />
      <CategoriesManager />
    </div>
  );
}
