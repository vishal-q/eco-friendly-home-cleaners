import type { Metadata } from "next";
import { TrendingDown } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Complaint trends" };

const categories = [
  "Product did not work as expected",
  "Damaged or unreadable label",
  "Packaging damaged in transit",
  "Reaction or safety concern",
  "Wrong item received",
  "Preparation steps unclear",
];

export default function QaComplaintsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Quality signals"
        title="Complaint trends"
        description="Counts by category and batch, so a pattern is visible early."
      />

      <Alert tone="note" title="No complaint data">
        Trends need support tickets with a batch code. The trend view is empty
        until tickets exist. No figure is estimated on this page.
      </Alert>

      <EmptyState
        icon={<TrendingDown className="size-5" aria-hidden="true" />}
        title="No complaints recorded"
        description="When reports arrive, this page groups them by category, product and batch, and marks any batch with an unusual count for review."
      />

      <Card>
        <CardHeader
          title="Categories in the support form"
          description="Fixed list so counts stay comparable."
          action={<Badge tone="sand">No counts</Badge>}
        />
        <CardBody>
          <ul className="grid gap-2 sm:grid-cols-2">
            {categories.map((category) => (
              <li
                key={category}
                className="flex items-center justify-between gap-3 rounded-md border border-sand-200 bg-sand-50/60 px-3 py-2 text-sm text-ink-700"
              >
                {category}
                <span className="text-xs text-ink-400">—</span>
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>
    </div>
  );
}
