import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { ProductAdmin } from "@/components/admin/product-admin";

export const metadata: Metadata = { title: "Products" };

export default function ContentProductsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catalog"
        title="Products"
        description="Create, edit and publish the product catalogue. Every change is audited."
      />
      <Alert tone="note" title="Approved content only">
        Publish ingredient, safety and price data only after the product owner and
        QA approve it. Demo rows are labelled and must not be sold.
      </Alert>
      <ProductAdmin />
    </div>
  );
}
