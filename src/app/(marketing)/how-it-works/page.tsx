import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, Droplets, Sparkles } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Accordion } from "@/components/ui/accordion";
import { SectionHeading } from "@/components/sections/section-heading";
import { PlaceholderNote } from "@/components/sections/placeholder-note";
import { preparationSteps } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "Fill the bottle, add a pod, wait, then clean. The preparation steps for the refillable bottle system.",
};

const details = [
  {
    id: "dilution",
    question: "How much water do I add?",
    answer:
      "Use the fill line marked on the bottle label. The exact volume is product-specific and is printed on the card in your kit and on the QR page for your batch.",
    icon: Droplets,
  },
  {
    id: "time",
    question: "How long does the pod take to dissolve?",
    answer:
      "The wait time is set per product and is printed on the label, the card and the QR page. Do not shorten it.",
    icon: Clock,
  },
  {
    id: "reuse",
    question: "What do I do between refills?",
    answer:
      "Rinse the bottle with clean water, let it dry, then start again with a fresh pod. Follow the care note on the label.",
    icon: Sparkles,
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <section className="border-b border-sand-200 bg-white">
        <div className="container-page py-10 sm:py-14">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "How it works" },
            ]}
            className="mb-6"
          />
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div className="space-y-5">
              <p className="eyebrow">The routine</p>
              <h1 className="font-display text-4xl leading-[1.05] text-forest-950 sm:text-5xl">
                Fill. Drop. Wait. Spray.
              </h1>
              <p className="max-w-xl text-[1.02rem] leading-relaxed text-ink-600">
                Each refill is a small pod and a bottle of water. The bottle stays
                with you. The steps below are the same for every product in the
                range; the numbers come from the approved label.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/starter-kits" className={buttonStyles({ size: "lg" })}>
                  Get a starter kit
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/ingredients-and-safety"
                  className={buttonStyles({ variant: "outline", size: "lg" })}
                >
                  Safety information
                </Link>
              </div>
            </div>
            <div className="relative aspect-4/3 overflow-hidden rounded-2xl border border-sand-200">
              <Image
                src="/images/pods.jpg"
                alt="Dissolvable pods in a paper tray"
                fill
                priority
                sizes="(min-width: 1024px) 40vw, 92vw"
                className="object-cover"
              />
            </div>
          </div>
          <div className="mt-8">
            <PlaceholderNote />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-page space-y-10">
          <SectionHeading
            eyebrow="Step by step"
            title="What happens at the sink"
            description="Three steps. Use the volumes and times printed for your product."
          />

          <ol className="grid gap-6 md:grid-cols-3">
            {preparationSteps.map((step, index) => (
              <li
                key={step.step}
                className="relative overflow-hidden rounded-2xl border border-sand-200 bg-white p-7 shadow-soft"
              >
                <span
                  aria-hidden="true"
                  className="absolute -right-2 -top-6 font-display text-8xl text-sand-100"
                >
                  {step.step}
                </span>
                <div className="relative space-y-3">
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-forest-600">
                    Step {index + 1}
                  </p>
                  <h2 className="font-display text-2xl text-forest-950">
                    {step.title}
                  </h2>
                  <p className="text-sm leading-relaxed text-ink-600">
                    {step.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <Alert tone="warning" title="Follow the label for your product">
            The preparation steps in this build are placeholders. The approved
            label, the printed card and the QR page for your batch always take
            priority. If the label is damaged, contact support before use.
          </Alert>
        </div>
      </section>

      <section className="section border-t border-sand-200 bg-white">
        <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading
            eyebrow="Details"
            title="The questions people ask first"
            description="Answers that do not depend on a specific product."
          />
          <Accordion
            items={details.map((item) => ({
              id: item.id,
              question: item.question,
              answer: <p>{item.answer}</p>,
            }))}
            defaultOpenId="dilution"
          />
        </div>
      </section>

      <section className="bg-forest-950 py-14 text-sand-50">
        <div className="container-page flex flex-col items-center gap-4 text-center">
          <h2 className="max-w-xl font-display text-3xl leading-tight text-sand-50">
            Ready for the first refill?
          </h2>
          <Link
            href="/starter-kits"
            className={buttonStyles({ variant: "inverse", size: "lg" })}
          >
            Browse starter kits
          </Link>
        </div>
      </section>
    </>
  );
}
