import type { Metadata } from "next";
import { prisma } from "@/db/prisma";
import { PageHeader } from "@/components/layout/page-header";
import { ProductsManager } from "@/components/admin/products-manager";

export const metadata: Metadata = { title: "Products" };

export default async function AdminProductsPage() {
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { slug: true, name: true },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catalogue"
        title="Products"
        description="Create, edit and archive products. Changes are validated on the server and written to the audit log."
      />
      <ProductsManager categories={categories} />
    </div>
  );
}
