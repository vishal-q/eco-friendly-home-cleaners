import Image from "next/image";
import { SectionHeading } from "@/components/sections/section-heading";
import { Leaf, QrCode, Package, Repeat2, ShieldCheck, Sparkles } from "lucide-react";
import { IMG_ECO_PACKAGING, IMG_BOTANICALS, IMG_PODS_PACK_12 } from "@/lib/products/images";
import type { HomeContent } from "@/lib/cms/defaults";

const icons = [Leaf, Repeat2, QrCode, Package, ShieldCheck, Sparkles];

export function BenefitsSection({ c }: { c: HomeContent }) {
  if (!c.benefits?.length) return null;

  return (
    <section className="cta-dark relative overflow-hidden py-24 text-sand-100">
      {/* Background radial glow */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(ellipse 55% 65% at 15% 25%, rgba(45,110,71,.4) 0%, transparent 60%), radial-gradient(ellipse 45% 55% at 85% 75%, rgba(13,42,26,.8) 0%, transparent 60%)",
        }}
      />

      {/* Orbital decorations */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="orbital absolute right-0 top-0 h-72 w-72 text-sand-50/5 spin-slow" />
        <div className="orbital absolute -left-20 bottom-0 h-64 w-64 text-forest-400/8" />
      </div>

      {/* Product image strip — decorative */}
      <div className="mb-16 overflow-hidden opacity-20">
        <div className="flex gap-4 px-8">
          {[IMG_ECO_PACKAGING, IMG_PODS_PACK_12, IMG_BOTANICALS, IMG_ECO_PACKAGING, IMG_PODS_PACK_12].map((img, i) => (
            <div key={i} className="h-24 w-32 flex-shrink-0 overflow-hidden rounded-2xl">
              <Image src={img} alt="" width={128} height={96} className="h-full w-full object-cover" />
            </div>
          ))}
        </div>
      </div>

      <div className="container-page relative space-y-14">
        <SectionHeading
          eyebrow="Why refill"
          title={c.benefitsTitle}
          align="center"
        />

        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {c.benefits.map((benefit, index) => {
            const Icon = icons[index % icons.length];
            return (
              <li
                key={benefit.title}
                className="glass-dark hover-lift group rounded-3xl p-7"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-forest-700 to-forest-500 shadow-soft">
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
    </section>
  );
}
