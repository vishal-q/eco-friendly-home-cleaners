import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import type { HomeContent } from "@/lib/cms/defaults";

export function FinalCtaSection({ c }: { c: HomeContent }) {
  return (
    <section className="cta-dark relative overflow-hidden py-24 text-sand-50">
      {/* Orbital decorations */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="orbital absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 opacity-10 text-forest-400 spin-slow" />
        <div className="orbital absolute left-1/2 top-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 opacity-15 text-forest-300" />
        <div className="orbital absolute left-1/2 top-1/2 h-[220px] w-[220px] -translate-x-1/2 -translate-y-1/2 opacity-20 text-forest-200" />
        {/* Glow */}
        <div
          className="absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(74,143,98,.2) 0%, transparent 70%)" }}
        />
      </div>

      <div className="container-page relative">
        <div className="mx-auto max-w-2xl text-center">
          {/* Eyebrow */}
          <p className="eyebrow text-forest-300">Get started today</p>

          {/* Headline */}
          <h2 className="mt-4 font-display text-[2.5rem] font-light leading-tight tracking-[-0.035em] text-sand-50 sm:text-[3.25rem]">
            {c.ctaTitle}
          </h2>

          {/* Sub */}
          <p className="mx-auto mt-5 max-w-md text-[1rem] leading-relaxed text-sand-300/80">
            {c.ctaBody}
          </p>

          {/* CTAs */}
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            {c.ctaPrimaryHref ? (
              <Link
                href={c.ctaPrimaryHref}
                className={buttonStyles({ variant: "inverse", size: "lg" }) + " btn-primary-shimmer group shadow-[var(--shadow-pop)]"}
              >
                {c.ctaPrimaryLabel}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            ) : null}
            {c.ctaSecondaryHref ? (
              <Link
                href={c.ctaSecondaryHref}
                className={buttonStyles({
                  variant: "outline",
                  size: "lg",
                  className: "border-sand-100/20 text-sand-50 hover:bg-white/10 hover:border-sand-100/40",
                })}
              >
                {c.ctaSecondaryLabel}
              </Link>
            ) : null}
          </div>

          {/* Trust micro-row */}
          <div className="mt-10 flex flex-wrap justify-center gap-6">
            {["Glass bottle included", "Pod refills available", "Free account"].map((item) => (
              <span key={item} className="flex items-center gap-1.5 text-xs text-sand-400/80">
                <span className="h-1 w-1 rounded-full bg-forest-500" aria-hidden="true" />
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
