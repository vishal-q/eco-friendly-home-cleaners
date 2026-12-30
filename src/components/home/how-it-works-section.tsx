import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { SectionHeading } from "@/components/sections/section-heading";
import { preparationSteps } from "@/lib/catalog";
import {
  IMG_BOTTLE_CLEAR,
  IMG_PODS_HERO,
  IMG_LIFESTYLE_KITCHEN,
} from "@/lib/products/images";
import type { HomeContent } from "@/lib/cms/defaults";

const stepImages = [IMG_BOTTLE_CLEAR, IMG_PODS_HERO, IMG_LIFESTYLE_KITCHEN];
const stepColors = ["from-forest-50 to-sand-50", "from-sand-50 to-clay-100/30", "from-forest-100/50 to-forest-50"];
const stepAccents = ["bg-forest-900 text-sand-50", "bg-clay-600 text-white", "bg-forest-700 text-sand-50"];

export function HowItWorksSection({ c }: { c: HomeContent }) {
  return (
    <section className="section texture-linen relative overflow-hidden">
      {/* Ghost number */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none font-display text-[20rem] font-light leading-none text-sand-200/30"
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
              className={`hover-lift relative overflow-hidden rounded-3xl border border-sand-200 bg-gradient-to-br p-0 ${stepColors[index]}`}
            >
              {/* Product image header */}
              <div className="relative h-48 overflow-hidden">
                <Image
                  src={stepImages[index]}
                  alt={step.title}
                  fill
                  sizes="(min-width: 768px) 33vw, 90vw"
                  className="object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/30" />
                {/* Step number */}
                <span
                  className={`absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold shadow-soft ${stepAccents[index]}`}
                >
                  {index + 1}
                </span>
              </div>

              {/* Text content */}
              <div className="relative space-y-3 p-7">
                {/* Ghost large digit */}
                <span
                  className="pointer-events-none absolute -right-2 -top-6 select-none font-display text-[7rem] font-light leading-none text-sand-200/50"
                  aria-hidden="true"
                >
                  {step.step}
                </span>
                <h3 className="font-display text-[1.4rem] leading-tight text-forest-950">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-ink-500">{step.body}</p>
                <div className="h-0.5 w-10 rounded-full bg-gradient-to-r from-forest-400 to-transparent" />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
