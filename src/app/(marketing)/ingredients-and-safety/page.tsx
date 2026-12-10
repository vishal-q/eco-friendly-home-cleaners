import type { Metadata } from "next";
import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { AlertTriangle, Eye, FileText, ShieldCheck } from "lucide-react";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { buttonStyles } from "@/components/ui/button";
import { PlaceholderNote } from "@/components/sections/placeholder-note";

export const metadata: Metadata = {
  title: "Ingredients and safety",
  description:
    "What this build does and does not publish about formulation, safety and batch traceability.",
};

export default function IngredientsAndSafetyPage() {
  return (
    <div className="container-page py-10 sm:py-12">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Ingredients and safety" },
        ]}
        className="mb-5"
      />

      <div className="max-w-3xl space-y-3">
        <p className="eyebrow">Trust</p>
        <h1 className="font-display text-4xl leading-tight text-forest-950">
          Ingredients and safety
        </h1>
        <p className="text-[1rem] leading-relaxed text-ink-600">
          Safety information must be accurate and approved. This page explains
          what will be published, what is deliberately absent, and where the
          authoritative instructions live.
        </p>
      </div>

      <div className="mt-8">
        <PlaceholderNote />
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-sand-200 bg-white p-6 sm:p-7">
            <h2 className="flex items-center gap-2 font-display text-2xl text-forest-950">
              <FileText className="size-5 text-forest-700" aria-hidden="true" />
              What will be published
            </h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink-600">
              <li>
                <strong className="text-ink-800">Full ingredient disclosure</strong>{" "}
                for each product, once the formulation and the label are approved.
              </li>
              <li>
                <strong className="text-ink-800">Hazard and first-aid text</strong>{" "}
                taken from the approved label, not rewritten for marketing.
              </li>
              <li>
                <strong className="text-ink-800">Batch traceability</strong>: the
                printed batch code links to the preparation steps and the
                production date for that batch.
              </li>
              <li>
                <strong className="text-ink-800">Date of last review</strong> on
                every safety page, so you can see how current it is.
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-sand-200 bg-white p-6 sm:p-7">
            <h2 className="flex items-center gap-2 font-display text-2xl text-forest-950">
              <Eye className="size-5 text-forest-700" aria-hidden="true" />
              What is absent, and why
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-600">
              This build contains no ingredient list, no hazard classification and
              no certification statement. Those are regulated statements. They
              appear only after the formulation, packaging and label are approved
              by the responsible people in the business.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ink-600">
              No eco-label, organic mark, dermatological approval or regulatory
              registration is claimed anywhere in this project.
            </p>
          </section>

          <section className="rounded-2xl border border-sand-200 bg-white p-6 sm:p-7">
            <h2 className="flex items-center gap-2 font-display text-2xl text-forest-950">
              <ShieldCheck className="size-5 text-forest-700" aria-hidden="true" />
              Where the instructions live
            </h2>
            <ol className="mt-4 space-y-3 text-sm leading-relaxed text-ink-600">
              <li>
                <strong className="text-ink-800">1. The printed label</strong> on
                the bottle or refill pack is the primary source.
              </li>
              <li>
                <strong className="text-ink-800">2. The preparation card</strong>{" "}
                in the kit repeats the steps.
              </li>
              <li>
                <strong className="text-ink-800">3. The QR page</strong> for the
                batch shows the same approved steps for that production run.
              </li>
            </ol>
            <p className="mt-3 text-sm leading-relaxed text-ink-600">
              If the label is missing or unreadable, do not use the product.
              Contact support with the batch code.
            </p>
          </section>
        </div>

        <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Alert tone="warning" title="Report a safety concern">
            Tell us the product, the batch code and what happened. Safety reports
            are flagged and go to the quality team, not the general queue.
          </Alert>
          <div className="rounded-xl border border-sand-200 bg-sand-50/70 p-5">
            <p className="flex items-start gap-2 text-sm leading-relaxed text-ink-700">
              <AlertTriangle
                className="mt-0.5 size-4 shrink-0 text-clay-600"
                aria-hidden="true"
              />
              Keep all cleaning products out of reach of children and pets. Do not
              mix products. Use only with the dilution stated on the label.
            </p>
            <Link
              href="/contact"
              className={buttonStyles({
                variant: "outline",
                size: "sm",
                className: "mt-4",
              })}
            >
              Contact support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
