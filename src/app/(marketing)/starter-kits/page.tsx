import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ProductListing } from "@/components/product/product-listing";
import { PlaceholderNote } from "@/components/sections/placeholder-note";
import { listProducts } from "@/lib/services/product.service";

export const metadata: Metadata = {
  title: "Starter kits",
  description: "A refillable glass bottle and the first set of refill pods.",
};

export const revalidate = 60;

export default async function StarterKitsPage() {
  const { items } = await listProducts({ page: 1, perPage: 48, productType: "STARTER_KIT" });

  return (
    <div className="container-page py-10 sm:py-12">
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: "Starter kits" }]}
        className="mb-5"
      />
      <div className="mb-6 max-w-2xl space-y-2">
        <p className="eyebrow">Start here</p>
        <h1 className="font-display text-4xl leading-tight text-forest-950">
          Starter kits
        </h1>
        <p className="text-[0.98rem] leading-relaxed text-ink-600">
          One bottle, one set of pods, one printed card. Choose a kit for the room
          you clean most.
        </p>
      </div>
      <PlaceholderNote className="mb-8" />
      <ProductListing items={items} initialType="STARTER_KIT" />
    </div>
  );
}
