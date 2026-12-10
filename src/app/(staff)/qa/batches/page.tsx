import type { Metadata } from "next";
import { ClipboardList } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { Table, Td, Th } from "@/components/ui/table";

export const metadata: Metadata = { title: "Batches and instructions" };

export default function QaBatchesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Traceability"
        title="Batches and instructions"
        description="Each printed batch code maps to one approved instruction version."
      />

      <Alert tone="note" title="No batch records">
        Batch codes come from production. Until they are imported, this table has
        no rows and no QR code is printed.
      </Alert>

      <EmptyState
        icon={<ClipboardList className="size-5" aria-hidden="true" />}
        title="No batches"
        description="A batch record holds the printed code, the product variant, the production date, the best-before date and the approved instruction version."
      />

      <Card>
        <CardHeader
          title="Batch record fields"
          description="The data each QR code will resolve to."
        />
        <CardBody className="p-0">
          <Table caption="Batch record fields" minWidth="40rem">
            <thead>
              <tr>
                <Th>Field</Th>
                <Th>Purpose</Th>
                <Th>Owner</Th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Printed batch code", "Identifies the physical pack", "Operations"],
                ["Public code", "Random code used in the QR URL", "System"],
                ["Variant", "Links to the product and size", "Content"],
                ["Produced on / best before", "Traceability and shelf life", "Operations"],
                ["Instruction version", "The approved preparation text", "QA"],
                ["Sign-off", "Who approved it, and when", "QA"],
              ].map(([field, purpose, owner]) => (
                <tr key={field}>
                  <Td className="font-medium text-ink-900">{field}</Td>
                  <Td className="text-ink-600">{purpose}</Td>
                  <Td>{owner}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </CardBody>
      </Card>
    </div>
  );
}
