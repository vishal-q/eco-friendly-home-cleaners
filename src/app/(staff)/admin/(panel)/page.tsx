import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  IndianRupee,
  PackageX,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";
import { prisma } from "@/db/prisma";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/admin/stat-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { Table, Td, Th } from "@/components/ui/table";
import { buttonStyles } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import { ORDER_STATUS_LABEL } from "@/lib/admin/constants";

export const metadata: Metadata = { title: "Admin dashboard" };

const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default async function AdminDashboardPage() {
  const since = new Date();
  since.setMonth(since.getMonth() - 5, 1);
  since.setHours(0, 0, 0, 0);

  const [
    revenue,
    orderCount,
    productCount,
    customerCount,
    activeProducts,
    pendingOrders,
    lowStock,
    recentOrders,
    recentCustomers,
    topProducts,
    paidOrders,
  ] = await Promise.all([
    prisma.order.aggregate({ _sum: { totalMinor: true }, where: { paymentStatus: "PAID" } }),
    prisma.order.count(),
    prisma.product.count({ where: { deletedAt: null } }),
    prisma.user.count({ where: { deletedAt: null, roles: { some: { role: { name: "CUSTOMER" } } } } }),
    prisma.product.count({ where: { status: "ACTIVE", deletedAt: null } }),
    prisma.order.count({ where: { status: { in: ["PENDING", "CONFIRMED"] } } }),
    prisma.product.count({
      where: { deletedAt: null, stockQuantity: { lte: 5 } },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { user: { select: { name: true, email: true } } },
    }),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      where: { deletedAt: null, roles: { some: { role: { name: "CUSTOMER" } } } },
      select: { id: true, name: true, email: true, createdAt: true },
    }),
    prisma.orderItem.groupBy({
      by: ["nameSnapshot"],
      _sum: { quantity: true, lineTotalMinor: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    }),
    prisma.order.findMany({
      where: { paymentStatus: "PAID", createdAt: { gte: since } },
      select: { createdAt: true, totalMinor: true },
    }),
  ]);

  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(since);
    date.setMonth(since.getMonth() + index);
    return { key: `${date.getFullYear()}-${date.getMonth()}`, label: monthNames[date.getMonth()], total: 0, orders: 0 };
  });
  for (const order of paidOrders) {
    const key = `${order.createdAt.getFullYear()}-${order.createdAt.getMonth()}`;
    const bucket = months.find((month) => month.key === key);
    if (bucket) {
      bucket.total += order.totalMinor;
      bucket.orders += 1;
    }
  }
  const peak = Math.max(...months.map((month) => month.total), 1);
  const totalRevenueMinor = revenue._sum.totalMinor ?? 0;
  const hasData = orderCount > 0 || productCount > 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administrator"
        title="Dashboard"
        description="Live figures from the store database. Every number below is a query result."
        action={
          <Link href="/admin/orders" className={buttonStyles({ variant: "primary", size: "sm" })}>
            Open orders
          </Link>
        }
      />

      {!hasData ? (
        <div className="rounded-xl border border-info-700/20 bg-info-50 px-4 py-3 text-sm text-info-700">
          The database has no orders or products yet. Cards show zero. Add a product in{" "}
          <Link href="/admin/products" className="underline underline-offset-4">Products</Link> to start.
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total revenue" value={formatPrice(totalRevenueMinor)} hint="Paid orders only" icon={<IndianRupee className="size-4" />} />
        <StatCard label="Total orders" value={String(orderCount)} hint={`${pendingOrders} pending or confirmed`} icon={<ShoppingBag className="size-4" />} />
        <StatCard label="Total products" value={String(productCount)} hint={`${activeProducts} active`} icon={<Boxes className="size-4" />} />
        <StatCard label="Total customers" value={String(customerCount)} hint="Accounts with the customer role" icon={<Users className="size-4" />} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active products" value={String(activeProducts)} hint="Visible on the storefront" icon={<TrendingUp className="size-4" />} />
        <StatCard label="Pending orders" value={String(pendingOrders)} hint="Need action" icon={<ShoppingBag className="size-4" />} tone={pendingOrders ? "warning" : "default"} />
        <StatCard label="Low stock" value={String(lowStock)} hint="5 units or fewer" icon={<PackageX className="size-4" />} tone={lowStock ? "warning" : "default"} />
        <StatCard label="Average order" value={orderCount ? formatPrice(Math.round(totalRevenueMinor / Math.max(paidOrders.length, 1))) : "—"} hint="Paid orders, six months" icon={<IndianRupee className="size-4" />} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader title="Revenue, last six months" description="Paid orders grouped by month. Scale starts at zero." />
          <CardBody>
            <div className="flex h-48 items-end gap-3" role="img" aria-label="Monthly revenue bar chart">
              {months.map((month) => (
                <div key={month.key} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-[0.65rem] font-medium text-ink-500">
                    {month.total ? formatPrice(month.total) : ""}
                  </span>
                  <div className="flex w-full flex-1 items-end">
                    <div
                      className="w-full rounded-t-md bg-gradient-to-t from-forest-800 to-forest-600 transition-[height]"
                      style={{ height: `${Math.max((month.total / peak) * 100, month.total ? 6 : 0)}%` }}
                      title={`${month.label}: ${formatPrice(month.total)}`}
                    />
                  </div>
                  <span className="text-xs text-ink-400">{month.label}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-1 gap-3 border-t border-sand-200 pt-3 text-center sm:grid-cols-3">
              <div>
                <p className="text-[0.65rem] uppercase tracking-[0.14em] text-ink-400">Six-month revenue</p>
                <p className="mt-1 font-display text-lg text-forest-950">{formatPrice(months.reduce((sum, month) => sum + month.total, 0))}</p>
              </div>
              <div>
                <p className="text-[0.65rem] uppercase tracking-[0.14em] text-ink-400">Paid orders</p>
                <p className="mt-1 font-display text-lg text-forest-950">{paidOrders.length}</p>
              </div>
              <div>
                <p className="text-[0.65rem] uppercase tracking-[0.14em] text-ink-400">Best month</p>
                <p className="mt-1 font-display text-lg text-forest-950">
                  {months.reduce((best, month) => (month.total > best.total ? month : best), months[0]).label}
                </p>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Top selling products" description="By units sold across all orders." />
          <CardBody className="space-y-3">
            {topProducts.length ? (
              topProducts.map((row, index) => (
                <div key={row.nameSnapshot} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-6 place-items-center rounded-full bg-forest-50 text-[0.7rem] font-semibold text-forest-800">{index + 1}</span>
                    <span className="text-sm text-ink-800">{row.nameSnapshot}</span>
                  </div>
                  <span className="text-xs text-ink-500">
                    {row._sum.quantity ?? 0} sold · {formatPrice(row._sum.lineTotalMinor ?? 0)}
                  </span>
                </div>
              ))
            ) : (
              <p className="py-6 text-center text-sm text-ink-500">No sales yet.</p>
            )}
          </CardBody>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader
            title="Recent orders"
            action={<Link href="/admin/orders" className={buttonStyles({ variant: "text", size: "sm" })}>All orders <ArrowRight className="size-3.5" /></Link>}
          />
          <CardBody className="p-0">
            {recentOrders.length ? (
              <Table caption="Recent orders" minWidth="36rem">
                <thead>
                  <tr><Th>Order</Th><Th>Customer</Th><Th>Status</Th><Th align="right">Total</Th></tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <Td>
                        <Link href={`/admin/orders/${order.id}`} className="font-medium text-forest-800 underline-offset-4 hover:underline">
                          {order.orderNumber}
                        </Link>
                        <span className="block text-[0.7rem] text-ink-400">{new Date(order.createdAt).toLocaleDateString("en-IN")}</span>
                      </Td>
                      <Td className="text-xs">{order.user.email}</Td>
                      <Td><Badge tone={order.status === "FULFILLED" ? "success" : order.status === "CANCELLED" ? "danger" : "warning"}>{ORDER_STATUS_LABEL[order.status] ?? order.status}</Badge></Td>
                      <Td align="right">{formatPrice(order.totalMinor, order.currency)}</Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            ) : (
              <EmptyState title="No orders yet" description="Orders appear here as soon as a customer checks out." />
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Recent customers" />
          <CardBody className="space-y-3">
            {recentCustomers.length ? (
              recentCustomers.map((customer) => (
                <Link key={customer.id} href={`/admin/customers/${customer.id}`} className="flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 hover:bg-sand-50">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink-800">{customer.name}</p>
                    <p className="truncate text-xs text-ink-400">{customer.email}</p>
                  </div>
                  <span className="shrink-0 text-[0.7rem] text-ink-400">{new Date(customer.createdAt).toLocaleDateString("en-IN")}</span>
                </Link>
              ))
            ) : (
              <p className="py-6 text-center text-sm text-ink-500">No customers yet.</p>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
