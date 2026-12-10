import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ProductListing } from "@/components/product/product-listing";
import { PlaceholderNote } from "@/components/sections/placeholder-note";
import { listProducts } from "@/lib/services/product.service";

export const metadata: Metadata = {
  title: "Bundles",
  description: "Bundles for more than one room.",
};

export const revalidate = 60;

export default async function BundlesPage() {
  const { items } = await listProducts({ page: 1, perPage: 48, productType: "BUNDLE" });

  return (
    <div className="container-page py-10 sm:py-12">
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: "Bundles" }]}
        className="mb-5"
      />
      <div className="mb-6 max-w-2xl space-y-2">
        <p className="eyebrow">Every room</p>
        <h1 className="font-display text-4xl leading-tight text-forest-950">
          Bundles
        </h1>
        <p className="text-[0.98rem] leading-relaxed text-ink-600">
          More than one bottle, packed as a set.
        </p>
      </div>
      <PlaceholderNote className="mb-8" />
      <ProductListing items={items} initialType="BUNDLE" />
    </div>
  );
}
