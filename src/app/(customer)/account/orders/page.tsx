import type { Metadata } from "next";
import Link from "next/link";
import { Package } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { Table, Td, Th } from "@/components/ui/table";
import { buttonStyles } from "@/components/ui/button";
import { ReorderButton } from "@/components/orders/reorder-button";
import { requirePageUser } from "@/lib/auth/page-guards";
import { prisma } from "@/db/prisma";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Your orders" };

export default async function OrdersPage() {
  const user = await requirePageUser("/account/orders");

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { _count: { select: { items: true } } },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Customer area"
        title="Orders"
        description="Every order, with its status and total. Reorder in one step."
      />

      {orders.length ? (
        <Card>
          <CardHeader title="Order history" description={`${orders.length} orders`} />
          <CardBody className="p-0">
            <Table caption="Your orders" minWidth="48rem">
              <thead>
                <tr>
                  <Th>Order</Th>
                  <Th>Date</Th>
                  <Th>Items</Th>
                  <Th>Status</Th>
                  <Th>Payment</Th>
                  <Th align="right">Total</Th>
                  <Th align="right">Actions</Th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <Td className="font-medium text-ink-900">
                      <Link href={`/account/orders/${order.id}`} className="link-underline">
                        {order.orderNumber}
                      </Link>
                    </Td>
                    <Td>{order.createdAt.toLocaleDateString("en-GB")}</Td>
                    <Td>{order._count.items}</Td>
                    <Td>
                      <Badge tone={order.status === "PENDING" ? "warning" : "info"}>
                        {order.status}
                      </Badge>
                    </Td>
                    <Td>
                      <Badge tone={order.paymentStatus === "PAID" ? "success" : "neutral"}>
                        {order.paymentStatus}
                      </Badge>
                    </Td>
                    <Td align="right">{formatPrice(order.totalMinor, order.currency)}</Td>
                    <Td align="right">
                      <ReorderButton orderId={order.id} />
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </CardBody>
        </Card>
      ) : (
        <EmptyState
          icon={<Package className="size-5" aria-hidden="true" />}
          title="No orders yet"
          description="When you place an order it appears here with its status and total."
          action={
            <Link href="/products" className={buttonStyles({})}>
              Browse products
            </Link>
          }
        />
      )}

      <p className="text-xs text-ink-500">
        Reorder adds the available items to your bag at today&apos;s prices. An
        unavailable item is reported and not added.
      </p>
    </div>
  );
}
