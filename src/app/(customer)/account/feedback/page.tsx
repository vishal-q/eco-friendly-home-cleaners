import type { Metadata } from "next";
import Link from "next/link";
import { MessageSquareQuote, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { Rating } from "@/components/ui/rating";
import { buttonStyles } from "@/components/ui/button";

export const metadata: Metadata = { title: "Feedback" };

export default function FeedbackPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Customer area"
        title="Feedback"
        description="Reviews from verified purchases, shown after moderation."
      />

      <Alert tone="note" title="Feedback is not collected yet">
        Reviews need a paid order and a moderation queue. Neither exists in this
        build, so nothing on this page is saved or published.
      </Alert>

      <EmptyState
        icon={<MessageSquareQuote className="size-5" aria-hidden="true" />}
        title="No reviews yet"
        description="After a delivered order you can rate a product and leave a short note. Reviews appear on the product page once approved."
        action={
          <Link href="/products" className={buttonStyles({ variant: "outline" })}>
            View products
          </Link>
        }
      />

      <Card>
        <CardHeader
          title="Example rating row"
          description="Layout preview with no rating value."
        />
        <CardBody className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-sand-200 bg-sand-50/60 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-ink-900">
                Multi-Surface Refill Pods
              </p>
              <p className="text-xs text-ink-500">Sample row — no review</p>
            </div>
            <Rating />
          </div>
          <p className="flex items-start gap-2 text-xs leading-relaxed text-ink-500">
            <ShieldCheck className="mt-px size-3.5 shrink-0" aria-hidden="true" />
            Only a customer with a paid order for the product can submit a review.
            Reviews with unsupported safety or environmental claims are rejected
            in moderation.
          </p>
        </CardBody>
      </Card>
    </div>
  );
}
