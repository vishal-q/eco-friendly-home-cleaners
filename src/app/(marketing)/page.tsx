import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { Accordion } from "@/components/ui/accordion";
import { SectionHeading } from "@/components/sections/section-heading";
import { listProducts } from "@/lib/services/product.service";
import {
  getApprovedTestimonials,
  getHomePage,
  getPublishedFaqs,
} from "@/lib/cms/data";
import { canPreviewCms } from "@/lib/cms/preview";
import { PreviewBanner } from "@/components/cms/preview-banner";
import { HeroSection } from "@/components/home/hero-section";
import { StatsMarquee } from "@/components/home/stats-marquee";
import { HowItWorksSection } from "@/components/home/how-it-works-section";
import { ProductsShowcase } from "@/components/home/products-showcase";
import { BrandStorySection } from "@/components/home/brand-story-section";
import { BenefitsSection } from "@/components/home/benefits-section";
import { TestimonialsSection } from "@/components/home/testimonials-section";
import { FinalCtaSection } from "@/components/home/final-cta-section";
import { ArrowRight, Sparkles } from "lucide-react";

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
    testimonials.some((t) => t.isFeatured)
      ? testimonials.filter((t) => t.isFeatured)
      : testimonials
  ).slice(0, 3);
  const homeFaqs = faqs.slice(0, 5);

  return (
    <>
      <PreviewBanner status={page.status} />

      {/* 1 ── HERO */}
      <HeroSection c={c} />

      {/* 2 ── MARQUEE TRUST BAR */}
      <StatsMarquee />

      {/* 3 ── HOW IT WORKS */}
      <HowItWorksSection c={c} />

      {/* 4 ── PRODUCTS SHOWCASE */}
      <ProductsShowcase c={c} products={featured} />

      {/* 5 ── BRAND STORY / ABOUT */}
      <BrandStorySection c={c} />

      {/* 6 ── BENEFITS (dark section) */}
      <BenefitsSection c={c} />

      {/* 7 ── USPs — clean grid */}
      {c.usps?.length ? (
        <section className="section bg-white">
          <div className="container-page space-y-12">
            <SectionHeading eyebrow="Why choose us" title={c.uspsTitle} align="center" />
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {c.usps.map((item, i) => (
                <li
                  key={item.title}
                  className="hover-lift group rounded-3xl border border-sand-200 bg-gradient-to-b from-sand-50 to-white p-7"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-forest-900 text-sand-50 shadow-soft group-hover:bg-forest-700 transition-colors">
                    <Sparkles className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-display text-[1.3rem] text-forest-950">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-500">{item.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* 8 ── TESTIMONIALS */}
      <TestimonialsSection c={c} testimonials={homeTestimonials} />

      {/* 9 ── FAQ */}
      {homeFaqs.length ? (
        <section className="section">
          <div className="container-page grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <SectionHeading
                eyebrow="Questions"
                title={c.faqTitle}
                description={c.faqBody}
              />
              <Link
                href="/faqs"
                className={buttonStyles({ variant: "outline", className: "mt-6" })}
              >
                All FAQs <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <Accordion
              items={homeFaqs.map((faq) => ({
                id: faq.id,
                question: faq.question,
                answer: <p>{faq.answer}</p>,
              }))}
              defaultOpenId={homeFaqs[0]?.id}
            />
          </div>
        </section>
      ) : null}

      {/* 10 ── CONTACT STRIP */}
      <section className="border-y border-sand-200 bg-white py-14">
        <div className="container-page grid gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            <p className="eyebrow">Contact</p>
            <h2 className="font-display text-3xl text-forest-950">{c.contactTitle}</h2>
            <p className="max-w-lg text-sm leading-relaxed text-ink-500">{c.contactBody}</p>
            <Link href="/contact" className={buttonStyles({ variant: "outline" })}>
              Contact us <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <ul className="space-y-3 text-sm text-ink-700">
            {c.contactEmail ? (
              <li className="flex items-center gap-3">
                <Mail className="size-4 shrink-0 text-forest-500" aria-hidden="true" />
                <a href={`mailto:${c.contactEmail}`} className="link-underline">{c.contactEmail}</a>
              </li>
            ) : null}
            {c.contactPhone ? (
              <li className="flex items-center gap-3">
                <Phone className="size-4 shrink-0 text-forest-500" aria-hidden="true" />
                <a href={`tel:${c.contactPhone.replace(/\s+/g, "")}`} className="link-underline">{c.contactPhone}</a>
              </li>
            ) : null}
            {c.contactAddress ? (
              <li className="flex items-center gap-3">
                <MapPin className="size-4 shrink-0 text-forest-500" aria-hidden="true" />
                <span>{c.contactAddress}</span>
              </li>
            ) : null}
            {c.contactHours ? (
              <li className="flex items-center gap-3">
                <Clock className="size-4 shrink-0 text-forest-500" aria-hidden="true" />
                <span>{c.contactHours}</span>
              </li>
            ) : null}
          </ul>
        </div>
      </section>

      {/* 11 ── FINAL CTA */}
      <FinalCtaSection c={c} />
    </>
  );
}
