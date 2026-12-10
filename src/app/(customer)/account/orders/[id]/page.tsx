import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { buttonStyles } from "@/components/ui/button";
import { ReorderButton } from "@/components/orders/reorder-button";
import { requirePageUser } from "@/lib/auth/page-guards";
import { prisma } from "@/db/prisma";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Order details" };

const statusTone: Record<string, "success" | "warning" | "danger" | "info" | "neutral"> = {
  PENDING: "warning",
  CONFIRMED: "success",
  PAYMENT_FAILED: "danger",
  CANCELLED: "neutral",
  FULFILLED: "info",
};

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requirePageUser("/account/orders");
  const { id } = await params;

  const order = await prisma.order.findFirst({
    where: { id, userId: user.id },
    include: { items: true },
  });
  if (!order) notFound();

  const address = JSON.parse(order.addressSnapshot) as Record<string, string | null>;
  const paid = order.paymentStatus === "PAID";

  return (
    <div className="space-y-6">
      <Link
        href="/account/orders"
        className="inline-flex items-center gap-1.5 text-sm text-ink-600 hover:text-forest-900"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to orders
      </Link>

      <PageHeader
        eyebrow="Order"
        title={order.orderNumber}
        description={`Placed on ${order.createdAt.toLocaleDateString("en-GB")}`}
        action={
          <div className="flex flex-wrap gap-2">
            <Badge tone={statusTone[order.status] ?? "neutral"}>{order.status}</Badge>
            <Badge tone={paid ? "success" : "neutral"}>{order.paymentStatus}</Badge>
          </div>
        }
      />

      <Card>
        <CardHeader title="Items" />
        <CardBody className="space-y-3">
          <ul className="divide-y divide-sand-100">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between gap-3 py-2 text-sm">
                <span className="text-ink-700">
                  {item.quantity} × {item.nameSnapshot}
                  <span className="block text-xs text-ink-400">{item.skuSnapshot}</span>
                </span>
                <span className="shrink-0 font-medium text-forest-950">
                  {formatPrice(item.lineTotalMinor, order.currency)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="space-y-1 border-t border-sand-200 pt-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-600">Subtotal</dt>
              <dd>{formatPrice(order.subtotalMinor, order.currency)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-600">Delivery</dt>
              <dd>
                {order.shippingMinor
                  ? formatPrice(order.shippingMinor, order.currency)
                  : "Confirmed before dispatch"}
              </dd>
            </div>
            <div className="flex justify-between pt-1 text-base font-semibold text-forest-950">
              <dt>Total</dt>
              <dd>{formatPrice(order.totalMinor, order.currency)}</dd>
            </div>
          </dl>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Delivery address" />
        <CardBody>
          <address className="text-sm not-italic leading-relaxed text-ink-600">
            <span className="block font-medium text-ink-900">{address.recipient}</span>
            {address.line1}
            {address.line2 ? `, ${address.line2}` : ""}
            <br />
            {address.city}
            {address.region ? `, ${address.region}` : ""}, {address.postalCode}
            <br />
            {address.country}
          </address>
          {paid && order.paidAt ? (
            <p className="mt-2 text-xs text-ink-500">
              Paid on {order.paidAt.toLocaleString("en-GB")}.
            </p>
          ) : null}
        </CardBody>
      </Card>

      <div className="flex flex-wrap gap-2">
        <ReorderButton orderId={order.id} variant="primary" size="md" label="Reorder this order" />
        <Link
          href={`/order/${order.id}`}
          className={buttonStyles({ variant: "outline" })}
        >
          {paid ? "Order status" : "Pay or cancel"}
        </Link>
        <Link href="/products" className={buttonStyles({ variant: "text" })}>
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
