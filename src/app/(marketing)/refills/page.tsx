import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ProductListing } from "@/components/product/product-listing";
import { PlaceholderNote } from "@/components/sections/placeholder-note";
import { listProducts } from "@/lib/services/product.service";

export const metadata: Metadata = {
  title: "Refills",
  description: "Dissolvable refill pods for the refillable bottle range.",
};

export const revalidate = 60;

export default async function RefillsPage() {
  const { items } = await listProducts({ page: 1, perPage: 48, productType: "REFILL" });

  return (
    <div className="container-page py-10 sm:py-12">
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: "Refills" }]}
        className="mb-5"
      />
      <div className="mb-6 max-w-2xl space-y-2">
        <p className="eyebrow">Keep going</p>
        <h1 className="font-display text-4xl leading-tight text-forest-950">
          Refill pods
        </h1>
        <p className="text-[0.98rem] leading-relaxed text-ink-600">
          Small pods for the bottle you already own. Preparation steps come on the
          pack and on the QR page for the batch.
        </p>
      </div>
      <PlaceholderNote className="mb-8" />
      <ProductListing items={items} initialType="REFILL" />
    </div>
  );
}
