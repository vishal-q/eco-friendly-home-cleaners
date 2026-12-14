import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/db/prisma";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { Table, Td, Th } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import { ORDER_STATUSES, ORDER_STATUS_LABEL, PAYMENT_STATUSES } from "@/lib/admin/constants";

export const metadata: Metadata = { title: "Orders" };

const perPage = 20;

type Search = { q?: string; status?: string; paymentStatus?: string; page?: string };

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const params = await searchParams;
  const page = Math.max(Number(params.page ?? 1) || 1, 1);
  const status = ORDER_STATUSES.includes(params.status as never) ? params.status : undefined;
  const paymentStatus = PAYMENT_STATUSES.includes(params.paymentStatus as never)
    ? params.paymentStatus
    : undefined;

  const where = {
    ...(status ? { status } : {}),
    ...(paymentStatus ? { paymentStatus } : {}),
    ...(params.q
      ? {
          OR: [
            { orderNumber: { contains: params.q } },
            { user: { email: { contains: params.q } } },
            { user: { name: { contains: params.q } } },
          ],
        }
      : {}),
  };

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
      include: {
        user: { select: { name: true, email: true } },
        _count: { select: { items: true } },
      },
    }),
    prisma.order.count({ where }),
  ]);

  const pages = Math.max(Math.ceil(total / perPage), 1);
  const query = (nextPage: number) => {
    const search = new URLSearchParams();
    if (params.q) search.set("q", params.q);
    if (status) search.set("status", status);
    if (paymentStatus) search.set("paymentStatus", paymentStatus);
    search.set("page", String(nextPage));
    return `/admin/orders?${search.toString()}`;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Commerce"
        title="Orders"
        description="Every order in the database. Payment status is read-only here: only the provider webhook can mark an order paid."
      />

      <Card>
        <CardHeader title="Filter orders" description={`${total} orders match`} />
        <CardBody>
          <form className="grid gap-3 sm:grid-cols-[1fr_12rem_12rem_auto] sm:items-end" method="get">
            <label className="space-y-1.5 text-sm font-medium text-ink-800">
              Search
              <input
                name="q"
                type="search"
                defaultValue={params.q}
                placeholder="Order number, name or email"
                className="h-11 w-full rounded-lg border border-sand-300 bg-white px-3.5 text-sm text-ink-900"
              />
            </label>
            <label className="space-y-1.5 text-sm font-medium text-ink-800">
              Status
              <select name="status" defaultValue={status ?? ""} className="h-11 w-full rounded-lg border border-sand-300 bg-white px-3 text-sm">
                <option value="">All</option>
                {ORDER_STATUSES.map((value) => <option key={value} value={value}>{ORDER_STATUS_LABEL[value]}</option>)}
              </select>
            </label>
            <label className="space-y-1.5 text-sm font-medium text-ink-800">
              Payment
              <select name="paymentStatus" defaultValue={paymentStatus ?? ""} className="h-11 w-full rounded-lg border border-sand-300 bg-white px-3 text-sm">
                <option value="">All</option>
                {PAYMENT_STATUSES.map((value) => <option key={value} value={value}>{value}</option>)}
              </select>
            </label>
            <Button type="submit">Apply</Button>
          </form>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Order list" />
        <CardBody className="p-0">
          {orders.length ? (
            <Table caption="Orders" minWidth="56rem">
              <thead>
                <tr>
                  <Th>Order</Th><Th>Customer</Th><Th align="right">Items</Th>
                  <Th>Payment</Th><Th>Status</Th><Th align="right">Total</Th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <Td>
                      <Link href={`/admin/orders/${order.id}`} className="font-medium text-forest-800 underline-offset-4 hover:underline">
                        {order.orderNumber}
                      </Link>
                      <span className="block text-[0.7rem] text-ink-400">{new Date(order.createdAt).toLocaleString("en-IN")}</span>
                    </Td>
                    <Td>
                      <span className="block text-sm">{order.user.name}</span>
                      <span className="block text-xs text-ink-400">{order.user.email}</span>
                    </Td>
                    <Td align="right">{order._count.items}</Td>
                    <Td><Badge tone={order.paymentStatus === "PAID" ? "success" : order.paymentStatus === "FAILED" ? "danger" : "neutral"}>{order.paymentStatus}</Badge></Td>
                    <Td><Badge tone={order.status === "FULFILLED" ? "success" : order.status === "CANCELLED" || order.status === "EXPIRED" ? "neutral" : "warning"}>{ORDER_STATUS_LABEL[order.status] ?? order.status}</Badge></Td>
                    <Td align="right">{formatPrice(order.totalMinor, order.currency)}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <EmptyState title="No orders match" description="Change the filters. Orders appear here after a checkout." />
          )}
        </CardBody>
      </Card>

      {pages > 1 ? (
        <div className="flex items-center justify-between text-sm text-ink-500">
          <span>Page {page} of {pages}</span>
          <div className="flex gap-2">
            {page > 1 ? <Link href={query(page - 1)} className="rounded-md border border-sand-200 bg-white px-3 py-1.5 hover:bg-sand-100">Previous</Link> : null}
            {page < pages ? <Link href={query(page + 1)} className="rounded-md border border-sand-200 bg-white px-3 py-1.5 hover:bg-sand-100">Next</Link> : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
