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
        "group relative flex flex-col overflow-hidden rounded-xl border border-sand-200 bg-white transition-[box-shadow,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-sand-300 hover:shadow-lift",
        className,
      )}
    >
      <div className="relative aspect-4/3 overflow-hidden bg-sand-100">
        <Image
          src={productImage(product)}
          alt=""
          fill
          priority={priority}
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute left-3 top-3 flex gap-1.5">
          <Badge tone="forest">{typeLabel(product.productType)}</Badge>
          {product.isDemo ? <Badge tone="sand">Demo</Badge> : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg leading-snug text-forest-950">
            <Link
              href={`/products/${product.slug}`}
              className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-[-2px] focus-visible:after:outline-forest-600"
            >
              {product.name}
            </Link>
          </h3>
          <ArrowUpRight
            className="mt-1 size-4 shrink-0 text-ink-300 transition-colors group-hover:text-forest-700"
            aria-hidden="true"
          />
        </div>

        <p className="text-sm leading-relaxed text-ink-500 line-clamp-2">
          {product.shortDescription ?? product.tagline ?? "Product description pending."}
        </p>

        <Rating className="pt-0.5" />

        <div className="mt-auto flex items-baseline justify-between gap-2 pt-3">
          <p className="text-sm text-ink-700">
            <span className="text-xs text-ink-400">From </span>
            <span className="font-semibold text-forest-950">
              {product.priceFromMinor !== null
                ? formatPrice(product.priceFromMinor, product.currency)
                : "—"}
            </span>
          </p>
          <span className="text-xs text-ink-400">{product.category.name}</span>
        </div>
      </div>
    </article>
  );
}
