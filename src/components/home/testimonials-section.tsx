import { Star, Quote } from "lucide-react";
import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { SectionHeading } from "@/components/sections/section-heading";
import type { HomeContent } from "@/lib/cms/defaults";

type Testimonial = {
  id: string;
  content: string;
  customerName: string;
  customerRole: string | null;
  relatedTo: string | null;
  rating: number;
  avatarUrl: string | null;
};

export function TestimonialsSection({
  c,
  testimonials,
}: {
  c: HomeContent;
  testimonials: Testimonial[];
}) {
  return (
    <section className="section border-y border-sand-200 bg-gradient-to-b from-sand-100/50 to-white">
      <div className="container-page space-y-12">
        <SectionHeading
          eyebrow="Reviews"
          title={c.testimonialsTitle}
          description={c.testimonialsBody}
          action={
            <Link href="/testimonials" className={buttonStyles({ variant: "outline", size: "md" })}>
              All testimonials
            </Link>
          }
        />

        {testimonials.length ? (
          <ul className="grid gap-5 md:grid-cols-3">
            {testimonials.map((review, index) => (
              <li
                key={review.id}
                className={`hover-lift flex flex-col rounded-3xl border border-sand-200 bg-white p-7 shadow-[var(--shadow-soft)] ${index === 1 ? "md:mt-6" : ""}`}
              >
                {/* Large decorative quote mark */}
                <Quote
                  className="mb-4 size-8 text-forest-200"
                  aria-hidden="true"
                />

                {/* Stars */}
                <div
                  className="mb-4 flex items-center gap-0.5"
                  aria-label={`${review.rating} out of 5 stars`}
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`size-3.5 ${i < review.rating ? "fill-clay-500 text-clay-500" : "fill-sand-200 text-sand-200"}`}
                      aria-hidden="true"
                    />
                  ))}
                </div>

                <p className="flex-1 font-display text-[1.08rem] font-light leading-relaxed text-ink-700">
                  &ldquo;{review.content}&rdquo;
                </p>

                {/* Author row */}
                <div className="mt-6 flex items-center gap-3 border-t border-sand-100 pt-5">
                  {review.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={review.avatarUrl}
                      alt={review.customerName}
                      className="size-10 rounded-full object-cover ring-2 ring-sand-200"
                    />
                  ) : (
                    <span className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-forest-700 to-forest-500 text-sm font-semibold text-sand-50 shadow-soft">
                      {review.customerName.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <div>
                    <p className="text-sm font-semibold text-forest-950">
                      {review.customerName}
                    </p>
                    <p className="text-xs text-ink-400">
                      {review.customerRole ?? review.relatedTo ?? "Renvyora customer"}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-3xl border border-dashed border-sand-300 bg-sand-50 px-8 py-14 text-center">
            <Quote className="mx-auto mb-3 size-8 text-sand-300" aria-hidden="true" />
            <p className="text-sm text-ink-400">
              No published reviews yet. Approved reviews appear here.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
