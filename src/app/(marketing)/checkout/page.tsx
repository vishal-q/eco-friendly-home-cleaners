import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { CheckoutView } from "@/components/checkout/checkout-view";
import { requirePageUser } from "@/lib/auth/page-guards";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  await requirePageUser("/checkout");

  return (
    <div className="container-page py-10 sm:py-12">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Your bag", href: "/cart" },
          { label: "Checkout" },
        ]}
        className="mb-5"
      />
      <div className="mb-6 space-y-2">
        <h1 className="font-display text-4xl leading-tight text-forest-950">
          Checkout
        </h1>
        <p className="text-sm text-ink-600">
          Review the order and save it. Payment comes in the next phase.
        </p>
      </div>
      <CheckoutView />
    </div>
  );
}
