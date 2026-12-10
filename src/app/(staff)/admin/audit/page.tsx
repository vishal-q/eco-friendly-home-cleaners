import type { Metadata } from "next";
import { ScrollText } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { Select } from "@/components/ui/input";
import { Table, Td, Th } from "@/components/ui/table";

export const metadata: Metadata = { title: "Audit log" };

export default function AdminAuditPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Compliance"
        title="Audit log"
        description="Who changed what, when. Append-only and readable by Admin and QA."
      />

      <Alert tone="note" title="No audit entries yet">
        The log is written by staff actions. No staff action has run in this
        build, so the table is empty by design.
      </Alert>

      <Card>
        <CardHeader title="Filter" description="Filtering runs on the server once the log exists." />
        <CardBody className="grid gap-3 sm:grid-cols-3">
          <Select label="Action type" name="action" disabled>
            <option>All actions</option>
            <option>Role change</option>
            <option>Product publish</option>
            <option>Batch sign-off</option>
            <option>Refund</option>
          </Select>
          <Select label="Actor" name="actor" disabled>
            <option>Anyone</option>
          </Select>
          <Select label="Period" name="period" disabled>
            <option>Last 30 days</option>
          </Select>
        </CardBody>
      </Card>

      <EmptyState
        icon={<ScrollText className="size-5" aria-hidden="true" />}
        title="No entries"
        description="Each row will hold the actor, the action, the affected record, a before and after summary, the IP address and the request id."
      />

      <Card>
        <CardHeader title="Row format" description="Columns the log will expose." />
        <CardBody className="p-0">
          <Table caption="Audit log column format" minWidth="42rem">
            <thead>
              <tr>
                <Th>Time</Th>
                <Th>Actor</Th>
                <Th>Action</Th>
                <Th>Record</Th>
                <Th>Change</Th>
                <Th>Request</Th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <Td colSpan={6} className="py-6 text-center text-xs text-ink-400">
                  No rows
                </Td>
              </tr>
            </tbody>
          </Table>
        </CardBody>
      </Card>
    </div>
  );
}
