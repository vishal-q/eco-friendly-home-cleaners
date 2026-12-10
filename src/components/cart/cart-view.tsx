"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import { Button, buttonStyles } from "@/components/ui/button";
import { QuantitySelector } from "@/components/product/quantity-selector";
import { Alert } from "@/components/ui/alert";
import { EmptyState } from "@/components/ui/feedback";
import { Skeleton } from "@/components/ui/feedback";
import { formatPrice } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";

type CartLine = {
  itemId: string;
  variantId: string;
  slug: string;
  name: string;
  variantLabel: string;
  image: string | null;
  unitPriceMinor: number;
  quantity: number;
  lineTotalMinor: number;
};

type Cart = {
  items: CartLine[];
  itemCount: number;
  subtotalMinor: number;
  shippingMinor: number;
  discountMinor: number;
  totalMinor: number;
  currency: string;
  shippingConfigured: boolean;
  unavailable: { itemId: string; name: string; reason: string }[];
};

const empty: Cart = {
  items: [],
  itemCount: 0,
  subtotalMinor: 0,
  shippingMinor: 0,
  discountMinor: 0,
  totalMinor: 0,
  currency: "GBP",
  shippingConfigured: false,
  unavailable: [],
};

export function CartView() {
  const { toast } = useToast();
  const [cart, setCart] = useState<Cart>(empty);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const response = await fetch("/api/v1/cart", { cache: "no-store" });
      if (!response.ok) throw new Error("load failed");
      const body = await response.json();
      setCart(body.data as Cart);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function changeQty(variantId: string, quantity: number) {
    setBusy(variantId);
    const response = await fetch(`/api/v1/cart/items/${variantId}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ quantity }),
    });
    const body = await response.json().catch(() => null);
    setBusy(null);
    if (!response.ok) {
      toast({ tone: "error", title: "Could not update the quantity", description: body?.error?.message });
      return;
    }
    setCart(body.data as Cart);
  }

  async function remove(variantId: string) {
    setBusy(variantId);
    const response = await fetch(`/api/v1/cart/items/${variantId}`, { method: "DELETE" });
    const body = await response.json().catch(() => null);
    setBusy(null);
    if (!response.ok) {
      toast({ tone: "error", title: "Could not remove the item" });
      return;
    }
    setCart(body.data as Cart);
    toast({ tone: "success", title: "Item removed" });
  }

  if (status === "loading") {
    return (
      <div className="space-y-3">
        <Skeleton className="h-28 w-full" rounded="lg" />
        <Skeleton className="h-28 w-full" rounded="lg" />
      </div>
    );
  }

  if (status === "error") {
    return (
      <Alert tone="danger" title="Cart did not load">
        Check your connection and try again.{" "}
        <button type="button" onClick={() => void load()} className="underline">
          Retry
        </button>
      </Alert>
    );
  }

  if (!cart.items.length) {
    return (
      <EmptyState
        icon={<ShoppingBag className="size-5" aria-hidden="true" />}
        title="Your bag is empty"
        description="Add a starter kit, a refill pack or a bundle to begin."
        action={
          <Link href="/products" className={buttonStyles({})}>
            Browse products
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
      <div className="space-y-3">
        {cart.unavailable.length ? (
          <Alert tone="warning" title="Remove unavailable items">
            {cart.unavailable.map((item) => item.name).join(", ")} can no longer be
            ordered. Remove the item to continue.
          </Alert>
        ) : null}

        <ul className="divide-y divide-sand-200 rounded-xl border border-sand-200 bg-white">
          {cart.items.map((line) => (
            <li key={line.variantId} className="flex gap-4 p-4 sm:p-5">
              <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-sand-100 sm:size-24">
                <Image
                  src={line.image ?? "/images/pods.jpg"}
                  alt=""
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/products/${line.slug}`}
                      className="link-underline text-sm font-medium text-ink-900"
                    >
                      {line.name}
                    </Link>
                    <p className="text-xs text-ink-500">{line.variantLabel}</p>
                    <p className="mt-1 text-sm text-forest-950">
                      {formatPrice(line.unitPriceMinor, cart.currency)}
                      <span className="text-xs text-ink-400"> each</span>
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold text-forest-950">
                    {formatPrice(line.lineTotalMinor, cart.currency)}
                  </p>
                </div>

                <div className="mt-auto flex items-end justify-between gap-3">
                  <QuantitySelector
                    value={line.quantity}
                    onChange={(value) => void changeQty(line.variantId, value)}
                    max={20}
                  />
                  <Button
                    variant="text"
                    size="sm"
                    loading={busy === line.variantId}
                    onClick={() => void remove(line.variantId)}
                    leftIcon={<Trash2 className="size-3.5" aria-hidden="true" />}
                  >
                    Remove
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap justify-between gap-2">
          <Link href="/products" className={buttonStyles({ variant: "outline" })}>
            Continue shopping
          </Link>
        </div>
      </div>

      <aside className="h-fit rounded-xl border border-sand-200 bg-white p-5 shadow-soft lg:sticky lg:top-24">
        <h2 className="font-display text-xl text-forest-950">Order summary</h2>

        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink-600">Subtotal</dt>
            <dd className="font-medium text-ink-900">
              {formatPrice(cart.subtotalMinor, cart.currency)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-600">Discount</dt>
            <dd className="text-ink-500">
              {cart.discountMinor ? `−${formatPrice(cart.discountMinor, cart.currency)}` : "None"}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-600">Delivery</dt>
            <dd className="text-ink-500">
              {cart.shippingConfigured
                ? formatPrice(cart.shippingMinor, cart.currency)
                : "Calculated before payment"}
            </dd>
          </div>
          <div className="flex justify-between border-t border-sand-200 pt-2 text-base">
            <dt className="font-medium text-ink-900">Total</dt>
            <dd className="font-semibold text-forest-950">
              {formatPrice(cart.totalMinor, cart.currency)}
            </dd>
          </div>
        </dl>

        <Link
          href="/checkout"
          className={buttonStyles({ size: "lg", className: "mt-5 w-full" })}
        >
          Proceed to checkout
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>

        <p className="mt-3 text-xs leading-relaxed text-ink-500">
          Delivery cost is confirmed before payment. Payment is added with the
          payment provider in a later phase; no card is requested here.
        </p>
      </aside>
    </div>
  );
}
