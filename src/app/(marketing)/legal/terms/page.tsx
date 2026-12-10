import type { Metadata } from "next";
import { LegalPage } from "@/components/sections/legal-page";

export const metadata: Metadata = {
  title: "Terms of sale",
  description: "Draft terms of sale for layout review.",
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of sale"
      summary="The rules for buying, paying and receiving a product."
      sections={[
        {
          heading: "Who we are",
          body: (
            <p>
              These terms are between you and [Company legal name], trading as
              [trading name], registered in [country].
            </p>
          ),
        },
        {
          heading: "Orders",
          body: (
            <p>
              An order is an offer to buy. The contract forms when we confirm the
              order by email. We may decline an order if an item is unavailable or
              a price error is obvious.
            </p>
          ),
        },
        {
          heading: "Prices and payment",
          body: (
            <p>
              Prices are shown in [currency] and include [tax treatment]. Delivery
              is charged separately and is shown before payment. Payment is taken
              on the hosted payment page of our provider.
            </p>
          ),
        },
        {
          heading: "Delivery",
          body: (
            <p>
              Delivery times are estimates. Risk passes on delivery. Report a
              missing or damaged parcel within [number] days.
            </p>
          ),
        },
        {
          heading: "Subscriptions",
          body: (
            <p>
              A subscription renews at the chosen interval until you pause, skip or
              cancel. You can change or cancel from your account before the next
              charge. No minimum term applies.
            </p>
          ),
        },
        {
          heading: "Right to cancel",
          body: (
            <p>
              Consumer cancellation rights and any exclusions, such as opened
              refill packs, are set by [consumer law]. The approved wording is
              required before launch.
            </p>
          ),
        },
        {
          heading: "Product use",
          body: (
            <p>
              Use each product only as the approved label instructs. Do not mix
              products. Keep them out of reach of children and pets.
            </p>
          ),
        },
        {
          heading: "Liability",
          body: (
            <p>
              Liability is limited as allowed by [applicable law]. Nothing in these
              terms limits liability that cannot be limited by law.
            </p>
          ),
        },
        {
          heading: "Governing law",
          body: <p>These terms are governed by the law of [country].</p>,
        },
      ]}
    />
  );
}
