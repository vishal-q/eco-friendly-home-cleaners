import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardCheck, ClipboardList, ShieldAlert, TrendingDown } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/admin/stat-card";
import { Alert } from "@/components/ui/alert";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { buttonStyles } from "@/components/ui/button";

export const metadata: Metadata = { title: "QA and regulatory" };

export default function QaDashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="QA and Regulatory"
        title="Quality review"
        description="Batch instructions, safety complaints and the approval gate for publishing."
      />

      <Alert tone="warning" title="No approved content">
        No batch, instruction or safety report exists in this build. Nothing on
        this page is approved, and this view cannot approve anything yet.
      </Alert>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Awaiting sign-off" value="0" hint="No batches" icon={<ClipboardCheck className="size-4" />} />
        <StatCard label="Batches on record" value="0" hint="No production data" icon={<ClipboardList className="size-4" />} />
        <StatCard label="Open safety reports" value="0" hint="No tickets" icon={<ShieldAlert className="size-4" />} tone="danger" />
        <StatCard label="Reports this month" value="—" hint="No data" icon={<TrendingDown className="size-4" />} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader
            title="Approval queue"
            description="Instruction versions waiting for a quality decision."
          />
          <CardBody>
            <EmptyState
              icon={<ClipboardCheck className="size-5" aria-hidden="true" />}
              title="Nothing to review"
              description="When a content manager submits a batch instruction, it appears here with the full text and the previous version."
              action={
                <Link href="/qa/batches" className={buttonStyles({ variant: "outline" })}>
                  Open batch records
                </Link>
              }
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Where this role stops" />
          <CardBody>
            <ul className="space-y-2 text-sm text-ink-600">
              {[
                "QA can approve or reject an instruction version.",
                "QA can read the audit log, and cannot edit it.",
                "QA cannot change prices, content or user roles.",
                "A safety-flagged ticket needs QA sign-off before it can close.",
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
