import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, Clock, Headphones, ShieldAlert } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/admin/stat-card";
import { Alert } from "@/components/ui/alert";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { buttonStyles } from "@/components/ui/button";

export const metadata: Metadata = { title: "Support desk" };

export default function SupportDeskPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Support Agent"
        title="Support desk"
        description="Your queue, safety flags and the tickets waiting on a customer."
        action={
          <Link href="/support-desk/tickets" className={buttonStyles({ size: "md" })}>
            Open ticket queue
          </Link>
        }
      />

      <Alert tone="note" title="The queue is empty">
        Tickets arrive with the support API. No ticket, customer or order record
        exists in this build.
      </Alert>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Assigned to me" value="0" hint="No tickets" icon={<Headphones className="size-4" />} />
        <StatCard label="Awaiting customer" value="0" hint="No tickets" icon={<Clock className="size-4" />} />
        <StatCard label="Safety flagged" value="0" hint="Needs QA sign-off" icon={<ShieldAlert className="size-4" />} tone="danger" />
        <StatCard label="Unassigned" value="0" hint="No tickets" icon={<AlertTriangle className="size-4" />} tone="warning" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader title="Priority queue" description="Oldest unanswered ticket first." />
          <CardBody>
            <EmptyState
              icon={<Headphones className="size-5" aria-hidden="true" />}
              title="Nothing waiting"
              description="When a customer writes in, the ticket appears here with its category, order and safety flag."
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="How the queue works" />
          <CardBody>
            <ul className="space-y-2 text-sm text-ink-600">
              {[
                "Safety-flagged tickets go to the top and cannot be closed by an agent.",
                "Internal notes stay on the server and are never sent to the customer.",
                "Every status change is written to the audit log.",
                "Reply targets are set by the support lead, not by this page.",
              ].map((item) => (
                <li
                  key={item}
                  className="rounded-md border border-sand-200 bg-sand-50/60 px-3 py-2"
                >
                  {item}
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
