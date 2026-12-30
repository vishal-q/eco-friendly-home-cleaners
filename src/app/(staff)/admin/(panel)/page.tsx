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
  ShieldCheck,
  Clock,
  CheckCircle2,
  AlertCircle,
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

const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function getInitials(name: string) {
  return name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
}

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
    allUsers,
  ] = await Promise.all([
    prisma.order.aggregate({ _sum: { totalMinor: true }, where: { paymentStatus: "PAID" } }),
    prisma.order.count(),
    prisma.product.count({ where: { deletedAt: null } }),
    prisma.user.count({ where: { deletedAt: null, roles: { some: { role: { name: "CUSTOMER" } } } } }),
    prisma.product.count({ where: { status: "ACTIVE", deletedAt: null } }),
    prisma.order.count({ where: { status: { in: ["PENDING", "CONFIRMED"] } } }),
    prisma.product.count({ where: { deletedAt: null, stockQuantity: { lte: 5 } } }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { user: { select: { name: true, email: true } } },
    }),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      where: { deletedAt: null, roles: { some: { role: { name: "CUSTOMER" } } } },
      select: { id: true, name: true, email: true, createdAt: true, emailVerifiedAt: true },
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
    prisma.user.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: {
        id: true, name: true, email: true, status: true, createdAt: true,
        emailVerifiedAt: true, mfaEnabled: true,
        roles: { select: { role: { select: { name: true } } } },
      },
    }),
  ]);

  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(since);
    date.setMonth(since.getMonth() + index);
    return { key: `${date.getFullYear()}-${date.getMonth()}`, label: monthNames[date.getMonth()], total: 0 };
  });
  for (const order of paidOrders) {
    const key = `${order.createdAt.getFullYear()}-${order.createdAt.getMonth()}`;
    const bucket = months.find((m) => m.key === key);
    if (bucket) bucket.total += order.totalMinor;
  }
  const peak = Math.max(...months.map((m) => m.total), 1);
  const totalRevenueMinor = revenue._sum.totalMinor ?? 0;

  const roleColors: Record<string, string> = {
    ADMIN: "bg-clay-600 text-white",
    SUPPORT_AGENT: "bg-info-700/90 text-white",
    PRODUCT_CONTENT_MANAGER: "bg-forest-700 text-sand-50",
    QA_REGULATORY: "bg-warning-700/90 text-white",
    EDITOR: "bg-forest-500 text-sand-50",
    CUSTOMER: "bg-sand-200 text-ink-700",
  };

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Administrator"
        title="Dashboard"
        description="Live data from the store database."
        action={
          <Link href="/admin/orders" className={buttonStyles({ variant: "primary", size: "sm" })}>
            Open orders <ArrowRight className="size-3.5" />
          </Link>
        }
      />

      {/* ── STAT CARDS ───────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total revenue" value={formatPrice(totalRevenueMinor)} hint="Paid orders only" icon={<IndianRupee className="size-4" />} />
        <StatCard label="Total orders" value={String(orderCount)} hint={`${pendingOrders} pending`} icon={<ShoppingBag className="size-4" />} tone={pendingOrders > 0 ? "warning" : "default"} />
        <StatCard label="Products" value={String(productCount)} hint={`${activeProducts} active`} icon={<Boxes className="size-4" />} />
        <StatCard label="Customers" value={String(customerCount)} hint="Registered accounts" icon={<Users className="size-4" />} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active products" value={String(activeProducts)} icon={<TrendingUp className="size-4" />} />
        <StatCard label="Pending orders" value={String(pendingOrders)} hint="Need action" icon={<ShoppingBag className="size-4" />} tone={pendingOrders ? "warning" : "default"} />
        <StatCard label="Low stock" value={String(lowStock)} hint="≤ 5 units" icon={<PackageX className="size-4" />} tone={lowStock ? "warning" : "default"} />
        <StatCard label="Avg order" value={paidOrders.length ? formatPrice(Math.round(totalRevenueMinor / paidOrders.length)) : "—"} hint="Paid orders (6 mo)" icon={<IndianRupee className="size-4" />} />
      </div>

      {/* ── REVENUE CHART + TOP PRODUCTS ─────────── */}
      <div className="grid gap-5 lg:grid-cols-[1.65fr_1fr]">
        <Card>
          <CardHeader title="Revenue — last 6 months" description="Paid orders grouped by month." />
          <CardBody>
            <div className="flex h-44 items-end gap-2.5" role="img" aria-label="Monthly revenue bar chart">
              {months.map((month) => (
                <div key={month.key} className="flex flex-1 flex-col items-center gap-1.5">
                  {month.total ? (
                    <span className="text-[0.6rem] font-medium text-ink-400">{formatPrice(month.total)}</span>
                  ) : <span />}
                  <div className="flex w-full flex-1 items-end">
                    <div
                      className="w-full rounded-t-xl bg-gradient-to-t from-forest-900 to-forest-500 transition-[height] duration-500"
                      style={{ height: `${Math.max((month.total / peak) * 100, month.total ? 8 : 2)}%`, opacity: month.total ? 1 : 0.15 }}
                      title={`${month.label}: ${formatPrice(month.total)}`}
                    />
                  </div>
                  <span className="text-[0.72rem] font-medium text-ink-400">{month.label}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-1 gap-3 border-t border-sand-100 pt-4 text-center sm:grid-cols-3">
              <div className="rounded-xl bg-sand-50 px-3 py-2.5">
                <p className="text-[0.62rem] uppercase tracking-[0.14em] text-ink-400">6-mo revenue</p>
                <p className="mt-1 font-display text-xl text-forest-950">{formatPrice(months.reduce((s, m) => s + m.total, 0))}</p>
              </div>
              <div className="rounded-xl bg-sand-50 px-3 py-2.5">
                <p className="text-[0.62rem] uppercase tracking-[0.14em] text-ink-400">Paid orders</p>
                <p className="mt-1 font-display text-xl text-forest-950">{paidOrders.length}</p>
              </div>
              <div className="rounded-xl bg-sand-50 px-3 py-2.5">
                <p className="text-[0.62rem] uppercase tracking-[0.14em] text-ink-400">Best month</p>
                <p className="mt-1 font-display text-xl text-forest-950">
                  {months.reduce((best, m) => (m.total > best.total ? m : best), months[0]).label}
                </p>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Top products" description="By units sold." />
          <CardBody className="space-y-3">
            {topProducts.length ? (
              topProducts.map((row, i) => (
                <div key={row.nameSnapshot} className="flex items-center gap-3 rounded-xl p-2 hover:bg-sand-50">
                  <span className="grid size-7 place-items-center rounded-lg bg-forest-50 text-[0.7rem] font-bold text-forest-700">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink-800">{row.nameSnapshot}</p>
                    <p className="text-xs text-ink-400">{row._sum.quantity ?? 0} units</p>
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-forest-700">
                    {formatPrice(row._sum.lineTotalMinor ?? 0)}
                  </span>
                </div>
              ))
            ) : (
              <p className="py-6 text-center text-sm text-ink-400">No sales yet.</p>
            )}
          </CardBody>
        </Card>
      </div>

      {/* ── ALL USERS TABLE ────────────────────────── */}
      <Card>
        <CardHeader
          title="All accounts"
          description={`${allUsers.length} most recent users — customers, staff and admins`}
          action={
            <Link href="/admin/users" className={buttonStyles({ variant: "outline", size: "sm" })}>
              Manage roles <ArrowRight className="size-3.5" />
            </Link>
          }
        />
        <CardBody className="p-0">
          <Table caption="All accounts" minWidth="52rem">
            <thead>
              <tr>
                <Th>User</Th>
                <Th>Role</Th>
                <Th>Status</Th>
                <Th>Email verified</Th>
                <Th>MFA</Th>
                <Th>Joined</Th>
              </tr>
            </thead>
            <tbody>
              {allUsers.map((u) => {
                const topRole = u.roles[0]?.role.name ?? "—";
                return (
                  <tr key={u.id}>
                    <Td>
                      <div className="flex items-center gap-2.5">
                        <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-forest-700 to-forest-500 text-[0.65rem] font-bold text-sand-50 shadow-soft shrink-0">
                          {getInitials(u.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-ink-900">{u.name}</p>
                          <p className="truncate text-xs text-ink-400">{u.email}</p>
                        </div>
                      </div>
                    </Td>
                    <Td>
                      <span className={`inline-flex rounded-lg px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.1em] ${roleColors[topRole] ?? "bg-sand-100 text-ink-600"}`}>
                        {topRole.replace(/_/g, " ")}
                      </span>
                    </Td>
                    <Td>
                      <span className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[0.68rem] font-semibold ${u.status === "ACTIVE" ? "bg-success-50 text-success-700" : "bg-danger-50 text-danger-600"}`}>
                        {u.status === "ACTIVE"
                          ? <CheckCircle2 className="size-3" aria-hidden="true" />
                          : <AlertCircle className="size-3" aria-hidden="true" />}
                        {u.status}
                      </span>
                    </Td>
                    <Td>
                      {u.emailVerifiedAt ? (
                        <span className="inline-flex items-center gap-1 text-[0.72rem] text-success-700">
                          <CheckCircle2 className="size-3" aria-hidden="true" /> Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[0.72rem] text-warning-700">
                          <Clock className="size-3" aria-hidden="true" /> Pending
                        </span>
                      )}
                    </Td>
                    <Td>
                      {u.mfaEnabled ? (
                        <span className="inline-flex items-center gap-1 text-[0.72rem] text-success-700">
                          <ShieldCheck className="size-3" aria-hidden="true" /> On
                        </span>
                      ) : (
                        <span className="text-[0.72rem] text-ink-400">Off</span>
                      )}
                    </Td>
                    <Td className="text-xs text-ink-400">
                      {new Date(u.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </CardBody>
      </Card>

      {/* ── RECENT ORDERS + RECENT CUSTOMERS ────── */}
      <div className="grid gap-5 lg:grid-cols-[1.65fr_1fr]">
        <Card>
          <CardHeader
            title="Recent orders"
            action={
              <Link href="/admin/orders" className={buttonStyles({ variant: "text", size: "sm" })}>
                All orders <ArrowRight className="size-3.5" />
              </Link>
            }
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
                        <Link href={`/admin/orders/${order.id}`} className="font-semibold text-forest-800 hover:underline underline-offset-4">
                          {order.orderNumber}
                        </Link>
                        <span className="block text-[0.7rem] text-ink-400">
                          {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                        </span>
                      </Td>
                      <Td>
                        <p className="text-sm text-ink-700">{order.user.name}</p>
                        <p className="text-xs text-ink-400">{order.user.email}</p>
                      </Td>
                      <Td>
                        <Badge tone={
                          order.status === "FULFILLED" ? "success"
                          : order.status === "CANCELLED" ? "danger"
                          : "warning"
                        }>
                          {ORDER_STATUS_LABEL[order.status] ?? order.status}
                        </Badge>
                      </Td>
                      <Td align="right" className="font-semibold text-forest-950">
                        {formatPrice(order.totalMinor, order.currency)}
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            ) : (
              <EmptyState title="No orders yet" description="Orders appear after a customer checks out." />
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="New customers"
            action={
              <Link href="/admin/customers" className={buttonStyles({ variant: "text", size: "sm" })}>
                All <ArrowRight className="size-3.5" />
              </Link>
            }
          />
          <CardBody className="divide-y divide-sand-100 p-0">
            {recentCustomers.length ? (
              recentCustomers.map((c) => (
                <Link
                  key={c.id}
                  href={`/admin/customers/${c.id}`}
                  className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-sand-50"
                >
                  <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-forest-700 to-forest-400 text-[0.65rem] font-bold text-sand-50 shadow-soft shrink-0">
                    {getInitials(c.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink-800">{c.name}</p>
                    <p className="truncate text-xs text-ink-400">{c.email}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[0.68rem] text-ink-400">
                      {new Date(c.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                    </p>
                    {c.emailVerifiedAt ? (
                      <span className="text-[0.65rem] text-success-700">✓ Verified</span>
                    ) : (
                      <span className="text-[0.65rem] text-warning-700">Pending</span>
                    )}
                  </div>
                </Link>
              ))
            ) : (
              <p className="px-5 py-10 text-center text-sm text-ink-400">No customers yet.</p>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
