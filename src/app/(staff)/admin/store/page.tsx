import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Store settings" };

export default function AdminStorePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration"
        title="Store settings"
        description="Store identity, currency, tax display and contact details."
      />

      <Alert tone="note" title="Settings cannot be saved yet">
        These fields need a settings table and an audited update endpoint. They
        are disabled so no change is implied.
      </Alert>

      <Card>
        <CardHeader
          title="Store identity"
          description="Used on invoices, emails and policy pages."
        />
        <CardBody className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Trading name" name="store-name" placeholder="Not configured" disabled />
            <Input label="Legal entity" name="legal-name" placeholder="Not configured" disabled />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Support email" name="support-email" type="email" placeholder="Not configured" disabled />
            <Input label="Company address" name="company-address" placeholder="Not configured" disabled />
          </div>
          <Textarea
            label="Order confirmation note"
            name="confirmation-note"
            placeholder="Optional line shown in the confirmation email"
            disabled
            rows={3}
          />
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Commerce"
          description="Currency, tax display and delivery defaults."
        />
        <CardBody className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Select label="Currency" name="currency" disabled>
              <option>GBP</option>
            </Select>
            <Select label="Prices include tax" name="tax" disabled>
              <option>Not decided</option>
            </Select>
            <Select label="Default delivery" name="delivery" disabled>
              <option>Flat rate</option>
            </Select>
          </div>
          <p className="text-xs leading-relaxed text-ink-500">
            Currency and tax settings must match the trading country. That is an
            open business decision, so the controls stay inactive.
          </p>
          <Button disabled>Save settings</Button>
        </CardBody>
      </Card>
    </div>
  );
}
