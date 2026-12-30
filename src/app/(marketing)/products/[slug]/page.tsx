import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Leaf, QrCode, Recycle, ShieldCheck } from "lucide-react";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { Tabs } from "@/components/ui/tabs";
import { Rating } from "@/components/ui/rating";
import { ProductGallery } from "@/components/product/product-gallery";
import { PurchasePanel } from "@/components/product/purchase-panel";
import { ProductCard } from "@/components/product/product-card";
import { PlaceholderNote } from "@/components/sections/placeholder-note";
import { getProductBySlug, listProducts } from "@/lib/services/product.service";
import { productGallery, typeLabel } from "@/lib/products/present";
import { formatPrice } from "@/lib/utils";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const product = await getProductBySlug(slug);
    return {
      title: product.name,
      description: product.shortDescription ?? product.tagline ?? undefined,
    };
  } catch {
    return { title: "Product not found" };
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const product = await getProductBySlug(slug).catch(() => null);
  if (!product) notFound();

  const { items } = await listProducts({ page: 1, perPage: 4 });
  const related = items.filter((item) => item.slug !== product.slug).slice(0, 3);

  return (
    <div className="container-page py-8 sm:py-10">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Shop", href: "/products" },
          { label: product.category.name, href: "/products" },
          { label: product.name },
        ]}
        className="mb-6"
      />

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
        <ProductGallery images={productGallery(product)} name={product.name} />

        <div className="space-y-7">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="forest">{typeLabel(product.productType)}</Badge>
              <Badge tone="sand">{product.category.name}</Badge>
              {product.isDemo ? <Badge tone="warning">Demo record</Badge> : null}
            </div>
            <h1 className="font-display text-3xl leading-tight tracking-[-0.02em] text-forest-950 sm:text-4xl">
              {product.name}
            </h1>
            <p className="text-[1.02rem] leading-relaxed text-ink-600">
              {product.tagline ?? "Product description pending approval."}
            </p>
            <Rating />
          </div>

          <PurchasePanel product={product} />

          <div className="grid gap-2.5 rounded-2xl border border-sand-200 bg-gradient-to-br from-forest-50/50 to-sand-50 p-4 text-sm text-ink-600 sm:grid-cols-3">
            <p className="flex items-center gap-2">
              <QrCode className="size-4 text-forest-600" aria-hidden="true" />
              QR preparation card
            </p>
            <p className="flex items-center gap-2">
              <Recycle className="size-4 text-forest-600" aria-hidden="true" />
              Refillable bottle
            </p>
            <p className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-forest-600" aria-hidden="true" />
              Label-led safety steps
            </p>
          </div>

          <dl className="grid gap-2 text-sm sm:grid-cols-2">
            <div className="rounded-xl border border-sand-200 bg-white px-3.5 py-2.5 shadow-[var(--shadow-soft)]">
              <dt className="text-xs text-ink-400">Price per refill</dt>
              <dd className="mt-0.5 font-semibold text-ink-900">
                {product.pricePerRefillMinor !== null
                  ? formatPrice(product.pricePerRefillMinor, product.currency)
                  : "Not set"}
              </dd>
            </div>
            <div className="rounded-xl border border-sand-200 bg-white px-3.5 py-2.5 shadow-[var(--shadow-soft)]">
              <dt className="text-xs text-ink-400">Price per 500 ml</dt>
              <dd className="mt-0.5 font-semibold text-ink-900">
                {product.pricePer500mlMinor !== null
                  ? formatPrice(product.pricePer500mlMinor, product.currency)
                  : "Not applicable"}
              </dd>
            </div>
          </dl>

          <PlaceholderNote />
        </div>
      </div>

      <div className="mt-12 max-w-3xl">
        <Tabs
          items={[
            {
              id: "about",
              label: "About",
              content: (
                <div className="space-y-3 text-sm leading-relaxed text-ink-600">
                  <p>
                    {product.shortDescription ?? "Short description pending."}
                  </p>
                  <p>
                    {product.fullDescription ??
                      "Full description pending product approval."}
                  </p>
                </div>
              ),
            },
            {
              id: "contents",
              label: "What is in the pack",
              content: product.kitContents.length ? (
                <ul className="space-y-2 text-sm text-ink-600">
                  {product.kitContents.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 rounded-md border border-sand-200 bg-white px-3 py-2.5"
                    >
                      <Leaf
                        className="mt-0.5 size-3.5 shrink-0 text-forest-600"
                        aria-hidden="true"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-ink-600">
                  Pack contents are not published for this product yet.
                </p>
              ),
            },
            {
              id: "usage",
              label: "How to use",
              content: (
                <p className="text-sm leading-relaxed text-ink-600">
                  {product.usageInstructions ??
                    "Usage instructions are pending approval. Always follow the printed label."}
                </p>
              ),
            },
            {
              id: "safety",
              label: "Safety",
              content: (
                <div className="space-y-3">
                  <Alert tone="warning" title="Label-led instructions">
                    {product.safetyInfo ??
                      "Safety information is pending regulatory approval. Always follow the product label."}
                  </Alert>
                  <p className="text-sm leading-relaxed text-ink-600">
                    Preparation time, water volume and hazard statements are
                    controlled per product and per batch.
                  </p>
                </div>
              ),
            },
            {
              id: "ingredients",
              label: "Ingredients",
              content: (
                <div className="space-y-3">
                  <p className="text-sm leading-relaxed text-ink-600">
                    {product.ingredients ??
                      "The ingredient list is not published. It appears only after the formulation and label are approved."}
                  </p>
                  <Link
                    href="/ingredients-and-safety"
                    className="link-underline text-sm font-medium text-forest-800"
                  >
                    Read the disclosure policy
                  </Link>
                </div>
              ),
            },
          ]}
        />
      </div>

      {related.length ? (
        <section aria-labelledby="related-heading" className="mt-16">
          <div className="mb-5 flex items-end justify-between gap-4">
            <h2 id="related-heading" className="font-display text-2xl text-forest-950">
              More from the range
            </h2>
            <Link
              href="/products"
              className="flex items-center gap-1.5 text-sm text-forest-800"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              All products
            </Link>
          </div>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <li key={item.id}>
                <ProductCard product={item} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
