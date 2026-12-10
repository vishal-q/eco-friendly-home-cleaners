import type { Metadata } from "next";
import { FlaskConical, Leaf, Package, Ruler } from "lucide-react";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Alert } from "@/components/ui/alert";
import { PlaceholderNote } from "@/components/sections/placeholder-note";

export const metadata: Metadata = {
  title: "Sustainability evidence",
  description:
    "How this project will publish environmental claims: measured, sourced and dated.",
};

const principles = [
  {
    icon: Ruler,
    title: "Measure before stating",
    body: "Packaging weight, refill count and material type are measured per product. Numbers appear only when the measurement method is written down.",
  },
  {
    icon: Package,
    title: "Show the method",
    body: "Each figure gets a short note that says how it was calculated and what it does not include.",
  },
  {
    icon: FlaskConical,
    title: "Keep claims narrow",
    body: "A claim covers what was tested. Nothing is implied beyond the data the business can support.",
  },
];

export default function SustainabilityPage() {
  return (
    <div className="container-page py-10 sm:py-12">
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: "Sustainability" }]}
        className="mb-5"
      />

      <div className="max-w-3xl space-y-3">
        <p className="eyebrow">Evidence</p>
        <h1 className="font-display text-4xl leading-tight text-forest-950">
          Sustainability, with evidence
        </h1>
        <p className="text-[1rem] leading-relaxed text-ink-600">
          Refillable bottles and concentrated pods reduce the volume shipped per
          clean only if the system is used many times. This page explains how the
          project will publish that evidence, and why it is not here yet.
        </p>
      </div>

      <div className="mt-8">
        <PlaceholderNote />
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            {principles.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-sand-200 bg-white p-5"
                >
                  <Icon className="size-4.5 text-forest-600" aria-hidden="true" />
                  <h2 className="mt-3 font-display text-lg leading-snug text-forest-950">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-600">
                    {item.body}
                  </p>
                </div>
              );
            })}
          </div>

          <section className="rounded-2xl border border-sand-200 bg-white p-6 sm:p-7">
            <h2 className="flex items-center gap-2 font-display text-2xl text-forest-950">
              <Leaf className="size-5 text-forest-700" aria-hidden="true" />
              What will be measured
            </h2>
            <dl className="mt-4 divide-y divide-sand-100 text-sm">
              {[
                ["Packaging weight per refill", "Measured by the operations team"],
                ["Bottle reuse count", "Number of refills before replacement"],
                ["Material type and recycling route", "From the packaging supplier"],
                ["Delivery packaging", "Box, filler and tape by material"],
              ].map(([term, detail]) => (
                <div key={term} className="flex flex-wrap justify-between gap-2 py-2.5">
                  <dt className="font-medium text-ink-800">{term}</dt>
                  <dd className="text-ink-500">{detail}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-sm leading-relaxed text-ink-600">
              These values are not published yet. They arrive with the approved
              product data, and each row will carry a date and a method note.
            </p>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Alert tone="warning" title="No certification is claimed">
            This project does not claim an eco-label, a carbon-neutral status, a
            plastic-free status or any regulatory approval. No such claim may be
            added without written evidence and approval.
          </Alert>
          <div className="rounded-xl border border-dashed border-sand-300 p-5 text-sm leading-relaxed text-ink-600">
            <h2 className="font-display text-lg text-forest-950">
              Why the page is short
            </h2>
            <p className="mt-2">
              A marketing claim written before the data exists is a risk to trust
              and a legal risk. The page will grow as measured data is approved.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
