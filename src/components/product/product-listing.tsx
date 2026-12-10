"use client";

import { useMemo, useState } from "react";
import { SlidersHorizontal, SearchX } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import { Input, Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/feedback";
import { formatPrice } from "@/lib/utils";
import type { ProductDto } from "@/lib/products/dto";

type SortKey = "featured" | "price-asc" | "price-desc" | "name";

const sortOptions: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name: A to Z" },
];

/**
 * Filters and sorts the products the server sent from the database. The server
 * decides what is visible (active rows only); this component only narrows it.
 */
export function ProductListing({
  items,
  initialCategory = "all",
  initialQuery = "",
  initialType = "all",
}: {
  items: ProductDto[];
  initialCategory?: string;
  initialQuery?: string;
  initialType?: string;
}) {
  const [category, setCategory] = useState(initialCategory);
  const [type, setType] = useState(initialType);
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState<SortKey>("featured");

  const categories = useMemo(
    () => [
      { slug: "all", name: "All products" },
      ...Array.from(
        new Map(items.map((item) => [item.category.slug, item.category])).values(),
      ),
    ],
    [items],
  );

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return items
      .filter((product) => {
        const matchesCategory =
          category === "all" || product.category.slug === category;
        const matchesType = type === "all" || product.productType === type;
        const matchesQuery =
          !term ||
          product.name.toLowerCase().includes(term) ||
          (product.shortDescription ?? "").toLowerCase().includes(term);
        return matchesCategory && matchesType && matchesQuery;
      })
      .sort((a, b) => {
        const priceA = a.priceFromMinor ?? 0;
        const priceB = b.priceFromMinor ?? 0;
        if (sort === "price-asc") return priceA - priceB;
        if (sort === "price-desc") return priceB - priceA;
        if (sort === "name") return a.name.localeCompare(b.name);
        return 0;
      });
  }, [items, category, type, query, sort]);

  if (!items.length) {
    return (
      <EmptyState
        icon={<SearchX className="size-5" aria-hidden="true" />}
        title="No products are published yet"
        description="The catalogue is empty. A content manager can add and activate products from the content studio."
      />
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[15rem_1fr] lg:gap-10">
      <aside aria-label="Product filters" className="space-y-6">
        <div className="hidden lg:block">
          <h2 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-500">
            <SlidersHorizontal className="size-3.5" aria-hidden="true" />
            Categories
          </h2>
          <ul className="space-y-1">
            {categories.map((item) => (
              <li key={item.slug}>
                <button
                  type="button"
                  onClick={() => setCategory(item.slug)}
                  aria-pressed={category === item.slug}
                  className={
                    category === item.slug
                      ? "w-full rounded-md bg-forest-900 px-3 py-2 text-left text-sm font-medium text-sand-50"
                      : "w-full rounded-md px-3 py-2 text-left text-sm text-ink-600 transition-colors hover:bg-sand-100 hover:text-ink-900"
                  }
                >
                  {item.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:hidden">
          <div
            role="group"
            aria-label="Filter by category"
            className="flex gap-2 overflow-x-auto pb-1"
          >
            {categories.map((item) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => setCategory(item.slug)}
                aria-pressed={category === item.slug}
                className={
                  category === item.slug
                    ? "shrink-0 rounded-full bg-forest-900 px-4 py-2 text-xs font-medium text-sand-50"
                    : "shrink-0 rounded-full border border-sand-300 bg-white px-4 py-2 text-xs text-ink-700"
                }
              >
                {item.name}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-500">
            Product type
          </h2>
          <div className="space-y-1.5">
            {[
              { value: "all", label: "All types" },
              { value: "STARTER_KIT", label: "Starter kits" },
              { value: "REFILL", label: "Refill packs" },
              { value: "BUNDLE", label: "Bundles" },
            ].map((option) => (
              <label key={option.value} className="flex items-center gap-2 text-sm text-ink-600">
                <input
                  type="radio"
                  name="product-type"
                  checked={type === option.value}
                  onChange={() => setType(option.value)}
                  className="size-4 accent-forest-700"
                />
                {option.label}
              </label>
            ))}
          </div>
        </div>

        <div className="hidden rounded-lg border border-dashed border-sand-300 p-4 text-xs leading-relaxed text-ink-500 lg:block">
          Demo rows are clearly marked. Prices are placeholders until the product
          owner approves them.
        </div>
      </aside>

      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <Input
            label="Search products"
            name="product-search"
            type="search"
            placeholder="Search bottles, refills, kits"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="sm:max-w-xs"
          />
          <Select
            label="Sort by"
            name="sort"
            value={sort}
            onChange={(event) => setSort(event.target.value as SortKey)}
            className="w-full sm:w-44"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex items-center justify-between">
          <p className="text-sm text-ink-500" aria-live="polite">
            {visible.length} {visible.length === 1 ? "product" : "products"}
          </p>
          <Badge tone="sand">Live catalogue</Badge>
        </div>

        {visible.length ? (
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={<SearchX className="size-5" aria-hidden="true" />}
            title="No products match these filters"
            description="Try a different category, product type, or clear the search field."
          />
        )}

        <p className="text-xs text-ink-400">
          Price per refill from{" "}
          {items[0]?.pricePerRefillMinor
            ? formatPrice(items[0].pricePerRefillMinor)
            : "—"}{" "}
          is illustrative and not approved.
        </p>
      </div>
    </div>
  );
}
