import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { TicketList } from "@/components/support/ticket-list";

export const metadata: Metadata = { title: "Support tickets" };

export default function AccountSupportPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Customer area"
        title="Support tickets"
        description="Your messages, replies and any safety report, in one thread."
      />
      <TicketList />
    </div>
  );
}
