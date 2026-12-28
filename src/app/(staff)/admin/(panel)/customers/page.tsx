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

export const metadata: Metadata = { title: "Customers" };

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  const customers = await prisma.user.findMany({
    where: {
      deletedAt: null,
      roles: { some: { role: { name: "CUSTOMER" } } },
      ...(q ? { OR: [{ email: { contains: q } }, { name: { contains: q } }] } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      status: true,
      createdAt: true,
      orders: { select: { totalMinor: true, paymentStatus: true, currency: true } },
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Commerce"
        title="Customers"
        description="Customer accounts only. No password hash, token or MFA secret is read by this page."
      />

      <Card>
        <CardHeader title="Find a customer" description={`${customers.length} accounts shown`} />
        <CardBody>
          <form method="get" className="flex flex-wrap items-end gap-2">
            <label className="space-y-1.5 text-sm font-medium text-ink-800">
              Search
              <input name="q" type="search" defaultValue={q} placeholder="Name or email" className="h-11 w-full rounded-lg border border-sand-300 bg-white px-3.5 text-sm sm:w-72" />
            </label>
            <Button type="submit">Search</Button>
          </form>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Customer list" />
        <CardBody className="p-0">
          {customers.length ? (
            <Table caption="Customers" minWidth="52rem">
              <thead>
                <tr><Th>Customer</Th><Th align="right">Orders</Th><Th align="right">Spend</Th><Th>Status</Th><Th>Joined</Th></tr>
              </thead>
              <tbody>
                {customers.map((customer) => {
                  const paid = customer.orders.filter((order) => order.paymentStatus === "PAID");
                  const spend = paid.reduce((sum, order) => sum + order.totalMinor, 0);
                  return (
                    <tr key={customer.id}>
                      <Td>
                        <Link href={`/admin/customers/${customer.id}`} className="font-medium text-forest-800 underline-offset-4 hover:underline">{customer.name}</Link>
                        <span className="block text-xs text-ink-400">{customer.email}</span>
                      </Td>
                      <Td align="right">{customer.orders.length}</Td>
                      <Td align="right">{formatPrice(spend, paid[0]?.currency ?? "GBP")}</Td>
                      <Td><Badge tone={customer.status === "ACTIVE" ? "success" : "danger"}>{customer.status}</Badge></Td>
                      <Td className="text-xs text-ink-500">{new Date(customer.createdAt).toLocaleDateString("en-IN")}</Td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          ) : (
            <EmptyState title="No customers" description={q ? "No account matches that search." : "Customer accounts appear here after sign-up."} />
          )}
        </CardBody>
      </Card>
    </div>
  );
}
