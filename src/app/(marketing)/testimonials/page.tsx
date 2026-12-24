import type { Metadata } from "next";
import { MessageSquareQuote, Star } from "lucide-react";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { EmptyState } from "@/components/ui/feedback";
import { getApprovedTestimonials } from "@/lib/cms/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Testimonials and reviews",
  description: "Approved customer reviews of Renvyora products and services.",
};

export default async function TestimonialsPage() {
  const reviews = await getApprovedTestimonials();

  return (
    <div className="container-page py-10 sm:py-12">
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: "Testimonials" }]}
        className="mb-5"
      />
      <div className="mb-8 max-w-2xl space-y-2">
        <p className="eyebrow">Reviews</p>
        <h1 className="font-display text-4xl leading-tight text-forest-950">
          Testimonials and reviews
        </h1>
        <p className="text-[0.98rem] leading-relaxed text-ink-600">
          Approved reviews from Renvyora customers. Every review is checked before
          it is published.
        </p>
      </div>

      {reviews.length ? (
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => (
            <li key={review.id} className="flex flex-col gap-3 rounded-2xl border border-sand-200 bg-white p-6 shadow-soft">
              <div className="flex items-center gap-1 text-clay-500" aria-label={`${review.rating} out of 5 stars`}>
                {Array.from({ length: review.rating }).map((_, index) => (
                  <Star key={index} className="size-4 fill-current" aria-hidden="true" />
                ))}
              </div>
              <p className="text-sm leading-relaxed text-ink-700">“{review.content}”</p>
              <div className="mt-auto flex items-center gap-3 pt-2">
                {review.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={review.avatarUrl}
                    alt={review.customerName}
                    className="size-10 rounded-full border border-sand-200 object-cover"
                  />
                ) : (
                  <span className="grid size-10 place-items-center rounded-full bg-forest-100 text-sm font-semibold text-forest-800">
                    {review.customerName.slice(0, 1).toUpperCase()}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-forest-950">{review.customerName}</p>
                  <p className="truncate text-xs text-ink-500">
                    {[review.customerRole, review.relatedTo].filter(Boolean).join(" · ") || "Customer"}
                  </p>
                </div>
                <time className="ml-auto shrink-0 text-[0.7rem] text-ink-400" dateTime={new Date(review.reviewDate).toISOString()}>
                  {new Date(review.reviewDate).toLocaleDateString("en-GB")}
                </time>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={<MessageSquareQuote className="size-5" aria-hidden="true" />}
          title="No published reviews yet"
          description="Reviews appear here after a Super Admin approves and publishes them."
        />
      )}
    </div>
  );
}
