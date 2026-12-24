import type { ReactNode } from "react";
import Link from "next/link";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { parseLegalBody } from "@/lib/cms/data";

export function LegalScreen({ children }: { children: ReactNode }) {
  return (
    <div className="container-page max-w-3xl py-10 sm:py-12">
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: "Legal" }, { label: "Document" }]}
        className="mb-5"
      />
      {children}
      <div className="mt-10 border-t border-sand-200 pt-6 text-sm text-ink-600">
        Questions about this document? <Link href="/contact" className="link-underline font-medium text-forest-800">Contact us</Link>.
      </div>
    </div>
  );
}

export function LegalBody({
  title,
  summary,
  body,
  lastUpdated,
}: {
  title: string;
  summary: string;
  body: string;
  lastUpdated: Date | null;
}) {
  const sections = parseLegalBody(body);
  return (
    <article className="space-y-8">
      <header className="space-y-2">
        <p className="eyebrow">Legal</p>
        <h1 className="font-display text-4xl leading-tight text-forest-950">{title}</h1>
        {summary ? <p className="text-[0.98rem] leading-relaxed text-ink-600">{summary}</p> : null}
        <p className="text-xs text-ink-500">
          {lastUpdated
            ? `Last updated: ${lastUpdated.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}`
            : "Last updated: date not set"}
        </p>
      </header>

      <div className="space-y-7">
        {sections.map((section, index) => (
          <section key={`${section.heading}-${index}`} className="space-y-2.5">
            {section.heading ? (
              <h2 className="font-display text-2xl text-forest-950">{section.heading}</h2>
            ) : null}
            <div className="space-y-2 text-sm leading-relaxed text-ink-700">
              {section.paragraphs.map((line, lineIndex) =>
                line.startsWith("- ") ? (
                  <p key={lineIndex} className="pl-4">
                    • {line.slice(2)}
                  </p>
                ) : (
                  <p key={lineIndex}>{line}</p>
                ),
              )}
            </div>
          </section>
        ))}
      </div>
    </article>
  );
}
