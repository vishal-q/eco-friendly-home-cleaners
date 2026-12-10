import type { Metadata } from "next";
import Link from "next/link";
import { Boxes, Headphones, Repeat, ShoppingBag } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/admin/stat-card";
import { Alert } from "@/components/ui/alert";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/feedback";
import { buttonStyles } from "@/components/ui/button";

export const metadata: Metadata = { title: "Admin dashboard" };

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administrator"
        title="Dashboard"
        description="Store health, team queues and the actions that need an admin."
      />

      <Alert tone="note" title="No operational data">
        This build has no orders, customers or tickets, so every figure on this
        page shows a dash instead of an invented number.
      </Alert>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Orders today" value="—" hint="No data" icon={<ShoppingBag className="size-4" />} />
        <StatCard label="Active subscriptions" value="—" hint="No data" icon={<Repeat className="size-4" />} />
        <StatCard label="Open tickets" value="—" hint="No data" icon={<Headphones className="size-4" />} />
        <StatCard label="Products live" value="0" hint="Catalog not published" icon={<Boxes className="size-4" />} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader
            title="Order volume"
            description="Chart region. It stays empty until orders exist."
          />
          <CardBody>
            <div className="flex h-44 items-end gap-2" aria-hidden="true">
              {[32, 46, 38, 54, 42, 60, 48, 66, 52, 58, 44, 62].map(
                (height, index) => (
                  <Skeleton
                    key={index}
                    className="flex-1"
                    rounded="sm"
                  />
                ),
              )}
            </div>
            <p className="mt-3 text-xs text-ink-400">
              Placeholder bars show the chart frame only. No sales figure is
              implied.
            </p>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Needs attention" />
          <CardBody className="space-y-2">
            {[
              "No staff accounts exist yet",
              "Payment and email keys are not connected",
              "Product content is not approved",
              "Legal pages are drafts",
            ].map((item) => (
              <p
                key={item}
                className="rounded-md border border-warning-500/25 bg-warning-50 px-3 py-2 text-xs text-warning-700"
              >
                {item}
              </p>
            ))}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Admin shortcuts"
          description="Areas that only an administrator can open."
        />
        <CardBody className="flex flex-wrap gap-2">
          <Link href="/admin/users" className={buttonStyles({ variant: "outline", size: "sm" })}>
            Users and roles
          </Link>
          <Link href="/admin/store" className={buttonStyles({ variant: "outline", size: "sm" })}>
            Store settings
          </Link>
          <Link href="/admin/integrations" className={buttonStyles({ variant: "outline", size: "sm" })}>
            Integrations
          </Link>
          <Link href="/admin/audit" className={buttonStyles({ variant: "outline", size: "sm" })}>
            Audit log
          </Link>
        </CardBody>
      </Card>
    </div>
  );
}
