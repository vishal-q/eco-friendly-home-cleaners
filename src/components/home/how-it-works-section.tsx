import { preparationSteps } from "@/lib/catalog";
import { SectionHeading } from "@/components/sections/section-heading";
import { buttonStyles } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { HomeContent } from "@/lib/cms/defaults";

const stepGradients = [
  "from-forest-50 to-sand-50",
  "from-sand-50 to-clay-100",
  "from-forest-100/60 to-forest-50",
];

const stepAccents = [
  "bg-forest-900 text-sand-50",
  "bg-clay-600 text-white",
  "bg-forest-700 text-sand-50",
];

export function HowItWorksSection({ c }: { c: HomeContent }) {
  return (
    <section className="section texture-linen relative overflow-hidden">
      {/* Decorative large number behind section */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none font-display text-[22rem] font-light leading-none text-sand-200/40"
        aria-hidden="true"
      >
        3
      </div>

      <div className="container-page relative space-y-14">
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
          {preparationSteps.map((step, index) => (
            <li
              key={step.step}
              className={`hover-lift relative overflow-hidden rounded-3xl bg-gradient-to-br border border-sand-200 p-8 ${stepGradients[index]}`}
            >
              {/* Connector arrow — only on desktop between cards */}
              {index < preparationSteps.length - 1 ? (
                <div
                  className="absolute -right-4 top-1/2 z-10 hidden -translate-y-1/2 md:block"
                  aria-hidden="true"
                >
                  <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                    <path
                      d="M4 16h20M18 10l6 6-6 6"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-sand-400"
                    />
                  </svg>
                </div>
              ) : null}

              {/* Ghost step number */}
              <span
                className="pointer-events-none absolute -right-3 -top-6 select-none font-display text-[8rem] font-light leading-none text-sand-200/60"
                aria-hidden="true"
              >
                {step.step}
              </span>

              <div className="relative space-y-4">
                {/* Step badge */}
                <span
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold shadow-soft ${stepAccents[index]}`}
                >
                  {index + 1}
                </span>

                <div className="space-y-2">
                  <h3 className="font-display text-[1.5rem] leading-tight text-forest-950">
                    {step.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-ink-500">{step.body}</p>
                </div>

                {/* Visual detail strip */}
                <div className="pt-2">
                  <div className="h-0.5 w-12 rounded-full bg-gradient-to-r from-forest-400 to-transparent" />
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
