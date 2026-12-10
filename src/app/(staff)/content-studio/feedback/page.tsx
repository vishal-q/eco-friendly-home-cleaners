import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { FeedbackModeration } from "@/components/admin/feedback-moderation";

export const metadata: Metadata = { title: "Feedback" };

export default function FeedbackPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Content"
        title="Customer feedback"
        description="Approve or reject reviews before they appear on product pages."
      />
      <FeedbackModeration />
    </div>
  );
}
