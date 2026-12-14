import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { AnalyticsDashboard } from "@/components/admin/analytics-dashboard";

export const metadata: Metadata = { title: "Analytics" };

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin"
        title="Analytics"
        description="Counts come from recorded events. Nothing is estimated."
      />
      <AnalyticsDashboard />
    </div>
  );
}
