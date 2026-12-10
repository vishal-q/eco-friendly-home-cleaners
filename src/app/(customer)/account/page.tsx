import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  LifeBuoy,
  MapPin,
  Package,
  Repeat,
  UserRound,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { buttonStyles } from "@/components/ui/button";
import { ReorderButton } from "@/components/orders/reorder-button";
import { requirePageUser } from "@/lib/auth/page-guards";
import { prisma } from "@/db/prisma";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Your account" };

const cards = [
  { href: "/account/orders", label: "Orders", icon: Package, hint: "Track and reorder" },
  { href: "/account/subscriptions", label: "Subscriptions", icon: Repeat, hint: "Pause, skip or cancel" },
  { href: "/account/addresses", label: "Addresses", icon: MapPin, hint: "Delivery details" },
  { href: "/account/support", label: "Support", icon: LifeBuoy, hint: "Tickets and replies" },
  { href: "/account/profile", label: "Profile", icon: UserRound, hint: "Name and sign-in" },
];

export default async function AccountOverviewPage() {
  const user = await requirePageUser("/account");

  const [openOrders, activeSubscriptions, openTickets, recentOrders] = await Promise.all([
    prisma.order.count({
      where: { userId: user.id, status: { in: ["PENDING", "CONFIRMED"] } },
    }),
    prisma.subscription.count({ where: { userId: user.id, status: "ACTIVE" } }),
    prisma.ticket.count({ where: { userId: user.id, status: { in: ["OPEN", "PENDING_CUSTOMER"] } } }),
    prisma.order.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 3,
      include: { items: { take: 3 } },
    }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Customer area"
        title={`Hello, ${user.name ?? "there"}`}
        description="Orders, refills and support in one place."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Open orders", value: openOrders },
          { label: "Active subscriptions", value: activeSubscriptions },
          { label: "Open tickets", value: openTickets },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardBody className="space-y-1">
              <p className="text-xs uppercase tracking-[0.14em] text-ink-400">
                {stat.label}
              </p>
              <p className="font-display text-3xl text-forest-950">{stat.value}</p>
            </CardBody>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader
          title="Buy again"
          description="Your last orders. Reorder adds the available items at today's prices."
          action={
            <Link
              href="/account/orders"
              className="text-sm text-forest-800 underline underline-offset-4"
            >
              All orders
            </Link>
          }
        />
        <CardBody>
          {recentOrders.length ? (
            <ul className="divide-y divide-sand-100">
              {recentOrders.map((order) => (
                <li
                  key={order.id}
                  className="flex flex-wrap items-center gap-3 py-3 text-sm"
                >
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/account/orders/${order.id}`}
                      className="font-medium text-ink-900 link-underline"
                    >
                      {order.orderNumber}
                    </Link>
                    <p className="truncate text-xs text-ink-500">
                      {order.items
                        .map((item) => `${item.quantity} × ${item.nameSnapshot}`)
                        .join(", ")}
                    </p>
                  </div>
                  <span className="text-ink-600">
                    {formatPrice(order.totalMinor, order.currency)}
                  </span>
                  <ReorderButton orderId={order.id} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-500">
              No orders yet. Your first order can be reordered here.
            </p>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Where to go" />
        <CardBody>
          <ul className="grid gap-2 sm:grid-cols-2">
            {cards.map((card) => {
              const Icon = card.icon;
              return (
                <li key={card.href}>
                  <Link
                    href={card.href}
                    className="flex items-center gap-3 rounded-lg border border-sand-200 px-3.5 py-3 transition-colors hover:border-forest-300 hover:bg-forest-50/40"
                  >
                    <span className="grid size-9 place-items-center rounded-full bg-forest-50 text-forest-700">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-ink-900">
                        {card.label}
                      </span>
                      <span className="block text-xs text-ink-500">
                        {card.hint}
                      </span>
                    </span>
                    <ArrowRight
                      className="ml-auto size-4 text-ink-300"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </CardBody>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Link href="/products" className={buttonStyles({})}>
          Continue shopping
        </Link>
        <Link
          href="/how-it-works"
          className={buttonStyles({ variant: "outline" })}
        >
          Preparation steps
        </Link>
      </div>
    </div>
  );
}
