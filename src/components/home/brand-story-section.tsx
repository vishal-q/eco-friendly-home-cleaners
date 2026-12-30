import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Leaf } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import {
  IMG_LIFESTYLE_KITCHEN,
  IMG_LIFESTYLE_BATHROOM,
  IMG_ECO_PACKAGING,
  IMG_BOTANICALS,
} from "@/lib/products/images";
import type { HomeContent } from "@/lib/cms/defaults";

const pillars = [
  {
    icon: "✦",
    title: "Glass, not plastic",
    body: "Every bottle is borosilicate glass. It sits on the shelf, not in the bin.",
  },
  {
    icon: "◈",
    title: "Pods, not bottles",
    body: "A small concentrated pod replaces a full bottle of ready-mixed liquid.",
  },
  {
    icon: "⌘",
    title: "Steps on every label",
    body: "Preparation instructions live on the label and on the QR page for each batch.",
  },
];

export function BrandStorySection({ c }: { c: HomeContent }) {
  return (
    <section className="section overflow-hidden">
      <div className="container-page">

        {/* ── Main editorial row ─────────────────────────── */}
        <div className="grid items-center gap-14 lg:grid-cols-2">

          {/* Image collage — 3D tilt */}
          <div className="perspective-container order-2 lg:order-1">
            <div className="card-3d relative mx-auto max-w-md">
              {/* Primary large image */}
              <div className="overflow-hidden rounded-3xl border border-sand-200 shadow-[var(--shadow-pop)]">
                <Image
                  src={IMG_LIFESTYLE_KITCHEN}
                  alt="Renvyora glass bottle in kitchen — natural lighting"
                  width={600}
                  height={680}
                  className="h-auto w-full object-cover"
                />
              </div>
              {/* Stacked second image */}
              <div className="absolute -bottom-6 -right-6 w-40 overflow-hidden rounded-2xl border border-sand-200 shadow-[var(--shadow-lift)] ring-2 ring-white lg:-right-8 lg:w-48">
                <Image
                  src={IMG_ECO_PACKAGING}
                  alt="Sustainable eco packaging"
                  width={192}
                  height={192}
                  className="h-auto w-full object-cover"
                />
              </div>
              {/* Dark overlay badge */}
              <div className="glass-dark absolute inset-x-4 bottom-6 rounded-2xl p-4">
                <p className="eyebrow text-forest-300">Our philosophy</p>
                <p className="mt-2 font-display text-xl font-light text-sand-50">
                  Keep the bottle.<br />Replace only the pod.
                </p>
              </div>
            </div>
          </div>

          {/* Text */}
          <div className="order-1 space-y-7 lg:order-2">
            <div>
              <p className="eyebrow flex items-center gap-2">
                <Leaf className="size-3.5 text-forest-500" aria-hidden="true" />
                Brand story
              </p>
              <h2 className="mt-3 font-display text-[2.6rem] font-light leading-tight tracking-[-0.035em] text-forest-950">
                {c.aboutTitle}
              </h2>
              <p className="mt-4 text-[1rem] leading-[1.8] text-ink-500">{c.aboutBody}</p>
            </div>

            <ul className="space-y-3">
              {pillars.map((p) => (
                <li
                  key={p.title}
                  className="hover-lift flex gap-4 rounded-2xl border border-sand-200 bg-white p-5"
                >
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest-900 text-sm text-sand-100">
                    {p.icon}
                  </span>
                  <div>
                    <h3 className="font-semibold text-forest-950">{p.title}</h3>
                    <p className="mt-0.5 text-sm leading-relaxed text-ink-500">{p.body}</p>
                  </div>
                </li>
              ))}
            </ul>

            <Link href="/about" className={buttonStyles({ variant: "outline" })}>
              Read the full story <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* ── Mission / Vision cards ─────────────────────── */}
        <div className="mt-16 grid gap-5 sm:grid-cols-2">
          {[
            { label: "Mission", title: c.missionTitle, body: c.missionBody, img: IMG_LIFESTYLE_BATHROOM, bg: "from-forest-50 to-sand-50" },
            { label: "Vision",  title: c.visionTitle,  body: c.visionBody,  img: IMG_BOTANICALS,         bg: "from-sand-50 to-clay-100/40" },
          ].map((card) => (
            <article
              key={card.label}
              className={`hover-lift relative overflow-hidden rounded-3xl border border-sand-200 bg-gradient-to-br ${card.bg} p-8`}
            >
              <div className="absolute right-0 top-0 h-32 w-32 overflow-hidden rounded-bl-3xl opacity-30">
                <Image src={card.img} alt="" fill sizes="128px" className="object-cover" />
              </div>
              <p className="eyebrow">{card.label}</p>
              <div className="highlight-bar mt-3">
                <h3 className="font-display text-2xl text-forest-950">{card.title}</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ink-500">{card.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
