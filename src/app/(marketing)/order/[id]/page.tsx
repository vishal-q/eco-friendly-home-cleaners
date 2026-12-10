import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock } from "lucide-react";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { buttonStyles } from "@/components/ui/button";
import { PayButton } from "@/components/payment/pay-button";
import { CancelOrderButton } from "@/components/payment/cancel-order-button";
import { ReorderButton } from "@/components/orders/reorder-button";
import { requirePageUser } from "@/lib/auth/page-guards";
import { prisma } from "@/db/prisma";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Order status" };

const statusTone: Record<string, "success" | "warning" | "danger" | "info" | "neutral"> = {
  PENDING: "warning",
  CONFIRMED: "success",
  PAYMENT_FAILED: "danger",
  CANCELLED: "neutral",
  FULFILLED: "info",
};

export default async function OrderStatusPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requirePageUser("/order");
  const { id } = await params;

  const order = await prisma.order.findFirst({
    where: { id, userId: user.id },
    include: { items: true },
  });
  if (!order) notFound();

  const paid = order.paymentStatus === "PAID";
  const payable = !paid && order.status !== "CANCELLED";
  const address = JSON.parse(order.addressSnapshot) as Record<string, string | null>;

  return (
    <div className="container-page max-w-3xl py-10 sm:py-12">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Your bag", href: "/cart" },
          { label: order.orderNumber },
        ]}
        className="mb-5"
      />

      <div className="space-y-5">
        <div className="space-y-2">
          <span
            className={`inline-flex items-center gap-1.5 text-sm ${
              paid ? "text-forest-700" : "text-amber-700"
            }`}
          >
            {paid ? (
              <CheckCircle2 className="size-4" aria-hidden="true" />
            ) : (
              <Clock className="size-4" aria-hidden="true" />
            )}
            {paid ? "Payment received" : "Payment not complete"}
          </span>
          <h1 className="font-display text-4xl leading-tight text-forest-950">
            Order {order.orderNumber}
          </h1>
          <p className="text-sm text-ink-600">
            {paid
              ? "Thank you. We will prepare your order for delivery."
              : "Your order is saved. Finish the payment to confirm it."}
          </p>
        </div>

        <Card>
          <CardHeader
            title="Order status"
            action={
              <div className="flex gap-2">
                <Badge tone={statusTone[order.status] ?? "neutral"}>{order.status}</Badge>
                <Badge tone={paid ? "success" : "neutral"}>{order.paymentStatus}</Badge>
              </div>
            }
          />
          <CardBody className="space-y-4">
            <ul className="divide-y divide-sand-100">
              {order.items.map((item) => (
                <li key={item.id} className="flex justify-between gap-3 py-2 text-sm">
                  <span className="text-ink-700">
                    {item.quantity} × {item.nameSnapshot}
                    <span className="block text-xs text-ink-400">{item.skuSnapshot}</span>
                  </span>
                  <span className="font-medium text-forest-950">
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

            {order.paidAt ? (
              <p className="text-xs text-ink-500">
                Paid on {order.paidAt.toLocaleString("en-GB")}.
              </p>
            ) : null}

            {payable ? (
              <div className="space-y-3 border-t border-sand-200 pt-4">
                <PayButton
                  orderId={order.id}
                  orderNumber={order.orderNumber}
                  amountMinor={order.totalMinor}
                  currency={order.currency}
                  customerName={user.name ?? undefined}
                  customerEmail={user.email}
                />
                <CancelOrderButton orderId={order.id} />
              </div>
            ) : null}
          </CardBody>
        </Card>

        <div className="flex flex-wrap gap-2">
          <ReorderButton orderId={order.id} variant="outline" size="md" label="Reorder these items" />
          <Link href="/account/orders" className={buttonStyles({ variant: "outline" })}>
            All orders
          </Link>
          <Link href="/products" className={buttonStyles({ variant: "text" })}>
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
