import type { Metadata } from "next";
import { LegalPage } from "@/components/sections/legal-page";

export const metadata: Metadata = {
  title: "Shipping and returns",
  description: "Draft shipping and returns policy for layout review.",
};

export default function ShippingReturnsPage() {
  return (
    <LegalPage
      title="Shipping and returns"
      summary="How orders are sent, what it costs, and how a return works."
      sections={[
        {
          heading: "Where we deliver",
          body: (
            <p>
              Delivery countries: [list]. Orders to other countries cannot be
              placed until the list is confirmed.
            </p>
          ),
        },
        {
          heading: "Cost and speed",
          body: (
            <p>
              Delivery cost and estimated times are set by the fulfilment partner
              and shown at checkout. They are not published in this build because
              the rates are not agreed.
            </p>
          ),
        },
        {
          heading: "Tracking",
          body: (
            <p>
              A tracking link is sent when the parcel leaves the warehouse. The
              order page in your account shows the same status.
            </p>
          ),
        },
        {
          heading: "Damaged or missing items",
          body: (
            <p>
              Report a damaged or missing item within [number] days with the order
              number and a photo. Do not use a product whose label is damaged or
              missing.
            </p>
          ),
        },
        {
          heading: "Returns",
          body: (
            <p>
              Unopened products can be returned within [number] days. Opened refill
              packs and used bottles cannot be resold, so the return rules for
              those items follow [consumer law] and will be stated here.
            </p>
          ),
        },
        {
          heading: "Refunds",
          body: (
            <p>
              Refunds go back to the original payment method. The payment provider
              sets the time for the money to appear, usually a few working days.
            </p>
          ),
        },
      ]}
    />
  );
}
