import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Leaf } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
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
        {/* Main 2-col editorial layout */}
        <div className="grid items-center gap-14 lg:grid-cols-[1fr_1fr]">
          {/* Image side — 3D tilt card */}
          <div className="perspective-container order-2 lg:order-1">
            <div className="card-3d relative mx-auto max-w-md overflow-hidden rounded-3xl border border-sand-200 shadow-[var(--shadow-pop)]">
              <Image
                src="/images/starter-kit.jpg"
                alt="Renvyora starter kit — glass bottle with pods"
                width={600}
                height={700}
                className="h-auto w-full object-cover"
              />
              {/* Dark overlay with text */}
              <div className="glass-dark absolute inset-x-0 bottom-0 p-6">
                <p className="eyebrow text-sand-400">Our philosophy</p>
                <p className="mt-2 font-display text-2xl font-light text-sand-50">
                  Keep the bottle.
                  <br />
                  Replace only the pod.
                </p>
              </div>
            </div>
          </div>

          {/* Text side */}
          <div className="order-1 space-y-8 lg:order-2">
            <div>
              <p className="eyebrow flex items-center gap-2">
                <Leaf className="size-3.5 text-forest-500" aria-hidden="true" />
                Brand story
              </p>
              <h2 className="mt-3 font-display text-[2.6rem] leading-tight tracking-[-0.03em] text-forest-950">
                {c.aboutTitle}
              </h2>
              <p className="mt-4 text-[1rem] leading-relaxed text-ink-500">
                {c.aboutBody}
              </p>
            </div>

            {/* Pillars */}
            <ul className="space-y-4">
              {pillars.map((pillar) => (
                <li
                  key={pillar.title}
                  className="flex gap-4 rounded-2xl border border-sand-200 bg-white p-5 shadow-[var(--shadow-xs)] transition-shadow hover:shadow-[var(--shadow-soft)]"
                >
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest-900 text-sm font-medium text-sand-100">
                    {pillar.icon}
                  </span>
                  <div>
                    <h3 className="font-semibold text-forest-950">{pillar.title}</h3>
                    <p className="mt-0.5 text-sm leading-relaxed text-ink-500">{pillar.body}</p>
                  </div>
                </li>
              ))}
            </ul>

            <Link href="/about" className={buttonStyles({ variant: "outline" })}>
              Read the full story <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Mission + Vision cards below */}
        <div className="mt-14 grid gap-5 sm:grid-cols-2">
          {[
            { label: "Mission", title: c.missionTitle, body: c.missionBody, bg: "from-forest-50 to-sand-50" },
            { label: "Vision",  title: c.visionTitle,  body: c.visionBody,  bg: "from-sand-50 to-clay-100/40" },
          ].map((card) => (
            <article
              key={card.label}
              className={`hover-lift rounded-3xl border border-sand-200 bg-gradient-to-br ${card.bg} p-8`}
            >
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
