import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Leaf,
  Mail,
  MapPin,
  MessageSquareQuote,
  Phone,
  Sparkles,
  Star,
  Clock,
} from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Accordion } from "@/components/ui/accordion";
import { ProductCard } from "@/components/product/product-card";
import { SectionHeading } from "@/components/sections/section-heading";
import { preparationSteps } from "@/lib/catalog";
import { listProducts } from "@/lib/services/product.service";
import {
  getApprovedTestimonials,
  getHomePage,
  getPublishedFaqs,
} from "@/lib/cms/data";
import { canPreviewCms } from "@/lib/cms/preview";
import { PreviewBanner } from "@/components/cms/preview-banner";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getHomePage();
  return {
    title: page.seoTitle ?? page.title,
    description: page.seoDescription ?? page.summary,
  };
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const previewParams = await searchParams;
  const preview = previewParams.preview === "1" && (await canPreviewCms());
  const [page, { items: featured }, testimonials, faqs] = await Promise.all([
    getHomePage(preview),
    listProducts({ page: 1, perPage: 3 }),
    getApprovedTestimonials(),
    getPublishedFaqs(),
  ]);
  const c = page.content;
  const homeTestimonials = (
    testimonials.some((item) => item.isFeatured)
      ? testimonials.filter((item) => item.isFeatured)
      : testimonials
  ).slice(0, 3);
  const homeFaqs = faqs.slice(0, 4);

  return (
    <>
      <PreviewBanner status={page.status} />
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_20%_10%,#eff5ec_0%,transparent_55%),radial-gradient(circle_at_85%_0%,#f5efe3_0%,transparent_45%)]" />
        <div className="container-page grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-20">
          <div className="space-y-7">
            <Badge tone="sand" className="px-3 py-1">
              <Leaf className="size-3" aria-hidden="true" />
              {c.badge}
            </Badge>
            <h1 className="whitespace-pre-line font-display text-[2.6rem] leading-[1.03] tracking-tight text-forest-950 sm:text-6xl">
              {c.heroTitle}
            </h1>
            <p className="max-w-lg text-[1.05rem] leading-relaxed text-ink-600">
              {c.heroSubtitle}
            </p>
            <div className="flex flex-wrap gap-3">
              {c.primaryCtaHref ? (
                <Link href={c.primaryCtaHref} className={buttonStyles({ size: "lg" })}>
                  {c.primaryCtaLabel}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              ) : null}
              {c.secondaryCtaHref ? (
                <Link
                  href={c.secondaryCtaHref}
                  className={buttonStyles({ variant: "outline", size: "lg" })}
                >
                  {c.secondaryCtaLabel}
                </Link>
              ) : null}
            </div>
            {c.highlights?.length ? (
              <ul className="flex flex-wrap gap-x-6 gap-y-2 pt-1 text-sm text-ink-600">
                {c.highlights.map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <Check className="size-3.5 text-forest-600" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div className="relative pb-6 sm:pb-0">
            <div className="relative aspect-4/5 overflow-hidden rounded-2xl border border-sand-200 bg-sand-100 shadow-lift sm:aspect-4/3 lg:aspect-4/5">
              {c.heroImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={c.heroImageUrl}
                  alt={c.heroImageAlt}
                  className="h-full w-full object-cover"
                />
              ) : null}
            </div>
            {c.heroCardText ? (
              <div className="absolute -bottom-4 left-4 right-4 rounded-xl border border-sand-200 bg-white/95 p-4 shadow-soft backdrop-blur-sm sm:left-6 sm:right-auto sm:max-w-xs">
                <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-ink-400">
                  {c.heroCardLabel}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-700">
                  {c.heroCardText}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* Company introduction, mission and vision */}
      <section className="section border-y border-sand-200 bg-white">
        <div className="container-page space-y-10">
          <SectionHeading
            eyebrow="About Renvyora"
            title={c.aboutTitle}
            description={c.aboutBody}
            action={
              <Link href="/about" className={buttonStyles({ variant: "text", size: "md" })}>
                More about us <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            }
          />
          <div className="grid gap-6 lg:grid-cols-2">
            <article className="rounded-2xl border border-sand-200 bg-sand-50/60 p-6">
              <h3 className="font-display text-2xl text-forest-950">{c.missionTitle}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-600">{c.missionBody}</p>
            </article>
            <article className="rounded-2xl border border-sand-200 bg-sand-50/60 p-6">
              <h3 className="font-display text-2xl text-forest-950">{c.visionTitle}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-600">{c.visionBody}</p>
            </article>
          </div>
        </div>
      </section>

      {/* Three steps */}
      <section className="section">
        <div className="container-page space-y-10">
          <SectionHeading
            eyebrow={c.introEyebrow}
            title={c.introTitle}
            description={c.introBody}
            action={
              <Link href="/how-it-works" className={buttonStyles({ variant: "text", size: "md" })}>
                Full instructions <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            }
          />
          <ol className="grid gap-6 md:grid-cols-3">
            {preparationSteps.map((step) => (
              <li key={step.step} className="rounded-xl border border-sand-200 bg-white p-6">
                <span className="font-display text-4xl text-forest-200">0{step.step}</span>
                <h3 className="mt-4 font-display text-xl text-forest-950">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* USPs */}
      {c.usps?.length ? (
        <section className="section border-y border-sand-200 bg-white">
          <div className="container-page space-y-10">
            <SectionHeading eyebrow="Why choose us" title={c.uspsTitle} align="center" />
            <ul className="grid gap-6 md:grid-cols-3">
              {c.usps.map((item) => (
                <li key={item.title} className="rounded-xl border border-sand-200 bg-sand-50/50 p-6">
                  <span className="grid size-10 place-items-center rounded-full bg-forest-900 text-sand-50">
                    <Sparkles className="size-4.5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-xl text-forest-950">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-600">{item.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* Services */}
      {c.services?.length ? (
        <section className="section">
          <div className="container-page space-y-8">
            <SectionHeading
              eyebrow="Our services"
              title={c.servicesTitle}
              description={c.servicesBody}
              action={
                <Link href="/services" className={buttonStyles({ variant: "outline", size: "md" })}>
                  Explore services
                </Link>
              }
            />
            <ul className="grid gap-5 md:grid-cols-3">
              {c.services.map((service) => (
                <li key={service.title} className="rounded-xl border border-sand-200 bg-white p-6">
                  <h3 className="font-display text-xl text-forest-950">{service.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-600">{service.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* Featured products */}
      <section className="section border-y border-sand-200 bg-white">
        <div className="container-page space-y-8">
          <SectionHeading
            eyebrow="The range"
            title={c.featuredTitle}
            description={c.featuredBody}
            action={
              <Link href="/products" className={buttonStyles({ variant: "outline", size: "md" })}>
                View all products
              </Link>
            }
          />
          {featured.length ? (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((product) => (
                <li key={product.id}>
                  <ProductCard product={product} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl border border-dashed border-sand-300 bg-sand-50 px-5 py-8 text-center text-sm text-ink-500">
              Products are being added to the catalogue. Check back soon.
            </p>
          )}
        </div>
      </section>

      {/* Benefits */}
      {c.benefits?.length ? (
        <section className="section">
          <div className="container-page space-y-10">
            <SectionHeading eyebrow="Why refill" title={c.benefitsTitle} align="center" />
            <ul className="grid gap-6 md:grid-cols-3">
              {c.benefits.map((benefit) => (
                <li key={benefit.title} className="rounded-xl border border-sand-200 bg-white p-6">
                  <span className="grid size-10 place-items-center rounded-full bg-forest-900 text-sand-50">
                    <Leaf className="size-4.5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-xl text-forest-950">{benefit.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-600">{benefit.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* Testimonials */}
      <section className="section border-y border-sand-200 bg-white">
        <div className="container-page space-y-8">
          <SectionHeading
            eyebrow="Reviews"
            title={c.testimonialsTitle}
            description={c.testimonialsBody}
            action={
              <Link href="/testimonials" className={buttonStyles({ variant: "outline", size: "md" })}>
                All testimonials
              </Link>
            }
          />
          {homeTestimonials.length ? (
            <ul className="grid gap-5 md:grid-cols-3">
              {homeTestimonials.map((review) => (
                <li key={review.id} className="rounded-xl border border-sand-200 bg-sand-50/60 p-6">
                  <div className="flex items-center gap-1 text-clay-500" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: review.rating }).map((_, index) => (
                      <Star key={index} className="size-3.5 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-ink-700">“{review.content}”</p>
                  <p className="mt-4 text-sm font-medium text-forest-950">{review.customerName}</p>
                  <p className="text-xs text-ink-500">
                    {review.customerRole ?? review.relatedTo ?? ""}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="flex items-center gap-2 rounded-xl border border-dashed border-sand-300 bg-sand-50 px-5 py-8 text-center text-sm text-ink-500">
              <MessageSquareQuote className="size-4" aria-hidden="true" />
              No published reviews yet. Approved reviews appear here.
            </p>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section className="section">
        <div className="container-page grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <SectionHeading
            eyebrow="Questions"
            title={c.faqTitle}
            description={c.faqBody}
            action={
              <Link href="/faqs" className={buttonStyles({ variant: "outline", size: "md" })}>
                All FAQs
              </Link>
            }
          />
          {homeFaqs.length ? (
            <Accordion
              items={homeFaqs.map((faq) => ({
                id: faq.id,
                question: faq.question,
                answer: <p>{faq.answer}</p>,
              }))}
              defaultOpenId={homeFaqs[0]?.id}
            />
          ) : (
            <p className="rounded-xl border border-dashed border-sand-300 bg-sand-50 px-5 py-8 text-sm text-ink-500">
              No FAQs are published yet.
            </p>
          )}
        </div>
      </section>

      {/* Contact information */}
      <section className="section border-t border-sand-200 bg-white">
        <div className="container-page grid gap-8 lg:grid-cols-[1fr_1fr]">
          <div className="space-y-3">
            <p className="eyebrow">Contact</p>
            <h2 className="font-display text-3xl text-forest-950">{c.contactTitle}</h2>
            <p className="max-w-lg text-sm leading-relaxed text-ink-600">{c.contactBody}</p>
            <Link href="/contact" className={buttonStyles({ variant: "outline", className: "mt-2" })}>
              Contact us <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <ul className="space-y-3 text-sm text-ink-700">
            {c.contactEmail ? (
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0 text-forest-600" aria-hidden="true" />
                <a href={`mailto:${c.contactEmail}`} className="link-underline">{c.contactEmail}</a>
              </li>
            ) : null}
            {c.contactPhone ? (
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 size-4 shrink-0 text-forest-600" aria-hidden="true" />
                <a href={`tel:${c.contactPhone.replace(/\s+/g, "")}`} className="link-underline">{c.contactPhone}</a>
              </li>
            ) : null}
            {c.contactAddress ? (
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-forest-600" aria-hidden="true" />
                <span>{c.contactAddress}</span>
              </li>
            ) : null}
            {c.contactHours ? (
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 size-4 shrink-0 text-forest-600" aria-hidden="true" />
                <span>{c.contactHours}</span>
              </li>
            ) : null}
          </ul>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-forest-900 py-14 text-sand-50">
        <div className="container-page flex flex-col items-center gap-5 text-center">
          <Sparkles className="size-5 text-forest-200" aria-hidden="true" />
          <h2 className="max-w-2xl font-display text-3xl leading-tight text-sand-50 sm:text-4xl">
            {c.ctaTitle}
          </h2>
          <p className="max-w-lg text-sm leading-relaxed text-sand-200/85">{c.ctaBody}</p>
          <div className="flex flex-wrap justify-center gap-3">
            {c.ctaPrimaryHref ? (
              <Link href={c.ctaPrimaryHref} className={buttonStyles({ variant: "inverse", size: "lg" })}>
                {c.ctaPrimaryLabel}
              </Link>
            ) : null}
            {c.ctaSecondaryHref ? (
              <Link
                href={c.ctaSecondaryHref}
                className={buttonStyles({
                  variant: "outline",
                  size: "lg",
                  className: "border-sand-100/30 text-sand-50 hover:bg-white/10 hover:border-sand-100/60",
                })}
              >
                {c.ctaSecondaryLabel}
              </Link>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}
