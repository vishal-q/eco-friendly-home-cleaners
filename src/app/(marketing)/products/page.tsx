import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ProductListing } from "@/components/product/product-listing";
import { PlaceholderNote } from "@/components/sections/placeholder-note";
import { listProducts } from "@/lib/services/product.service";

export const metadata: Metadata = {
  title: "Shop all products",
  description:
    "Refillable glass bottles, dissolvable refill pods, starter kits and bundles for the home.",
};

export const revalidate = 60;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.slice(0, 80) : "";
  const { items } = await listProducts({ page: 1, perPage: 48, q: query || undefined });

  return (
    <div className="container-page py-10 sm:py-12">
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: "Shop" }]}
        className="mb-5"
      />

      <div className="mb-6 max-w-2xl space-y-2">
        <p className="eyebrow">The range</p>
        <h1 className="font-display text-4xl leading-tight text-forest-950">
          Bottles, pods and kits
        </h1>
        <p className="text-[0.98rem] leading-relaxed text-ink-600">
          Start with a kit for one room, add refills when the pods run low, or
          take the bundle for the whole home.
        </p>
      </div>

      <PlaceholderNote className="mb-8" />

      <ProductListing items={items} initialQuery={query} />
    </div>
  );
}
