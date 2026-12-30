import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Rating } from "@/components/ui/rating";
import { formatPrice, cn } from "@/lib/utils";
import type { ProductDto } from "@/lib/products/dto";
import { productImage, typeLabel } from "@/lib/products/present";

export function ProductCard({
  product,
  priority = false,
  className,
}: {
  product: ProductDto;
  priority?: boolean;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-3xl border border-sand-200 bg-white",
        "transition-all duration-[var(--duration-slow)] ease-[var(--ease-out-expo)]",
        "hover:-translate-y-2 hover:border-sand-300 hover:shadow-[var(--shadow-pop)]",
        className,
      )}
    >
      {/* Image */}
      <div className="img-zoom relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-sand-100 to-forest-50">
        <Image
          src={productImage(product)}
          alt={product.name}
          fill
          priority={priority}
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
          className="object-cover transition-transform duration-[var(--duration-xl)] ease-[var(--ease-out-expo)] group-hover:scale-[1.06]"
        />

        {/* Gradient overlay — fades in on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950/30 via-transparent to-transparent opacity-0 transition-opacity duration-[var(--duration-base)] group-hover:opacity-100" />

        {/* Top badges */}
        <div className="absolute left-3 top-3 flex gap-1.5">
          <Badge tone="forest">{typeLabel(product.productType)}</Badge>
          {product.isDemo ? <Badge tone="sand">Demo</Badge> : null}
        </div>

        {/* Top-right arrow — appears on hover */}
        <div className="absolute right-3 top-3 grid size-9 scale-75 place-items-center rounded-full bg-white/90 opacity-0 shadow-soft backdrop-blur-sm transition-all duration-[var(--duration-fast)] group-hover:scale-100 group-hover:opacity-100">
          <ArrowUpRight className="size-4 text-forest-900" aria-hidden="true" />
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-forest-500">
          {product.category.name}
        </p>

        <h3 className="mt-1.5 font-display text-[1.15rem] leading-snug text-forest-950">
          <Link
            href={`/products/${product.slug}`}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-[-2px] focus-visible:after:outline-forest-600"
          >
            {product.name}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-2 text-[0.88rem] leading-relaxed text-ink-400">
          {product.shortDescription ?? product.tagline ?? "Product description pending."}
        </p>

        <Rating className="mt-3" />

        {/* Price + CTA */}
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-sand-100 pt-4">
          <p>
            <span className="text-xs text-ink-400">From </span>
            <span className="font-semibold text-forest-950">
              {product.priceFromMinor !== null
                ? formatPrice(product.priceFromMinor, product.currency)
                : "—"}
            </span>
          </p>
          <span className="inline-flex items-center gap-1 text-[0.72rem] font-semibold text-forest-700 opacity-0 transition-opacity duration-[var(--duration-fast)] group-hover:opacity-100">
            View <ArrowUpRight className="size-3" aria-hidden="true" />
          </span>
        </div>
      </div>
    </article>
  );
}
