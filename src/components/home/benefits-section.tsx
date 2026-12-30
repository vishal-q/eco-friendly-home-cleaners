import { SectionHeading } from "@/components/sections/section-heading";
import { Leaf, QrCode, Package, Repeat2, ShieldCheck, Star } from "lucide-react";
import type { HomeContent } from "@/lib/cms/defaults";

const icons = [Leaf, Repeat2, QrCode, Package, ShieldCheck, Star];
const gradients = [
  "from-forest-900 to-forest-700",
  "from-forest-700 to-forest-500",
  "from-clay-700 to-clay-500",
  "from-forest-800 to-forest-600",
  "from-forest-600 to-forest-400",
  "from-clay-600 to-clay-400",
];

export function BenefitsSection({ c }: { c: HomeContent }) {
  if (!c.benefits?.length) return null;

  return (
    <section className="section bg-forest-950 text-sand-100">
      {/* Atmospheric background */}
      <div className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            background:
              "radial-gradient(ellipse 60% 60% at 20% 30%, rgba(42,110,67,.35) 0%, transparent 60%), radial-gradient(ellipse 50% 50% at 80% 70%, rgba(13,42,26,.8) 0%, transparent 60%)",
          }}
        />

        {/* Decorative circles */}
        <div className="pointer-events-none absolute right-0 top-0 h-72 w-72 rounded-full border border-sand-50/5" aria-hidden="true" />
        <div className="pointer-events-none absolute right-10 top-10 h-48 w-48 rounded-full border border-sand-50/8" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-20 bottom-0 h-64 w-64 rounded-full border border-sand-50/4" aria-hidden="true" />

        <div className="container-page relative space-y-14">
          <SectionHeading
            eyebrow="Why refill"
            title={c.benefitsTitle}
            align="center"
          />

          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {c.benefits.map((benefit, index) => {
              const Icon = icons[index % icons.length];
              const grad = gradients[index % gradients.length];
              return (
                <li
                  key={benefit.title}
                  className="glass-dark hover-lift group rounded-3xl p-7"
                >
                  <span
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${grad} shadow-[var(--shadow-soft)]`}
                  >
                    <Icon className="size-5 text-white" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-display text-[1.3rem] font-light text-sand-50">
                    {benefit.title}
                  </h3>
                  <p className="mt-2 text-[0.9rem] leading-relaxed text-sand-300/80">
                    {benefit.body}
                  </p>
                  <div className="mt-5 h-0.5 w-8 rounded-full bg-gradient-to-r from-forest-400 to-transparent opacity-60" />
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
