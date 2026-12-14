import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/db/prisma";
import { PageHeader } from "@/components/layout/page-header";
import { OrderStatusForm } from "@/components/admin/order-status-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/table";
import { formatPrice } from "@/lib/utils";
import { ORDER_STATUS_LABEL } from "@/lib/admin/constants";

export const metadata: Metadata = { title: "Order detail" };

function parseAddress(value: string) {
  try {
    const parsed = JSON.parse(value) as Record<string, string | null>;
    return parsed;
  } catch {
    return null;
  }
}

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, email: true, phone: true } },
      items: true,
      paymentEvents: { orderBy: { receivedAt: "desc" }, take: 10 },
    },
  });
  if (!order) notFound();

  const address = parseAddress(order.addressSnapshot);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Orders"
        title={order.orderNumber}
        description={`Placed ${new Date(order.createdAt).toLocaleString("en-IN")}`}
        action={<OrderStatusForm orderId={order.id} status={order.status} />}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Items"
            description={`${order.items.length} line items`}
            action={<Badge tone={order.status === "FULFILLED" ? "success" : "warning"}>{ORDER_STATUS_LABEL[order.status] ?? order.status}</Badge>}
          />
          <CardBody className="p-0">
            <Table caption="Order items" minWidth="34rem">
              <thead>
                <tr><Th>Product</Th><Th>SKU</Th><Th align="right">Qty</Th><Th align="right">Unit</Th><Th align="right">Line</Th></tr>
              </thead>
              <tbody>
                {order.items.map((item) => (
                  <tr key={item.id}>
                    <Td>{item.nameSnapshot}</Td>
                    <Td className="font-mono text-xs">{item.skuSnapshot}</Td>
                    <Td align="right">{item.quantity}</Td>
                    <Td align="right">{formatPrice(item.unitPriceMinor, order.currency)}</Td>
                    <Td align="right">{formatPrice(item.lineTotalMinor, order.currency)}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
            <dl className="space-y-1.5 border-t border-sand-200 px-5 py-4 text-sm">
              <div className="flex justify-between"><dt className="text-ink-500">Subtotal</dt><dd>{formatPrice(order.subtotalMinor, order.currency)}</dd></div>
              <div className="flex justify-between"><dt className="text-ink-500">Shipping</dt><dd>{formatPrice(order.shippingMinor, order.currency)}</dd></div>
              <div className="flex justify-between border-t border-sand-200 pt-2 font-semibold text-forest-950"><dt>Total</dt><dd>{formatPrice(order.totalMinor, order.currency)}</dd></div>
            </dl>
          </CardBody>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Customer" />
            <CardBody className="space-y-1 text-sm">
              <p className="font-medium text-ink-900">{order.user.name}</p>
              <p className="text-ink-500">{order.user.email}</p>
              {order.user.phone ? <p className="text-ink-500">{order.user.phone}</p> : null}
              <Link href={`/admin/customers/${order.user.id}`} className="inline-block pt-1 text-xs text-forest-800 underline underline-offset-4">Open profile</Link>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Payment" />
            <CardBody className="space-y-1.5 text-sm">
              <p className="flex items-center gap-2">Status <Badge tone={order.paymentStatus === "PAID" ? "success" : "neutral"}>{order.paymentStatus}</Badge></p>
              <p className="text-xs text-ink-500">Provider order: {order.providerOrderId ?? "—"}</p>
              <p className="text-xs text-ink-500">Paid at: {order.paidAt ? new Date(order.paidAt).toLocaleString("en-IN") : "—"}</p>
              <p className="pt-1 text-[0.7rem] leading-relaxed text-ink-400">Payment status is set by the provider webhook. It cannot be changed here.</p>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Shipping address" />
            <CardBody className="space-y-0.5 text-sm text-ink-600">
              {address ? (
                <>
                  {address.recipient ? <p className="font-medium text-ink-900">{address.recipient}</p> : null}
                  {address.line1 ? <p>{address.line1}</p> : null}
                  {address.line2 ? <p>{address.line2}</p> : null}
                  <p>{[address.city, address.region, address.postalCode].filter(Boolean).join(", ")}</p>
                  {address.country ? <p>{address.country}</p> : null}
                  {address.phone ? <p className="pt-1 text-xs text-ink-400">{address.phone}</p> : null}
                </>
              ) : (
                <p className="text-ink-500">No address snapshot on this order.</p>
              )}
            </CardBody>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader title="Payment events" description="Raw provider events for this order." />
        <CardBody className="p-0">
          {order.paymentEvents.length ? (
            <Table caption="Payment events" minWidth="30rem">
              <thead><tr><Th>Received</Th><Th>Type</Th><Th>Event id</Th></tr></thead>
              <tbody>
                {order.paymentEvents.map((event) => (
                  <tr key={event.id}>
                    <Td className="text-xs text-ink-500">{new Date(event.receivedAt).toLocaleString("en-IN")}</Td>
                    <Td>{event.type}</Td>
                    <Td className="font-mono text-xs">{event.providerEventId}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <p className="px-5 py-8 text-center text-sm text-ink-500">No payment event has been received for this order.</p>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
