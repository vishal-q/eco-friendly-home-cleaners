import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Accordion } from "@/components/ui/accordion";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { getPublishedFaqs } from "@/lib/cms/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "FAQs",
  description: "Answers about bottles, pods, preparation, refills, orders and support.",
};

export default async function FaqsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.slice(0, 80) : "";
  const faqs = await getPublishedFaqs({ q: q || undefined });

  const grouped = new Map<string, typeof faqs>();
  for (const faq of faqs) {
    const key = faq.category || "General";
    const list = grouped.get(key) ?? [];
    list.push(faq);
    grouped.set(key, list);
  }

  return (
    <div className="container-page py-10 sm:py-12">
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: "FAQs" }]}
        className="mb-5"
      />

      <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-14">
        <div className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <p className="eyebrow">Help</p>
          <h1 className="font-display text-4xl leading-tight text-forest-950">
            Frequently asked questions
          </h1>
          <p className="text-[0.98rem] leading-relaxed text-ink-600">
            Search the answers below. If something is missing, contact support.
          </p>
          <form action="/faqs" role="search" className="flex gap-2">
            <label htmlFor="faq-search" className="sr-only">Search FAQs</label>
            <input
              id="faq-search"
              name="q"
              type="search"
              defaultValue={q}
              placeholder="Search questions"
              className="h-11 min-w-0 flex-1 rounded-lg border border-sand-300 bg-white px-3.5 text-sm text-ink-900 placeholder:text-ink-400 focus:border-forest-600"
            />
            <button type="submit" className={buttonStyles({ size: "md" })}>
              <Search className="size-4" aria-hidden="true" />
            </button>
          </form>
          <Link href="/contact" className={buttonStyles({ variant: "outline" })}>
            Contact us
          </Link>
        </div>

        <div className="space-y-10">
          {grouped.size ? (
            Array.from(grouped.entries()).map(([category, items]) => (
              <section key={category}>
                <h2 className="mb-2 font-display text-xl text-forest-950">{category}</h2>
                <Accordion
                  items={items.map((item) => ({
                    id: item.id,
                    question: item.question,
                    answer: <p>{item.answer}</p>,
                  }))}
                />
              </section>
            ))
          ) : (
            <EmptyState
              title={q ? "No questions match your search" : "No FAQs published yet"}
              description={
                q
                  ? "Try a different word or clear the search."
                  : "Published FAQs from the CMS appear here."
              }
              action={
                q ? (
                  <Link href="/faqs" className={buttonStyles({ variant: "outline" })}>
                    Clear search
                  </Link>
                ) : undefined
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}
