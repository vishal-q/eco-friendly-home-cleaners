"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { HomeContent } from "@/lib/cms/defaults";

export function HeroSection({ c }: { c: HomeContent }) {
  return (
    <section className="hero-mesh relative min-h-[92vh] overflow-hidden">
      {/* Decorative orbital rings — pure CSS 3D feel */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="orbital absolute -right-40 -top-40 h-[560px] w-[560px] opacity-20 text-forest-300 spin-slow" />
        <div className="orbital absolute -right-24 -top-24 h-[380px] w-[380px] opacity-15 text-forest-200" />
        <div className="orbital absolute -left-32 bottom-10 h-[320px] w-[320px] opacity-10 text-sand-400" />
        {/* Dot grid accent */}
        <div className="dot-grid absolute right-0 top-0 h-72 w-96 opacity-40" />
      </div>

      <div className="container-page relative grid min-h-[92vh] items-center gap-12 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">

        {/* ── Left: Text content ───────────────────────────── */}
        <div className="space-y-8 lg:py-10">
          <div className="anim-fade-up">
            <Badge tone="sand" className="gap-2 px-4 py-1.5 text-[0.68rem] font-semibold tracking-widest">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-forest-600" aria-hidden="true" />
              {c.badge}
            </Badge>
          </div>

          <h1 className="anim-fade-up delay-100 whitespace-pre-line font-display text-[3rem] font-light leading-[1.0] tracking-[-0.04em] text-forest-950 sm:text-[3.75rem] lg:text-[4.5rem]">
            {c.heroTitle}
          </h1>

          <p className="anim-fade-up delay-200 max-w-[42ch] text-[1.03rem] leading-[1.75] text-ink-500">
            {c.heroSubtitle}
          </p>

          <div className="anim-fade-up delay-300 flex flex-wrap gap-3">
            <Link
              href={c.primaryCtaHref}
              className={buttonStyles({ size: "lg" }) + " btn-primary-shimmer group"}
            >
              {c.primaryCtaLabel}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            <Link href={c.secondaryCtaHref} className={buttonStyles({ variant: "outline", size: "lg" })}>
              {c.secondaryCtaLabel}
            </Link>
          </div>

          {c.highlights?.length ? (
            <ul className="anim-fade-up delay-400 flex flex-wrap gap-x-8 gap-y-2.5 pt-2">
              {c.highlights.map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-sm text-ink-500">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-forest-900 shadow-soft">
                    <Check className="size-2.5 text-sand-50" aria-hidden="true" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          ) : null}

          {/* Trust bar */}
          <div className="anim-fade-up delay-500 flex flex-wrap items-center gap-6 border-t border-sand-200 pt-6">
            {[
              { label: "Refillable", sub: "Glass bottle" },
              { label: "Zero plastic", sub: "Shipping pods" },
              { label: "QR steps", sub: "Every batch" },
            ].map((item) => (
              <div key={item.label} className="text-center">
                <p className="font-display text-lg font-light text-forest-950">{item.label}</p>
                <p className="text-xs text-ink-400">{item.sub}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Right: 3D floating bottle visual ─────────────── */}
        <div className="anim-scale-up delay-200 perspective-container relative flex flex-col items-center">
          {/* Main bottle image — 3D floating */}
          <div className="relative">
            <div className="card-3d relative mx-auto w-[260px] sm:w-[300px] lg:w-[340px] float-anim">
              {/* Gradient glow behind bottle */}
              <div
                className="absolute -inset-8 -z-10 rounded-full opacity-40 blur-3xl"
                style={{ background: "radial-gradient(circle, #aad0b8 0%, transparent 70%)" }}
                aria-hidden="true"
              />
              <div className="relative overflow-hidden rounded-3xl border border-sand-200/60 shadow-[var(--shadow-pop)] ring-1 ring-white/50">
                <Image
                  src={c.heroImageUrl || "/images/hero-bottle.jpg"}
                  alt={c.heroImageAlt || "Renvyora refillable glass spray bottle"}
                  width={340}
                  height={420}
                  priority
                  className="h-auto w-full object-cover"
                />
                {/* Shimmer overlay */}
                <div className="pointer-events-none absolute inset-0 shimmer" aria-hidden="true" />
              </div>
            </div>

            {/* Floating drop shadow on ground */}
            <div
              className="float-shadow mx-auto mt-4 h-3 w-28 rounded-full bg-forest-900/15 blur-xl"
              aria-hidden="true"
            />
          </div>

          {/* Floating info card — glass morphism */}
          {c.heroCardText ? (
            <div className="glass-card anim-fade-in delay-500 absolute -left-4 bottom-10 max-w-[13rem] rounded-2xl p-4 shadow-[var(--shadow-lift)] lg:-left-8">
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-forest-600">
                {c.heroCardLabel}
              </p>
              <p className="mt-1.5 text-[0.82rem] leading-snug text-ink-700">
                {c.heroCardText}
              </p>
            </div>
          ) : null}

          {/* Floating pod badge */}
          <div className="glass-card anim-fade-in delay-600 absolute -right-2 top-8 rounded-xl px-3 py-2 shadow-[var(--shadow-soft)] lg:-right-4">
            <p className="text-[0.65rem] font-semibold text-forest-700">Pod refill</p>
            <p className="text-[0.72rem] text-ink-500">Drop · Wait · Clean</p>
          </div>
        </div>
      </div>

      {/* Bottom fade to next section */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-sand-50 to-transparent"
        aria-hidden="true"
      />
    </section>
  );
}
