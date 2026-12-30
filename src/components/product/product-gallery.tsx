"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function ProductGallery({
  images,
  name,
}: {
  images: string[];
  name: string;
}) {
  const [active, setActive] = useState(0);

  const prev = () => setActive((i) => (i === 0 ? images.length - 1 : i - 1));
  const next = () => setActive((i) => (i === images.length - 1 ? 0 : i + 1));

  return (
    <div className="space-y-4">
      {/* Main image */}
      <div className="perspective-container">
        <div className="card-3d relative aspect-[4/5] overflow-hidden rounded-3xl border border-sand-200 bg-gradient-to-br from-sand-100 to-forest-50 shadow-[var(--shadow-lift)] sm:aspect-[4/3] lg:aspect-[4/5]">
          <Image
            src={images[active]}
            alt={`${name} — image ${active + 1} of ${images.length}`}
            fill
            priority
            sizes="(min-width: 1024px) 46vw, 92vw"
            className="object-cover transition-all duration-[var(--duration-slow)] ease-[var(--ease-out-expo)]"
          />

          {/* Shimmer overlay */}
          <div className="pointer-events-none absolute inset-0 shimmer" aria-hidden="true" />

          {/* Nav arrows — only when multiple images */}
          {images.length > 1 ? (
            <>
              <button
                type="button"
                onClick={prev}
                aria-label="Previous image"
                className="absolute left-3 top-1/2 -translate-y-1/2 grid size-10 place-items-center rounded-full bg-white/85 shadow-soft backdrop-blur-sm transition-all hover:bg-white hover:scale-110"
              >
                <ChevronLeft className="size-4 text-forest-900" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next image"
                className="absolute right-3 top-1/2 -translate-y-1/2 grid size-10 place-items-center rounded-full bg-white/85 shadow-soft backdrop-blur-sm transition-all hover:bg-white hover:scale-110"
              >
                <ChevronRight className="size-4 text-forest-900" aria-hidden="true" />
              </button>
            </>
          ) : null}

          {/* Dot indicators */}
          {images.length > 1 ? (
            <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5">
              {images.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Show image ${i + 1}`}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-200",
                    i === active ? "w-5 bg-white" : "w-1.5 bg-white/50 hover:bg-white/75",
                  )}
                />
              ))}
            </div>
          ) : null}
        </div>
      </div>

      {/* Thumbnails */}
      {images.length > 1 ? (
        <div
          role="group"
          aria-label="Product images"
          className="flex gap-2.5 overflow-x-auto pb-1"
        >
          {images.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Show image ${index + 1}`}
              aria-pressed={active === index}
              className={cn(
                "relative size-16 shrink-0 overflow-hidden rounded-xl border-2 transition-all sm:size-20",
                active === index
                  ? "border-forest-800 shadow-soft scale-105"
                  : "border-transparent opacity-60 hover:border-sand-300 hover:opacity-100",
              )}
            >
              <Image
                src={image}
                alt=""
                fill
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
