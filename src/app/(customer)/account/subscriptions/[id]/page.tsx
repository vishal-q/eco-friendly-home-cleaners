import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { buttonStyles } from "@/components/ui/button";
import { SubscriptionActions } from "@/components/subscription/subscription-actions";
import { requirePageUser } from "@/lib/auth/page-guards";
import { getSubscription } from "@/lib/services/subscription.service";
import { AppError } from "@/lib/http/errors";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Subscription details" };

const statusTone: Record<string, "success" | "warning" | "neutral"> = {
  ACTIVE: "success",
  PAUSED: "warning",
  CANCELLED: "neutral",
};

const cycleTone: Record<string, "success" | "warning" | "neutral" | "info"> = {
  SCHEDULED: "info",
  ORDER_CREATED: "success",
  SKIPPED: "neutral",
  BLOCKED: "warning",
};

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function SubscriptionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requirePageUser("/account/subscriptions");
  const { id } = await params;

  let subscription;
  try {
    subscription = await getSubscription(user.id, id);
  } catch (error) {
    if (error instanceof AppError && error.status === 404) notFound();
    throw error;
  }

  return (
    <div className="space-y-6">
      <Link
        href="/account/subscriptions"
        className="inline-flex items-center gap-1.5 text-sm text-ink-600 hover:text-forest-900"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to subscriptions
      </Link>

      <PageHeader
        eyebrow="Refill plan"
        title={`Every ${subscription.intervalMonths} month${
          subscription.intervalMonths === 1 ? "" : "s"
        }`}
        description={
          subscription.status === "CANCELLED"
            ? `Cancelled ${formatDate(subscription.cancelledAt)}${
                subscription.cancellationReason
                  ? ` — ${subscription.cancellationReason}`
                  : ""
              }`
            : `Next delivery: ${formatDate(subscription.nextDeliveryDate)}`
        }
        action={
          <Badge tone={statusTone[subscription.status] ?? "neutral"}>
            {subscription.status}
          </Badge>
        }
      />

      <Card>
        <CardHeader title="What is in the plan" />
        <CardBody className="space-y-3">
          <ul className="divide-y divide-sand-100">
            {subscription.items.map((item) => (
              <li key={item.id} className="flex justify-between gap-3 py-2 text-sm">
                <span className="text-ink-700">
                  {item.quantity} × {item.productName}
                  <span className="block text-xs text-ink-400">
                    {item.variantLabel} — {item.sku}
                    {item.available ? "" : " — not available"}
                  </span>
                </span>
                <span className="shrink-0 font-medium text-forest-950">
                  {formatPrice(item.unitPriceMinor * item.quantity, item.currency)}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-ink-500">
            Estimated at today&apos;s prices:{" "}
            {formatPrice(subscription.estimatedTotalMinor, subscription.currency)}.
            Each order uses the price on the day it is created.
          </p>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Delivery address"
          action={<MapPin className="size-4 text-forest-600" aria-hidden="true" />}
        />
        <CardBody>
          {subscription.address ? (
            <address className="text-sm not-italic leading-relaxed text-ink-600">
              <span className="block font-medium text-ink-900">
                {subscription.address.recipient}
              </span>
              {subscription.address.line1}
              {subscription.address.line2 ? `, ${subscription.address.line2}` : ""}
              <br />
              {subscription.address.city}
              {subscription.address.region ? `, ${subscription.address.region}` : ""},{" "}
              {subscription.address.postalCode}
              <br />
              {subscription.address.country}
            </address>
          ) : (
            <p className="text-sm text-ink-500">
              No address is set. Add one before the next delivery.
            </p>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Manage this plan" />
        <CardBody>
          <SubscriptionActions subscription={subscription} />
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Delivery history"
          description="Each planned delivery and its result."
        />
        <CardBody>
          {subscription.cycles.length ? (
            <ul className="divide-y divide-sand-100 text-sm">
              {subscription.cycles.map((cycle) => (
                <li key={cycle.id} className="flex flex-wrap items-center gap-2 py-2">
                  <span className="text-ink-700">{formatDate(cycle.scheduledFor)}</span>
                  <Badge tone={cycleTone[cycle.status] ?? "neutral"}>
                    {cycle.status}
                  </Badge>
                  {cycle.note ? (
                    <span className="text-xs text-ink-400">{cycle.note}</span>
                  ) : null}
                  {cycle.orderId ? (
                    <Link
                      href={`/order/${cycle.orderId}`}
                      className="ml-auto text-sm underline"
                    >
                      View order
                    </Link>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-500">No deliveries are recorded yet.</p>
          )}
        </CardBody>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Link href="/refills" className={buttonStyles({ variant: "outline" })}>
          Browse refills
        </Link>
        <Link href="/account/orders" className={buttonStyles({ variant: "text" })}>
          All orders
        </Link>
      </div>
    </div>
  );
}
