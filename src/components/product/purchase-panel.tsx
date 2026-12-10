"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { useToast } from "@/components/ui/toast";
import { QuantitySelector } from "@/components/product/quantity-selector";
import { formatPrice, cn } from "@/lib/utils";
import type { ProductDto } from "@/lib/products/dto";

/**
 * Variant selection, quantity and add-to-cart. The cart API re-prices every
 * line, so a price tampered with in the browser has no effect.
 */
export function PurchasePanel({ product }: { product: ProductDto }) {
  const router = useRouter();
  const { toast } = useToast();
  const active = product.variants.filter((variant) => variant.isActive);
  const [variantId, setVariantId] = useState(active[0]?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const [pending, setPending] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const variant = active.find((item) => item.id === variantId) ?? active[0];

  if (!variant) {
    return (
      <Alert tone="warning" title="Not available">
        This product has no active variant, so it cannot be ordered.
      </Alert>
    );
  }

  async function addToCart() {
    setPending(true);
    setError(null);
    setAdded(false);

    const response = await fetch("/api/v1/cart/items", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ variantId: variant!.id, quantity }),
    });
    const body = await response.json().catch(() => null);
    setPending(false);

    if (response.status === 401) {
      router.push(`/sign-in?next=/products/${product.slug}`);
      return;
    }
    if (!response.ok) {
      setError(body?.error?.message ?? "Could not add the item. Try again.");
      return;
    }

    setAdded(true);
    toast({
      tone: "success",
      title: "Added to your bag",
      description: `${quantity} × ${variant!.label}`,
    });
    router.refresh();
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="font-display text-2xl text-forest-950">
          {formatPrice(variant.priceMinor, variant.currency)}
        </p>
        <p className="mt-1 text-xs text-ink-400">
          {product.isDemo
            ? "Demo price. Not an approved selling price."
            : "Price includes tax where shown. Delivery is confirmed before payment."}
        </p>
      </div>

      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium text-ink-800">
          Choose an option
        </legend>
        <div className="grid gap-2">
          {active.map((item) => {
            const selected = item.id === variant.id;
            return (
              <label
                key={item.id}
                className={cn(
                  "flex cursor-pointer items-start justify-between gap-3 rounded-lg border p-3.5 transition-colors",
                  selected
                    ? "border-forest-800 bg-forest-50/70"
                    : "border-sand-300 bg-white hover:border-sand-400",
                )}
              >
                <span className="flex items-start gap-2.5">
                  <input
                    type="radio"
                    name={`variant-${product.id}`}
                    value={item.id}
                    checked={selected}
                    onChange={() => setVariantId(item.id)}
                    className="mt-1 size-4 accent-forest-700"
                  />
                  <span className="block text-sm font-medium text-ink-900">
                    {item.label}
                  </span>
                </span>
                <span className="flex items-center gap-1.5 text-sm font-semibold text-forest-950">
                  {selected ? (
                    <Check className="size-3.5 text-forest-700" aria-hidden="true" />
                  ) : null}
                  {formatPrice(item.priceMinor, item.currency)}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <QuantitySelector value={quantity} onChange={setQuantity} />

      <div className="space-y-2">
        <Button
          size="lg"
          className="w-full"
          loading={pending}
          loadingText="Adding"
          leftIcon={<ShoppingBag className="size-4" aria-hidden="true" />}
          onClick={() => void addToCart()}
        >
          Add to cart
        </Button>

        {added ? (
          <p className="text-center text-xs text-ink-500">
            <Link href="/cart" className="link-underline font-medium text-forest-800">
              View your bag
            </Link>{" "}
            or keep shopping.
          </p>
        ) : (
          <p className="text-center text-xs text-ink-500">
            You need an account to use the bag.
          </p>
        )}

        {error ? (
          <p role="alert" className="text-center text-xs font-medium text-danger-700">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
