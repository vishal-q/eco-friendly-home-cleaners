"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Repeat } from "lucide-react";
import { Button, buttonStyles } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { SubscriptionActions } from "@/components/subscription/subscription-actions";
import type { SubscriptionView } from "@/lib/services/subscription.service";
import { formatPrice } from "@/lib/utils";

type Address = {
  id: string;
  recipient: string;
  line1: string;
  city: string;
  postalCode: string;
  isDefault: boolean;
};

type Product = {
  id: string;
  name: string;
  currency: string;
  variants: { id: string; label: string; priceMinor: number; isActive: boolean }[];
};

const statusTone: Record<string, "success" | "warning" | "neutral"> = {
  ACTIVE: "success",
  PAUSED: "warning",
  CANCELLED: "neutral",
};

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function SubscriptionManager() {
  const { toast } = useToast();
  const [subscriptions, setSubscriptions] = useState<SubscriptionView[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [open, setOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [productId, setProductId] = useState("");
  const [variantId, setVariantId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [intervalMonths, setIntervalMonths] = useState("1");
  const [addressId, setAddressId] = useState("");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setStatus("loading");
    const response = await fetch("/api/v1/subscriptions", { cache: "no-store" });
    const body = await response.json().catch(() => null);
    if (!response.ok) {
      setStatus("error");
      return;
    }
    setSubscriptions(body.data as SubscriptionView[]);
    setStatus("ready");
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const loadFormData = useCallback(async () => {
    setErrors({});
    const [productResponse, addressResponse] = await Promise.all([
      fetch("/api/v1/products?perPage=50", { cache: "no-store" }),
      fetch("/api/v1/me/addresses", { cache: "no-store" }),
    ]);
    const productBody = await productResponse.json().catch(() => null);
    const addressBody = await addressResponse.json().catch(() => null);

    const productList = (productBody?.data ?? []) as Product[];
    const addressList = (addressBody?.data ?? []) as Address[];
    setProducts(productList);
    setAddresses(addressList);
    setAddressId(addressList.find((item) => item.isDefault)?.id ?? addressList[0]?.id ?? "");

    const firstProduct = productList[0];
    setProductId(firstProduct?.id ?? "");
    setVariantId(firstProduct?.variants.find((variant) => variant.isActive)?.id ?? "");
  }, []);

  function openCreate() {
    setOpen(true);
    setQuantity("1");
    setIntervalMonths("1");
    void loadFormData();
  }

  function chooseProduct(id: string) {
    setProductId(id);
    const product = products.find((item) => item.id === id);
    setVariantId(product?.variants.find((variant) => variant.isActive)?.id ?? "");
  }

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!variantId) {
      setErrors({ items: "Choose a product option." });
      return;
    }
    if (!addressId) {
      setErrors({ addressId: "Choose a delivery address." });
      return;
    }
    setSaving(true);
    setErrors({});
    const response = await fetch("/api/v1/subscriptions", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        items: [{ variantId, quantity: Number(quantity) }],
        intervalMonths: Number(intervalMonths),
        addressId,
      }),
    });
    const body = await response.json().catch(() => null);
    setSaving(false);
    if (!response.ok) {
      setErrors(body?.error?.fields ?? {});
      toast({
        tone: "error",
        title: "The plan was not created",
        description: body?.error?.message,
      });
      return;
    }
    setOpen(false);
    toast({ tone: "success", title: "Refill plan created" });
    await load();
  }

  const selectedProduct = products.find((item) => item.id === productId);
  const selectedVariant = selectedProduct?.variants.find(
    (variant) => variant.id === variantId,
  );

  if (status === "loading") {
    return (
      <div className="space-y-3">
        <Skeleton className="h-36 w-full" rounded="lg" />
        <Skeleton className="h-36 w-full" rounded="lg" />
      </div>
    );
  }

  if (status === "error") {
    return (
      <Alert tone="danger" title="Subscriptions did not load">
        Check your connection and try again.{" "}
        <button type="button" onClick={() => void load()} className="underline">
          Retry
        </button>
      </Alert>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-600">
          A plan creates an unpaid order each time a delivery is due. Pay the
          order when it arrives.
        </p>
        <Button onClick={openCreate} leftIcon={<Plus className="size-4" aria-hidden="true" />}>
          Start a plan
        </Button>
      </div>

      {subscriptions.length ? (
        <ul className="grid gap-4 lg:grid-cols-2">
          {subscriptions.map((subscription) => (
            <li key={subscription.id}>
              <Card className="h-full">
                <CardHeader
                  title={`Every ${subscription.intervalMonths} month${
                    subscription.intervalMonths === 1 ? "" : "s"
                  }`}
                  description={
                    subscription.status === "CANCELLED"
                      ? "This plan is cancelled."
                      : `Next delivery: ${formatDate(subscription.nextDeliveryDate)}`
                  }
                  action={
                    <Badge tone={statusTone[subscription.status] ?? "neutral"}>
                      {subscription.status}
                    </Badge>
                  }
                />
                <CardBody className="space-y-3">
                  <ul className="space-y-1 text-sm">
                    {subscription.items.map((item) => (
                      <li key={item.id} className="flex justify-between gap-3">
                        <span className="text-ink-700">
                          {item.quantity} × {item.productName}
                          <span className="block text-xs text-ink-400">
                            {item.variantLabel}
                            {item.available ? "" : " — unavailable"}
                          </span>
                        </span>
                        <span className="shrink-0 text-forest-950">
                          {formatPrice(item.unitPriceMinor * item.quantity, item.currency)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {subscription.address ? (
                    <p className="text-xs leading-relaxed text-ink-500">
                      {subscription.address.recipient} — {subscription.address.line1},{" "}
                      {subscription.address.city} {subscription.address.postalCode}
                    </p>
                  ) : null}

                  <SubscriptionActions
                    subscription={subscription}
                    onChanged={() => void load()}
                  />

                  <div className="flex flex-wrap gap-2 border-t border-sand-100 pt-3">
                    <Link
                      href={`/account/subscriptions/${subscription.id}`}
                      className={buttonStyles({ variant: "outline", size: "sm" })}
                    >
                      View details
                    </Link>
                  </div>
                </CardBody>
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={<Repeat className="size-5" aria-hidden="true" />}
          title="No subscriptions"
          description="Start a refill plan. Choose a product, a delivery interval and an address. Pause, skip or cancel at any time."
          action={<Button onClick={openCreate}>Start a plan</Button>}
        />
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Start a refill plan"
        description="Choose one product and a delivery interval. No card is stored and nothing is charged now."
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="create-plan-form" loading={saving} loadingText="Creating">
              Create plan
            </Button>
          </>
        }
      >
        <form id="create-plan-form" onSubmit={create} className="space-y-3">
          <Select
            label="Product"
            name="productId"
            value={productId}
            onChange={(event) => chooseProduct(event.target.value)}
          >
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </Select>

          <Select
            label="Option"
            name="variantId"
            value={variantId}
            onChange={(event) => setVariantId(event.target.value)}
            error={errors.items}
          >
            {(selectedProduct?.variants ?? [])
              .filter((variant) => variant.isActive)
              .map((variant) => (
                <option key={variant.id} value={variant.id}>
                  {variant.label} — {formatPrice(variant.priceMinor, selectedProduct?.currency)}
                </option>
              ))}
          </Select>

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Quantity"
              name="quantity"
              type="number"
              min={1}
              max={20}
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
            />
            <Select
              label="Deliver every"
              name="intervalMonths"
              value={intervalMonths}
              onChange={(event) => setIntervalMonths(event.target.value)}
            >
              <option value="1">1 month</option>
              <option value="2">2 months</option>
              <option value="3">3 months</option>
            </Select>
          </div>

          <Select
            label="Delivery address"
            name="addressId"
            value={addressId}
            onChange={(event) => setAddressId(event.target.value)}
            error={errors.addressId}
          >
            {addresses.length ? null : <option value="">No saved address</option>}
            {addresses.map((address) => (
              <option key={address.id} value={address.id}>
                {address.recipient} — {address.line1}, {address.city} {address.postalCode}
              </option>
            ))}
          </Select>

          <p className="text-xs leading-relaxed text-ink-500">
            {selectedVariant
              ? `Current price ${formatPrice(
                  selectedVariant.priceMinor,
                  selectedProduct?.currency,
                )}. ` 
              : ""}
            The price is checked again when each order is made. Automatic card
            charging is off. Each due delivery becomes an unpaid order that you pay
            yourself.
          </p>
        </form>
      </Modal>
    </div>
  );
}
