import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Droplets,
  Leaf,
  Package,
  QrCode,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { Accordion } from "@/components/ui/accordion";
import { ProductCard } from "@/components/product/product-card";
import { SectionHeading } from "@/components/sections/section-heading";
import { PlaceholderNote } from "@/components/sections/placeholder-note";
import { preparationSteps } from "@/lib/catalog";
import { listProducts } from "@/lib/services/product.service";

export const metadata: Metadata = {
  title: "Refillable home cleaning, made simple",
};

const benefits = [
  {
    icon: Droplets,
    title: "One bottle, many refills",
    body: "The glass bottle stays on the shelf. Refills arrive as small pods, not as another bottle of ready-mixed liquid.",
  },
  {
    icon: QrCode,
    title: "Steps at the point of use",
    body: "Every label can carry a QR code that opens the preparation steps for that exact batch.",
  },
  {
    icon: Package,
    title: "Less to store and post",
    body: "Pods take less shelf space than bottles. Packaging choices are being reviewed with the operations team.",
  },
];

const faqs = [
  {
    id: "faq-1",
    question: "How do I prepare a bottle?",
    answer: (
      <p>
        Fill the glass bottle with water to the marked line, add one pod, and wait
        for the time shown on the label and on the QR page. Full steps are on the
        card that comes with your kit.
      </p>
    ),
  },
  {
    id: "faq-2",
    question: "Can I reuse the same bottle?",
    answer: (
      <p>
        Yes. The bottle is designed to be refilled. Rinse it between refills and
        follow the care note on the label.
      </p>
    ),
  },
  {
    id: "faq-3",
    question: "Where is the ingredient list?",
    answer: (
      <p>
        The ingredient list is not published in this build. It will appear only
        after the formulation and the label are approved. See{" "}
        <Link href="/ingredients-and-safety" className="link-underline">
          ingredients and safety
        </Link>
        .
      </p>
    ),
  },
  {
    id: "faq-4",
    question: "What if a product does not work for me?",
    answer: (
      <p>
        Open a support ticket and tell us what happened. Safety-related reports
        are flagged and reviewed separately by the quality team.
      </p>
    ),
  },
];

export const revalidate = 60;

export default async function HomePage() {
  const { items: featured } = await listProducts({ page: 1, perPage: 3 });

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_20%_10%,#eff5ec_0%,transparent_55%),radial-gradient(circle_at_85%_0%,#f5efe3_0%,transparent_45%)]" />
        <div className="container-page grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-20">
          <div className="space-y-7">
            <Badge tone="sand" className="px-3 py-1">
              <Leaf className="size-3" aria-hidden="true" />
              Refillable by design
            </Badge>

            <h1 className="font-display text-[2.6rem] leading-[1.03] tracking-tight text-forest-950 sm:text-6xl">
              Clean the home.
              <br />
              Keep the bottle.
            </h1>

            <p className="max-w-lg text-[1.05rem] leading-relaxed text-ink-600">
              A refillable glass spray bottle and a small dissolvable pod. Fill
              with water, drop the pod in, wait, then clean. The steps are also
              printed on a card with a QR code for your phone.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link href="/starter-kits" className={buttonStyles({ size: "lg" })}>
                Shop starter kits
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/how-it-works"
                className={buttonStyles({ variant: "outline", size: "lg" })}
              >
                See how it works
              </Link>
            </div>

            <ul className="flex flex-wrap gap-x-6 gap-y-2 pt-1 text-sm text-ink-600">
              {["Glass bottle", "Pod refills", "QR preparation steps"].map(
                (item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <Check
                      className="size-3.5 text-forest-600"
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ),
              )}
            </ul>
          </div>

          <div className="relative">
            <div className="relative aspect-4/5 overflow-hidden rounded-2xl border border-sand-200 bg-sand-100 shadow-lift sm:aspect-4/3 lg:aspect-4/5">
              <Image
                src="/images/hero-bottle.jpg"
                alt="A refillable glass spray bottle beside a sprig of eucalyptus"
                fill
                priority
                sizes="(min-width: 1024px) 46vw, 92vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-4 left-4 right-4 rounded-xl border border-sand-200 bg-white/95 p-4 shadow-soft backdrop-blur-sm sm:left-6 sm:right-auto sm:max-w-xs">
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-ink-400">
                The routine
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-700">
                Water to the line. One pod. Wait. Spray.
              </p>
            </div>
          </div>
        </div>

        <div className="container-page pb-6">
          <PlaceholderNote />
        </div>
      </section>

      {/* Three steps */}
      <section className="section border-y border-sand-200 bg-white">
        <div className="container-page space-y-10">
          <SectionHeading
            eyebrow="How it works"
            title="Three steps, every refill"
            description="The same routine for each bottle in the range. Always follow the time and dilution shown on the label for your product."
            action={
              <Link
                href="/how-it-works"
                className={buttonStyles({ variant: "text", size: "md" })}
              >
                Full instructions <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            }
          />

          <ol className="grid gap-6 md:grid-cols-3">
            {preparationSteps.map((step) => (
              <li
                key={step.step}
                className="relative rounded-xl border border-sand-200 bg-sand-50/60 p-6 transition-colors hover:border-sand-300"
              >
                <span className="font-display text-4xl text-forest-200">
                  0{step.step}
                </span>
                <h3 className="mt-4 font-display text-xl text-forest-950">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Featured products */}
      <section className="section">
        <div className="container-page space-y-8">
          <SectionHeading
            eyebrow="The range"
            title="Start with a kit. Refill forever."
            description="Placeholder listings for layout review. Names, sizes and prices are pending approval."
            action={
              <Link
                href="/products"
                className={buttonStyles({ variant: "outline", size: "md" })}
              >
                View all products
              </Link>
            }
          />
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Starter kit split */}
      <section className="section bg-forest-950 text-sand-100">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative order-first aspect-4/3 overflow-hidden rounded-2xl border border-white/10 lg:order-none">
            <Image
              src="/images/starter-kit.jpg"
              alt="Starter kit flat lay with a glass bottle, pods and a cloth"
              fill
              sizes="(min-width: 1024px) 46vw, 92vw"
              className="object-cover"
            />
          </div>
          <div className="space-y-5">
            <p className="eyebrow text-forest-200">The starter kit</p>
            <h2 className="font-display text-3xl leading-tight text-sand-50 sm:text-[2.4rem]">
              Everything you need for the first refill
            </h2>
            <p className="max-w-lg text-[0.98rem] leading-relaxed text-sand-200/85">
              One glass bottle with a marked fill line, a set of pods for the
              first refills, and a printed card with the preparation steps and a
              QR code. Contents are a placeholder for layout.
            </p>
            <ul className="space-y-2 text-sm text-sand-200/90">
              {[
                "Refillable glass bottle with trigger",
                "Dissolvable pods for the first refills",
                "Printed card with QR preparation steps",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check
                    className="mt-0.5 size-4 shrink-0 text-forest-300"
                    aria-hidden="true"
                  />
                  {item}
                </li>
              ))}
            </ul>
            <Link
              href="/starter-kits"
              className={buttonStyles({ variant: "inverse", size: "lg" })}
            >
              Explore starter kits
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Refill benefits */}
      <section className="section border-b border-sand-200 bg-white">
        <div className="container-page space-y-10">
          <SectionHeading
            eyebrow="Why refill"
            title="A smaller refill, a bottle you keep"
            align="center"
          />
          <ul className="grid gap-6 md:grid-cols-3">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <li
                  key={benefit.title}
                  className="rounded-xl border border-sand-200 bg-sand-50/50 p-6"
                >
                  <span className="grid size-10 place-items-center rounded-full bg-forest-900 text-sand-50">
                    <Icon className="size-4.5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-xl text-forest-950">
                    {benefit.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-600">
                    {benefit.body}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Sustainability + safety */}
      <section className="section">
        <div className="container-page grid gap-6 lg:grid-cols-2">
          <article className="flex flex-col gap-4 rounded-2xl border border-sand-200 bg-white p-7 shadow-soft">
            <span className="grid size-10 place-items-center rounded-full bg-forest-50 text-forest-700">
              <Leaf className="size-5" aria-hidden="true" />
            </span>
            <h2 className="font-display text-2xl text-forest-950">
              Sustainability, with evidence
            </h2>
            <p className="text-sm leading-relaxed text-ink-600">
              We will publish packaging weight, refill counts and material data
              only when the figures are measured and checked. No certification or
              environmental claim is stated in this build.
            </p>
            <Link
              href="/sustainability"
              className={buttonStyles({ variant: "text", className: "mt-auto self-start" })}
            >
              Read the evidence policy
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </article>

          <article className="flex flex-col gap-4 rounded-2xl border border-sand-200 bg-white p-7 shadow-soft">
            <span className="grid size-10 place-items-center rounded-full bg-forest-50 text-forest-700">
              <ShieldCheck className="size-5" aria-hidden="true" />
            </span>
            <h2 className="font-display text-2xl text-forest-950">
              Safety comes from the label
            </h2>
            <p className="text-sm leading-relaxed text-ink-600">
              Preparation steps and hazard information are controlled per product
              and per batch. The QR page always shows the steps for the batch in
              your hand. If the label and the page disagree, follow the label and
              tell support.
            </p>
            <Link
              href="/ingredients-and-safety"
              className={buttonStyles({ variant: "text", className: "mt-auto self-start" })}
            >
              Ingredients and safety
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </article>
        </div>

        <div className="container-page mt-6">
          <Alert tone="note" title="What this build does not include">
            No live checkout, no customer records and no published formulation.
            Those arrive with the e-commerce, account and content phases, after
            approval.
          </Alert>
        </div>
      </section>

      {/* FAQ */}
      <section className="section border-t border-sand-200 bg-white">
        <div className="container-page grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <SectionHeading
            eyebrow="Questions"
            title="Common questions"
            description="Short answers. If something is missing, support can help."
            action={
              <Link
                href="/support"
                className={buttonStyles({ variant: "outline", size: "md" })}
              >
                Contact support
              </Link>
            }
          />
          <Accordion items={faqs} defaultOpenId="faq-1" />
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-forest-900 py-14 text-sand-50">
        <div className="container-page flex flex-col items-center gap-5 text-center">
          <Sparkles className="size-5 text-forest-200" aria-hidden="true" />
          <h2 className="max-w-2xl font-display text-3xl leading-tight text-sand-50 sm:text-4xl">
            Start with one bottle. Refill the rest.
          </h2>
          <p className="max-w-lg text-sm leading-relaxed text-sand-200/85">
            Pick a kit for the room you clean most. Add refills when the pods run
            low.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/products" className={buttonStyles({ variant: "inverse", size: "lg" })}>
              Shop all products
            </Link>
            <Link
              href="/how-it-works"
              className={buttonStyles({
                variant: "outline",
                size: "lg",
                className: "border-sand-100/30 text-sand-50 hover:bg-white/10 hover:border-sand-100/60",
              })}
            >
              How it works
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
