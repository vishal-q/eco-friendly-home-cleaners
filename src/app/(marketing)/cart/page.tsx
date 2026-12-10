import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { CartView } from "@/components/cart/cart-view";
import { requirePageUser } from "@/lib/auth/page-guards";

export const metadata: Metadata = { title: "Your bag" };

export default async function CartPage() {
  await requirePageUser("/cart");

  return (
    <div className="container-page py-10 sm:py-12">
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: "Your bag" }]}
        className="mb-5"
      />
      <div className="mb-6 space-y-2">
        <h1 className="font-display text-4xl leading-tight text-forest-950">
          Your bag
        </h1>
        <p className="text-sm text-ink-600">
          Prices are checked again on the server before any order is created.
        </p>
      </div>
      <CartView />
    </div>
  );
}
