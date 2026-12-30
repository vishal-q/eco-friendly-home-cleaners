"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  IMG_BOTTLE_HERO,
  IMG_PODS_HERO,
  IMG_LIFESTYLE_KITCHEN,
} from "@/lib/products/images";
import type { HomeContent } from "@/lib/cms/defaults";

export function HeroSection({ c }: { c: HomeContent }) {
  return (
    <section className="hero-mesh relative overflow-hidden">
      {/* Decorative orbital rings */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="orbital absolute -right-40 -top-40 h-[640px] w-[640px] text-forest-200/25 spin-slow" />
        <div className="orbital absolute -right-20 -top-20 h-[440px] w-[440px] text-forest-300/20" />
        <div className="dot-grid absolute right-0 top-0 h-80 w-80 opacity-30" />
      </div>

      <div className="container-page relative grid min-h-[94vh] items-center gap-10 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">

        {/* ── Text column ───────────────────────────────── */}
        <div className="space-y-8 lg:py-12">

          <div className="anim-fade-up">
            <Badge tone="sand" className="gap-2.5 px-4 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.16em]">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-forest-500 shadow-[0_0_6px_rgba(45,110,71,.8)]" aria-hidden="true" />
              {c.badge}
            </Badge>
          </div>

          <h1 className="anim-fade-up delay-100 font-display text-[3.1rem] font-light leading-[1.0] tracking-[-0.04em] text-forest-950 sm:text-[4rem] lg:text-[4.75rem]">
            {c.heroTitle}
          </h1>

          <p className="anim-fade-up delay-200 max-w-[44ch] text-[1.05rem] leading-[1.8] text-ink-500">
            {c.heroSubtitle}
          </p>

          <div className="anim-fade-up delay-300 flex flex-wrap gap-3">
            <Link
              href={c.primaryCtaHref}
              className={`${buttonStyles({ size: "lg" })} btn-primary-shimmer group`}
            >
              {c.primaryCtaLabel}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            <Link href={c.secondaryCtaHref} className={buttonStyles({ variant: "outline", size: "lg" })}>
              {c.secondaryCtaLabel}
            </Link>
          </div>

          {c.highlights?.length ? (
            <ul className="anim-fade-up delay-400 flex flex-wrap gap-x-8 gap-y-3 pt-2">
              {c.highlights.map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-sm text-ink-500">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-forest-900">
                    <Check className="size-2.5 text-sand-50" aria-hidden="true" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          ) : null}

          {/* Trust stat row */}
          <div className="anim-fade-up delay-500 flex flex-wrap gap-6 border-t border-sand-200 pt-7">
            {[
              { n: "1", unit: "bottle", label: "keeps forever" },
              { n: "3", unit: "steps", label: "every refill" },
              { n: "0", unit: "plastic", label: "shipping bottles" },
            ].map((s) => (
              <div key={s.label}>
                <p className="font-display text-[1.9rem] font-light leading-none tracking-[-0.04em] text-forest-950">
                  {s.n}
                  <span className="ml-1 text-sm font-normal text-forest-600">{s.unit}</span>
                </p>
                <p className="mt-0.5 text-xs text-ink-400">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Image column ──────────────────────────────── */}
        <div className="anim-scale-up delay-200 perspective-container relative">
          {/* Main floating bottle */}
          <div className="relative mx-auto w-[260px] sm:w-[300px] lg:w-[320px] float-anim">
            {/* Glow halo */}
            <div
              className="absolute -inset-10 -z-10 rounded-full blur-3xl"
              style={{ background: "radial-gradient(circle, rgba(170,208,184,.5) 0%, transparent 65%)" }}
              aria-hidden="true"
            />
            {/* Bottle image */}
            <div className="relative overflow-hidden rounded-[2.5rem] border border-sand-200/70 shadow-[var(--shadow-pop)] ring-1 ring-white/50">
              <Image
                src={c.heroImageUrl || IMG_BOTTLE_HERO}
                alt={c.heroImageAlt || "Renvyora refillable glass spray bottle"}
                width={320}
                height={400}
                priority
                className="h-auto w-full object-cover"
              />
              {/* Shimmer */}
              <div className="pointer-events-none absolute inset-0 shimmer" aria-hidden="true" />
            </div>
            {/* Drop shadow */}
            <div
              className="float-shadow mx-auto mt-5 h-3 w-28 rounded-full bg-forest-900/15 blur-xl"
              aria-hidden="true"
            />
          </div>

          {/* Floating pod card — glass morphism */}
          {c.heroCardText ? (
            <div className="glass-card anim-fade-in delay-500 absolute -left-6 bottom-16 max-w-[13rem] rounded-2xl p-4 shadow-[var(--shadow-lift)] lg:-left-10">
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-forest-600">
                {c.heroCardLabel}
              </p>
              <p className="mt-1.5 text-[0.82rem] leading-snug text-ink-700">
                {c.heroCardText}
              </p>
            </div>
          ) : null}

          {/* Floating pods badge */}
          <div className="glass-card anim-fade-in delay-600 absolute -right-4 top-6 rounded-2xl p-3 shadow-[var(--shadow-soft)] lg:-right-6">
            <div className="flex items-center gap-2.5">
              <div className="relative h-9 w-9 overflow-hidden rounded-xl">
                <Image
                  src={IMG_PODS_HERO}
                  alt="Cleaning pods"
                  fill
                  sizes="36px"
                  className="object-cover"
                />
              </div>
              <div>
                <p className="text-[0.68rem] font-semibold text-forest-900">Pod refills</p>
                <p className="text-[0.65rem] text-ink-400">Drop · Wait · Clean</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom fade */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-sand-50 to-transparent"
        aria-hidden="true"
      />
    </section>
  );
}
