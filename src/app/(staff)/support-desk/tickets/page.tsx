import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { TicketQueue } from "@/components/support/ticket-queue";

export const metadata: Metadata = { title: "Ticket queue" };

export default function TicketQueuePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Support"
        title="Ticket queue"
        description="Every customer request, with status, priority and assignment."
      />
      <TicketQueue />
    </div>
  );
}
