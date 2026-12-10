import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { TicketThread } from "@/components/support/ticket-thread";

export const metadata: Metadata = { title: "Ticket thread" };

export default async function StaffTicketThreadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <div className="space-y-6">
      <Link
        href="/support-desk/tickets"
        className="inline-flex items-center gap-1.5 text-sm text-ink-600 hover:text-forest-900"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to queue
      </Link>
      <PageHeader eyebrow="Support" title="Ticket thread" />
      <TicketThread ticketId={id} isStaff={true} />
    </div>
  );
}
