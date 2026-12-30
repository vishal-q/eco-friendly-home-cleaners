import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { ProductCard } from "@/components/product/product-card";
import { SectionHeading } from "@/components/sections/section-heading";
import {
  IMG_ALL_PURPOSE,
  IMG_GLASS_CLEANER,
  IMG_KITCHEN,
  IMG_PODS_PACK_4,
  IMG_PODS_PACK_12,
  IMG_STARTER_KIT,
} from "@/lib/products/images";
import type { ProductDto } from "@/lib/products/dto";
import type { HomeContent } from "@/lib/cms/defaults";
import { formatPrice } from "@/lib/utils";

/** Static product concept cards shown when no DB products exist yet */
const conceptProducts = [
  {
    slug: "all-purpose-cleaner",
    name: "All-Purpose Surface Cleaner",
    type: "Refill pack",
    img: IMG_ALL_PURPOSE,
    desc: "For sealed hard surfaces throughout the home.",
    href: "/products",
  },
  {
    slug: "glass-cleaner",
    name: "Glass & Mirror Cleaner",
    type: "Refill pack",
    img: IMG_GLASS_CLEANER,
    desc: "Streak-free formula for glass and mirrored surfaces.",
    href: "/products",
  },
  {
    slug: "kitchen-degreaser",
    name: "Kitchen Degreaser",
    type: "Refill pack",
    img: IMG_KITCHEN,
    desc: "Cuts through grease on hobs, splashbacks and surfaces.",
    href: "/products",
  },
  {
    slug: "pods-4",
    name: "Refill Pods — 4 Pack",
    type: "Refill pack",
    img: IMG_PODS_PACK_4,
    desc: "Four concentrated pods. One pod per bottle fill.",
    href: "/refills",
  },
  {
    slug: "pods-12",
    name: "Refill Pods — 12 Pack",
    type: "Refill pack",
    img: IMG_PODS_PACK_12,
    desc: "Best-value refill pack. Twelve pods for the household.",
    href: "/refills",
  },
  {
    slug: "starter-kit",
    name: "Glass Bottle Starter Kit",
    type: "Starter kit",
    img: IMG_STARTER_KIT,
    desc: "Glass bottle, trigger and three pods to begin.",
    href: "/starter-kits",
  },
];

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
              View all products <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          }
        />

        {/* Live DB products when available */}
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
          /* Concept product cards when DB is empty */
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {conceptProducts.map((p, i) => (
              <li
                key={p.slug}
                className={`hover-lift group relative overflow-hidden rounded-3xl border border-sand-200 bg-white ${i === 1 ? "lg:mt-8" : i === 2 ? "lg:mt-4" : ""}`}
              >
                {/* Image */}
                <div className="img-zoom relative aspect-[4/3] overflow-hidden bg-sand-100">
                  <Image
                    src={p.img}
                    alt={p.name}
                    fill
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-950/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <span className="absolute right-3 top-3 grid scale-75 place-items-center rounded-full bg-white/90 p-2 opacity-0 shadow-soft backdrop-blur-sm transition-all duration-200 group-hover:scale-100 group-hover:opacity-100">
                    <ArrowUpRight className="size-4 text-forest-900" aria-hidden="true" />
                  </span>
                  <span className="absolute left-3 top-3 rounded-full bg-forest-900 px-2.5 py-1 text-[0.68rem] font-semibold text-sand-50">
                    {p.type}
                  </span>
                </div>
                {/* Body */}
                <div className="p-5">
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-forest-500">
                    Renvyora
                  </p>
                  <h3 className="mt-1 font-display text-[1.08rem] leading-snug text-forest-950">
                    <Link href={p.href} className="after:absolute after:inset-0 after:content-['']">
                      {p.name}
                    </Link>
                  </h3>
                  <p className="mt-1.5 text-[0.88rem] text-ink-400">{p.desc}</p>
                  <p className="mt-3 text-[0.72rem] font-medium text-ink-300">
                    Prices confirmed on product page
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}

        {/* Category quick-links */}
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          {[
            { href: "/starter-kits", label: "✦ Starter kits" },
            { href: "/refills", label: "◈ Refill pods" },
            { href: "/bundles", label: "⌘ Bundles" },
            { href: "/products", label: "→ Full catalogue" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full border border-sand-200 bg-white px-5 py-2.5 text-sm font-medium text-ink-500 transition-all hover:border-forest-500/30 hover:bg-forest-50 hover:text-forest-800"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
