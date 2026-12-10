import type { ReactNode } from "react";
import { Alert } from "@/components/ui/alert";
import { Breadcrumb } from "@/components/ui/breadcrumb";

export type LegalSection = { heading: string; body: ReactNode };

export function LegalPage({
  title,
  summary,
  updated = "Not yet approved",
  sections,
}: {
  title: string;
  summary: string;
  updated?: string;
  sections: LegalSection[];
}) {
  return (
    <div className="container-page py-10 sm:py-12">
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: "Legal" }, { label: title }]}
        className="mb-5"
      />

      <div className="grid gap-10 lg:grid-cols-[0.6fr_1.4fr] lg:gap-14">
        <div className="space-y-3 lg:sticky lg:top-24 lg:self-start">
          <p className="eyebrow">Legal</p>
          <h1 className="font-display text-3xl leading-tight text-forest-950 sm:text-4xl">
            {title}
          </h1>
          <p className="text-sm leading-relaxed text-ink-600">{summary}</p>
          <p className="text-xs text-ink-400">Last updated: {updated}</p>
        </div>

        <div className="space-y-7">
          <Alert tone="warning" title="Draft for layout review">
            This page is a structural draft. It is not legal advice and it is not
            a binding policy. The business and its legal adviser must supply the
            approved text before launch. Square-bracket placeholders mark missing
            details.
          </Alert>

          <nav aria-label="On this page" className="rounded-xl border border-sand-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">
              On this page
            </p>
            <ol className="mt-2 space-y-1 text-sm">
              {sections.map((section, index) => (
                <li key={section.heading}>
                  <a
                    href={`#section-${index + 1}`}
                    className="text-forest-800 underline decoration-forest-200 decoration-1 underline-offset-4 hover:decoration-forest-700"
                  >
                    {section.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          {sections.map((section, index) => (
            <section key={section.heading} className="space-y-2">
              <h2
                id={`section-${index + 1}`}
                className="font-display text-xl text-forest-950"
              >
                {section.heading}
              </h2>
              <div className="space-y-2 text-sm leading-relaxed text-ink-600">
                {section.body}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
