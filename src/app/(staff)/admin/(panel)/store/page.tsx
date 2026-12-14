import type { Metadata } from "next";
import { prisma } from "@/db/prisma";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/table";

export const metadata: Metadata = { title: "Store settings" };

function configured(value: string | undefined) {
  return Boolean(value && value.trim().length > 0);
}

export default async function AdminStoreSettingsPage() {
  const integrations = await prisma.integrationConfig.findMany({ orderBy: { key: "asc" } });
  const currencyRows = await prisma.productVariant.findMany({
    distinct: ["currency"],
    select: { currency: true },
  });

  const rows = [
    { key: "Store name", value: process.env.APP_NAME ?? "Not set", source: "APP_NAME" },
    { key: "Public URL", value: process.env.APP_URL ?? "Not set", source: "APP_URL" },
    { key: "Currency", value: currencyRows.map((row) => row.currency).join(", ") || "No product variant yet", source: "product_variants.currency" },
    { key: "Session lifetime", value: `${process.env.SESSION_TTL_HOURS ?? "720"} hours`, source: "SESSION_TTL_HOURS" },
    { key: "Payments", value: configured(process.env.RAZORPAY_KEY_ID) && configured(process.env.RAZORPAY_KEY_SECRET) ? "Razorpay keys present" : "Not connected", source: "RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET" },
    { key: "Email provider", value: process.env.EMAIL_PROVIDER ?? "console", source: "EMAIL_PROVIDER" },
    { key: "Object storage", value: process.env.STORAGE_PROVIDER ?? "local", source: "STORAGE_PROVIDER" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration"
        title="Store settings"
        description="Values the application reads at runtime. Only settings with a real backend are shown."
      />

      <Alert tone="note" title="Settings come from environment variables">
        This project has no settings table, because a value written to a table would not change the
        storefront. Change these values in the Vercel project settings and redeploy. Secret values
        stay on the server and are shown here as present or absent, never in full.
      </Alert>

      <Card>
        <CardHeader title="Current configuration" description="Read from the running server." />
        <CardBody className="p-0">
          <Table caption="Current configuration" minWidth="40rem">
            <thead>
              <tr><Th>Setting</Th><Th>Value</Th><Th>Source</Th></tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key}>
                  <Td className="font-medium text-ink-900">{row.key}</Td>
                  <Td>{row.value}</Td>
                  <Td className="font-mono text-xs text-ink-400">{row.source}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Integrations" description="Stored in integration_configs. Non-secret fields only." />
        <CardBody className="p-0">
          {integrations.length ? (
            <Table caption="Integrations" minWidth="34rem">
              <thead>
                <tr><Th>Key</Th><Th>Provider</Th><Th>Status</Th><Th>Updated</Th></tr>
              </thead>
              <tbody>
                {integrations.map((row) => (
                  <tr key={row.id}>
                    <Td className="font-mono text-xs">{row.key}</Td>
                    <Td>{row.provider}</Td>
                    <Td>
                      <Badge tone={row.status === "CONNECTED" ? "success" : "neutral"}>{row.status}</Badge>
                    </Td>
                    <Td className="text-xs text-ink-500">{new Date(row.updatedAt).toLocaleString("en-IN")}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <p className="px-5 py-8 text-center text-sm text-ink-500">
              No integration has been configured. Connect payment, email or storage keys in the environment.
            </p>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
