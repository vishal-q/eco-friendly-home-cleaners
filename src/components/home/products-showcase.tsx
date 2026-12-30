import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { ProductCard } from "@/components/product/product-card";
import { SectionHeading } from "@/components/sections/section-heading";
import type { ProductDto } from "@/lib/products/dto";
import type { HomeContent } from "@/lib/cms/defaults";

export function ProductsShowcase({
  c,
  products,
}: {
  c: HomeContent;
  products: ProductDto[];
}) {
  return (
    <section className="section border-y border-sand-200 bg-white">
      <div className="container-page space-y-12">
        <SectionHeading
          eyebrow="The range"
          title={c.featuredTitle}
          description={c.featuredBody}
          action={
            <Link href="/products" className={buttonStyles({ variant: "outline", size: "md" })}>
              View all products
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          }
        />

        {products.length ? (
          <div className="perspective-container">
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product, i) => (
                <li key={product.id} className={i === 1 ? "lg:mt-8" : i === 2 ? "lg:mt-4" : ""}>
                  <ProductCard product={product} priority={i === 0} />
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-sand-300 bg-gradient-to-b from-sand-50 to-white px-8 py-16 text-center">
            <p className="font-display text-2xl text-ink-300">
              Catalogue coming soon
            </p>
            <p className="mt-2 text-sm text-ink-400">
              Products appear here once they are added and activated.
            </p>
          </div>
        )}

        {/* Category quick-links */}
        <div className="flex flex-wrap justify-center gap-3 pt-4">
          {[
            { href: "/starter-kits", label: "Starter kits" },
            { href: "/refills", label: "Refill pods" },
            { href: "/bundles", label: "Bundles" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full border border-sand-300 bg-white px-5 py-2 text-sm font-medium text-ink-600 transition-colors hover:border-forest-500/40 hover:bg-forest-50 hover:text-forest-800"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
