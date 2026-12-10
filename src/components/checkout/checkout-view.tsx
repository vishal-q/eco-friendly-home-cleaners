"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CreditCard, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/feedback";
import { formatPrice, cn } from "@/lib/utils";

type Address = {
  id: string;
  recipient: string;
  phone: string | null;
  line1: string;
  line2: string | null;
  city: string;
  region: string | null;
  postalCode: string;
  country: string;
  isDefault: boolean;
  label: string | null;
};

type CartItem = {
  variantId: string;
  name: string;
  variantLabel: string;
  quantity: number;
  unitPriceMinor: number;
  lineTotalMinor: number;
};

type Cart = {
  items: CartItem[];
  subtotalMinor: number;
  shippingMinor: number;
  totalMinor: number;
  currency: string;
  shippingConfigured: boolean;
};

const blankForm = {
  recipient: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  region: "",
  postalCode: "",
  country: "United Kingdom",
};

export function CheckoutView() {
  const router = useRouter();
  const [cart, setCart] = useState<Cart | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [addressId, setAddressId] = useState<string>("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(blankForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [placing, setPlacing] = useState(false);
  const [savedAddress, setSavedAddress] = useState(false);
  const [requestKey] = useState(() =>
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `key-${Date.now()}`,
  );

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const [cartResponse, addressResponse] = await Promise.all([
        fetch("/api/v1/cart", { cache: "no-store" }),
        fetch("/api/v1/me/addresses", { cache: "no-store" }),
      ]);
      if (!cartResponse.ok || !addressResponse.ok) throw new Error("load failed");
      const cartBody = await cartResponse.json();
      const addressBody = await addressResponse.json();
      setCart(cartBody.data);
      setAddresses(addressBody.data);
      setAddressId(
        (addressBody.data as Address[]).find((item) => item.isDefault)?.id ??
          addressBody.data[0]?.id ??
          "",
      );
      setShowForm((addressBody.data as Address[]).length === 0);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function saveAddress(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavedAddress(false);
    setErrors({});
    const response = await fetch("/api/v1/me/addresses", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...form, isDefault: addresses.length === 0 }),
    });
    const body = await response.json().catch(() => null);
    if (!response.ok) {
      setErrors(body?.error?.fields ?? {});
      return;
    }
    const created = body.data as Address;
    setAddresses((current) => [created, ...current]);
    setAddressId(created.id);
    setShowForm(false);
    setSavedAddress(true);
    setForm(blankForm);
  }

  async function placeOrder() {
    setPlacing(true);
    const response = await fetch("/api/v1/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ addressId, acceptTerms, idempotencyKey: requestKey }),
    });
    const body = await response.json().catch(() => null);
    setPlacing(false);

    if (!response.ok) {
      setErrors(body?.error?.fields ?? {});
      if (body?.error?.message) {
        setErrors((current) => ({ ...current, form: body.error.message }));
      }
      return;
    }

    router.push(`/order/${body.data.id}`);
  }

  if (status === "loading") return <Skeleton className="h-72 w-full" rounded="lg" />;
  if (status === "error") {
    return (
      <Alert tone="danger" title="Checkout did not load">
        Refresh the page to try again.
      </Alert>
    );
  }

  if (!cart?.items.length) {
    return (
      <Alert tone="note" title="Your bag is empty">
        Add a product before checkout.{" "}
        <Link href="/products" className="underline">
          Browse products
        </Link>
      </Alert>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
      <div className="space-y-4">
        <Card>
          <CardHeader
            title="Delivery address"
            description="Choose a saved address or add a new one."
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowForm((open) => !open)}
                leftIcon={<Plus className="size-3.5" aria-hidden="true" />}
              >
                New address
              </Button>
            }
          />
          <CardBody className="space-y-3">
            {savedAddress ? <Alert tone="success">Address saved.</Alert> : null}

            {addresses.length ? (
              <ul className="space-y-2">
                {addresses.map((address) => {
                  const selected = address.id === addressId;
                  return (
                    <li key={address.id}>
                      <label
                        className={cn(
                          "flex cursor-pointer gap-3 rounded-lg border p-3.5",
                          selected
                            ? "border-forest-800 bg-forest-50/60"
                            : "border-sand-300 hover:border-sand-400",
                        )}
                      >
                        <input
                          type="radio"
                          name="address"
                          className="mt-1 size-4 accent-forest-700"
                          checked={selected}
                          onChange={() => setAddressId(address.id)}
                        />
                        <span className="text-sm leading-relaxed text-ink-700">
                          <span className="block font-medium text-ink-900">
                            {address.recipient}
                            {address.isDefault ? (
                              <span className="ml-2 rounded-full bg-forest-100 px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-wide text-forest-800">
                                Default
                              </span>
                            ) : null}
                          </span>
                          <span className="block">
                            {address.line1}
                            {address.line2 ? `, ${address.line2}` : ""}, {address.city}
                            {address.region ? `, ${address.region}` : ""}, {address.postalCode},{" "}
                            {address.country}
                          </span>
                          {address.phone ? (
                            <span className="block text-xs text-ink-500">{address.phone}</span>
                          ) : null}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-ink-500">
                No saved addresses. Add one to continue.
              </p>
            )}
            {errors.addressId ? (
              <p role="alert" className="text-xs font-medium text-danger-700">
                {errors.addressId}
              </p>
            ) : null}
          </CardBody>
        </Card>

        {showForm ? (
          <Card>
            <CardHeader title="New address" />
            <CardBody>
              <form onSubmit={saveAddress} className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input
                    label="Recipient name"
                    name="recipient"
                    value={form.recipient}
                    onChange={(event) => setForm({ ...form, recipient: event.target.value })}
                    error={errors.recipient}
                    required
                  />
                  <Input
                    label="Phone"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={(event) => setForm({ ...form, phone: event.target.value })}
                    error={errors.phone}
                    required
                  />
                </div>
                <Input
                  label="Address line 1"
                  name="line1"
                  value={form.line1}
                  onChange={(event) => setForm({ ...form, line1: event.target.value })}
                  error={errors.line1}
                  required
                />
                <Input
                  label="Address line 2"
                  name="line2"
                  optional
                  value={form.line2}
                  onChange={(event) => setForm({ ...form, line2: event.target.value })}
                />
                <div className="grid gap-3 sm:grid-cols-3">
                  <Input
                    label="City"
                    name="city"
                    value={form.city}
                    onChange={(event) => setForm({ ...form, city: event.target.value })}
                    error={errors.city}
                    required
                  />
                  <Input
                    label="County or state"
                    name="region"
                    optional
                    value={form.region}
                    onChange={(event) => setForm({ ...form, region: event.target.value })}
                  />
                  <Input
                    label="Postal code"
                    name="postalCode"
                    value={form.postalCode}
                    onChange={(event) => setForm({ ...form, postalCode: event.target.value })}
                    error={errors.postalCode}
                    required
                  />
                </div>
                <Input
                  label="Country"
                  name="country"
                  value={form.country}
                  onChange={(event) => setForm({ ...form, country: event.target.value })}
                  error={errors.country}
                  required
                />
                <Button type="submit" variant="outline">
                  Save address
                </Button>
              </form>
            </CardBody>
          </Card>
        ) : null}

        <Card>
          <CardHeader title="Review your order" description="Prices are checked on the server." />
          <CardBody className="space-y-3">
            <ul className="divide-y divide-sand-100">
              {cart.items.map((item) => (
                <li key={item.variantId} className="flex justify-between gap-3 py-2 text-sm">
                  <span className="text-ink-700">
                    {item.quantity} × {item.name}
                    <span className="block text-xs text-ink-400">{item.variantLabel}</span>
                  </span>
                  <span className="font-medium text-forest-950">
                    {formatPrice(item.lineTotalMinor, cart.currency)}
                  </span>
                </li>
              ))}
            </ul>

            <label className="flex items-start gap-2.5 rounded-lg border border-sand-200 p-3 text-sm text-ink-700">
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(event) => setAcceptTerms(event.target.checked)}
                className="mt-0.5 size-4 accent-forest-700"
              />
              <span>
                I accept the{" "}
                <Link href="/legal/terms" className="underline">
                  terms of sale
                </Link>{" "}
                and the{" "}
                <Link href="/legal/privacy" className="underline">
                  privacy notice
                </Link>
                .
              </span>
            </label>
            {errors.acceptTerms ? (
              <p role="alert" className="text-xs font-medium text-danger-700">
                {errors.acceptTerms}
              </p>
            ) : null}
            {errors.form ? (
              <Alert tone="danger" title="Order not created">
                {errors.form}
              </Alert>
            ) : null}
          </CardBody>
        </Card>
      </div>

      <aside className="h-fit space-y-3 rounded-xl border border-sand-200 bg-white p-5 shadow-soft lg:sticky lg:top-24">
        <h2 className="font-display text-xl text-forest-950">Order total</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink-600">Subtotal</dt>
            <dd className="font-medium text-ink-900">
              {formatPrice(cart.subtotalMinor, cart.currency)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-600">Delivery</dt>
            <dd className="text-ink-500">
              {cart.shippingConfigured
                ? formatPrice(cart.shippingMinor, cart.currency)
                : "Confirmed before payment"}
            </dd>
          </div>
          <div className="flex justify-between border-t border-sand-200 pt-2 text-base">
            <dt className="font-medium">Total</dt>
            <dd className="font-semibold text-forest-950">
              {formatPrice(cart.totalMinor, cart.currency)}
            </dd>
          </div>
        </dl>

        <Button
          size="lg"
          className="w-full"
          loading={placing}
          loadingText="Saving order"
          onClick={() => void placeOrder()}
          leftIcon={<CreditCard className="size-4" aria-hidden="true" />}
        >
          Continue to payment
        </Button>
        <p className="text-xs leading-relaxed text-ink-500">
          The order is saved first. Payment opens on the next page and is taken by
          the payment provider, not by this site.
        </p>
      </aside>
    </div>
  );
}
