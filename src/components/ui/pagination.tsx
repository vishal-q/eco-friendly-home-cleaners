import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Link-based pagination. The current page is announced with aria-current.
 * `buildHref` keeps the component independent of any particular route.
 */
export function Pagination({
  page,
  totalPages,
  buildHref,
  className,
}: {
  page: number;
  totalPages: number;
  buildHref: (page: number) => string;
  className?: string;
}) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) =>
      p === 1 ||
      p === totalPages ||
      Math.abs(p - page) <= 1 ||
      (p === 2 && page > 3) ||
      (p === totalPages - 1 && page < totalPages - 2),
  );

  const item =
    "grid size-9 place-items-center rounded-md border text-sm transition-colors";

  return (
    <nav
      aria-label="Pagination"
      className={cn("flex items-center justify-center gap-1", className)}
    >
      <Link
        href={buildHref(Math.max(1, page - 1))}
        aria-label="Previous page"
        aria-disabled={page === 1}
        className={cn(
          item,
          "border-sand-200 bg-white text-ink-700 hover:border-forest-300 hover:text-forest-800",
          page === 1 && "pointer-events-none opacity-40",
        )}
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
      </Link>

      {pages.map((p, index) => {
        const previous = pages[index - 1];
        const gap = previous && p - previous > 1;
        return (
          <span key={p} className="flex items-center gap-1">
            {gap ? (
              <span className="px-1 text-ink-400" aria-hidden="true">
                …
              </span>
            ) : null}
            <Link
              href={buildHref(p)}
              aria-current={p === page ? "page" : undefined}
              className={cn(
                item,
                p === page
                  ? "border-forest-900 bg-forest-900 font-medium text-sand-50"
                  : "border-sand-200 bg-white text-ink-700 hover:border-forest-300 hover:text-forest-800",
              )}
            >
              {p}
            </Link>
          </span>
        );
      })}

      <Link
        href={buildHref(Math.min(totalPages, page + 1))}
        aria-label="Next page"
        aria-disabled={page === totalPages}
        className={cn(
          item,
          "border-sand-200 bg-white text-ink-700 hover:border-forest-300 hover:text-forest-800",
          page === totalPages && "pointer-events-none opacity-40",
        )}
      >
        <ChevronRight className="size-4" aria-hidden="true" />
      </Link>
    </nav>
  );
}
