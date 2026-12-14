import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/db/prisma";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { Table, Td, Th } from "@/components/ui/table";
import { formatPrice } from "@/lib/utils";
import { ORDER_STATUS_LABEL } from "@/lib/admin/constants";

export const metadata: Metadata = { title: "Customer profile" };

export default async function AdminCustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const customer = await prisma.user.findFirst({
    where: { id, deletedAt: null },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      status: true,
      emailVerifiedAt: true,
      mfaEnabled: true,
      createdAt: true,
      addresses: { orderBy: { isDefault: "desc" } },
      orders: { orderBy: { createdAt: "desc" }, include: { items: true } },
      subscriptions: { select: { id: true, status: true, nextDeliveryDate: true } },
    },
  });
  if (!customer) notFound();

  const paid = customer.orders.filter((order) => order.paymentStatus === "PAID");
  const spend = paid.reduce((sum, order) => sum + order.totalMinor, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Customers"
        title={customer.name}
        description={customer.email}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader title="Contact" />
          <CardBody className="space-y-1 text-sm text-ink-600">
            <p>{customer.email}</p>
            {customer.phone ? <p>{customer.phone}</p> : null}
            <p className="pt-2 text-xs text-ink-400">Joined {new Date(customer.createdAt).toLocaleDateString("en-IN")}</p>
            <p className="text-xs text-ink-400">Email verified: {customer.emailVerifiedAt ? "yes" : "no"}</p>
            <p className="text-xs text-ink-400">Two-step sign-in: {customer.mfaEnabled ? "on" : "off"}</p>
            <div className="flex gap-1.5 pt-2">
              <Badge tone={customer.status === "ACTIVE" ? "success" : "danger"}>{customer.status}</Badge>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Orders" />
          <CardBody className="space-y-1 text-sm">
            <p className="font-display text-2xl text-forest-950">{customer.orders.length}</p>
            <p className="text-xs text-ink-400">Total orders</p>
            <p className="pt-3 font-display text-2xl text-forest-950">{formatPrice(spend)}</p>
            <p className="text-xs text-ink-400">Paid spend</p>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Addresses" />
          <CardBody className="space-y-3 text-sm text-ink-600">
            {customer.addresses.length ? (
              customer.addresses.map((address) => (
                <div key={address.id} className="rounded-lg border border-sand-200 px-3 py-2 text-xs">
                  <p className="font-medium text-ink-900">{address.recipient}{address.isDefault ? " · default" : ""}</p>
                  <p>{address.line1}{address.line2 ? `, ${address.line2}` : ""}</p>
                  <p>{[address.city, address.region, address.postalCode].filter(Boolean).join(", ")}</p>
                  <p>{address.country}</p>
                </div>
              ))
            ) : (
              <p className="text-xs text-ink-400">No saved address.</p>
            )}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="Order history" />
        <CardBody className="p-0">
          {customer.orders.length ? (
            <Table caption="Order history" minWidth="48rem">
              <thead>
                <tr><Th>Order</Th><Th>Date</Th><Th>Items</Th><Th>Payment</Th><Th>Status</Th><Th align="right">Total</Th></tr>
              </thead>
              <tbody>
                {customer.orders.map((order) => (
                  <tr key={order.id}>
                    <Td>
                      <Link href={`/admin/orders/${order.id}`} className="font-medium text-forest-800 underline-offset-4 hover:underline">{order.orderNumber}</Link>
                    </Td>
                    <Td className="text-xs text-ink-500">{new Date(order.createdAt).toLocaleDateString("en-IN")}</Td>
                    <Td className="text-xs">{order.items.map((item) => `${item.nameSnapshot} × ${item.quantity}`).join(", ")}</Td>
                    <Td><Badge tone={order.paymentStatus === "PAID" ? "success" : "neutral"}>{order.paymentStatus}</Badge></Td>
                    <Td><Badge tone={order.status === "FULFILLED" ? "success" : "warning"}>{ORDER_STATUS_LABEL[order.status] ?? order.status}</Badge></Td>
                    <Td align="right">{formatPrice(order.totalMinor, order.currency)}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <EmptyState title="No orders" description="This customer has not placed an order yet." />
          )}
        </CardBody>
      </Card>

      {customer.subscriptions.length ? (
        <Card>
          <CardHeader title="Subscriptions" />
          <CardBody className="space-y-2 text-sm">
            {customer.subscriptions.map((subscription) => (
              <div key={subscription.id} className="flex items-center justify-between rounded-lg border border-sand-200 px-3 py-2">
                <span className="text-xs text-ink-500">Next delivery: {subscription.nextDeliveryDate ? new Date(subscription.nextDeliveryDate).toLocaleDateString("en-IN") : "—"}</span>
                <Badge tone={subscription.status === "ACTIVE" ? "success" : "neutral"}>{subscription.status}</Badge>
              </div>
            ))}
          </CardBody>
        </Card>
      ) : null}
    </div>
  );
}
