import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { buttonStyles } from "@/components/ui/button";
import { ProductCard } from "@/components/product/product-card";
import { SectionHeading } from "@/components/sections/section-heading";
import { getServicesPage } from "@/lib/cms/data";
import { canPreviewCms } from "@/lib/cms/preview";
import { PreviewBanner } from "@/components/cms/preview-banner";
import { listProducts } from "@/lib/services/product.service";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getServicesPage();
  return {
    title: page.seoTitle ?? page.title,
    description: page.seoDescription ?? page.summary,
  };
}

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const previewParams = await searchParams;
  const preview = previewParams.preview === "1" && (await canPreviewCms());
  const [page, { items: products }] = await Promise.all([
    getServicesPage(preview),
    listProducts({ page: 1, perPage: 6 }),
  ]);
  const c = page.content;

  return (
    <div>
      <PreviewBanner status={page.status} />
      <div className="container-page py-10 sm:py-12">
        <Breadcrumb
          items={[{ label: "Home", href: "/" }, { label: "Services and products" }]}
          className="mb-5"
        />
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div className="space-y-4">
            <p className="eyebrow">{c.eyebrow}</p>
            <h1 className="font-display text-4xl leading-tight text-forest-950 sm:text-5xl">
              {c.title}
            </h1>
            <p className="max-w-xl text-[1.02rem] leading-relaxed text-ink-600">{c.subtitle}</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/products" className={buttonStyles({ size: "lg" })}>
                Shop all products <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link href="/contact" className={buttonStyles({ variant: "outline", size: "lg" })}>
                Ask a question
              </Link>
            </div>
          </div>
          {c.heroImageUrl ? (
            <div className="aspect-4/3 overflow-hidden rounded-2xl border border-sand-200 bg-sand-100 shadow-soft">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.heroImageUrl} alt={c.title} className="h-full w-full object-cover" />
            </div>
          ) : null}
        </div>
      </div>

      <section className="section border-y border-sand-200 bg-white">
        <div className="container-page grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="space-y-3">
            <p className="eyebrow">Services</p>
            <h2 className="font-display text-3xl text-forest-950">{c.introTitle}</h2>
            <p className="text-sm leading-relaxed text-ink-600">{c.introBody}</p>
            <h3 className="pt-4 font-display text-xl text-forest-950">{c.servicesTitle}</h3>
          </div>
          <ul className="grid gap-5 sm:grid-cols-2">
            {(c.services ?? []).map((service) => (
              <li key={service.title} className="rounded-xl border border-sand-200 bg-sand-50/60 p-6">
                <h3 className="font-display text-xl text-forest-950">{service.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">{service.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {c.features?.length ? (
        <section className="section">
          <div className="container-page space-y-8">
            <SectionHeading eyebrow="Features" title={c.featuresTitle} align="center" />
            <ul className="grid gap-5 md:grid-cols-3">
              {c.features.map((feature) => (
                <li key={feature.title} className="rounded-xl border border-sand-200 bg-white p-6">
                  <span className="grid size-9 place-items-center rounded-full bg-forest-900 text-sand-50">
                    <Check className="size-4" aria-hidden="true" />
                  </span>
                  <h3 className="mt-3 font-display text-xl text-forest-950">{feature.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-600">{feature.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="section border-t border-sand-200 bg-white">
        <div className="container-page space-y-8">
          <SectionHeading
            eyebrow="Catalogue"
            title="Products and kits"
            description="Every product below comes from the live catalogue with current prices and availability."
            action={
              <Link href="/products" className={buttonStyles({ variant: "outline", size: "md" })}>
                View all products
              </Link>
            }
          />
          {products.length ? (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <li key={product.id}>
                  <ProductCard product={product} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl border border-dashed border-sand-300 bg-sand-50 px-5 py-8 text-center text-sm text-ink-500">
              No products are active yet. Please check back soon.
            </p>
          )}
        </div>
      </section>

      <section className="bg-forest-900 py-14 text-sand-50">
        <div className="container-page flex flex-col items-center gap-4 text-center">
          <h2 className="max-w-2xl font-display text-3xl text-sand-50">{c.ctaTitle}</h2>
          <p className="max-w-lg text-sm leading-relaxed text-sand-200/85">{c.ctaBody}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/products" className={buttonStyles({ variant: "inverse", size: "lg" })}>
              Shop the range
            </Link>
            <Link href="/starter-kits" className={buttonStyles({ variant: "inverse", size: "lg" })}>
              Starter kits
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
