import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { SubscriptionManager } from "@/components/subscription/subscription-manager";

export const metadata: Metadata = { title: "Subscriptions" };

export default function SubscriptionsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Customer area"
        title="Subscriptions"
        description="Refills on a schedule. Pause, skip or cancel at any time."
      />

      <Alert tone="note" title="No automatic card charge">
        A due delivery becomes a normal unpaid order. You pay it on the order
        page. Automatic recurring charges are off until a recurring payment
        mandate is approved and configured.
      </Alert>

      <SubscriptionManager />
    </div>
  );
}
