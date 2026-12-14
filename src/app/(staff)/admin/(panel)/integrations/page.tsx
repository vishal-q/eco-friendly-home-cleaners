import type { Metadata } from "next";
import { Plug } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { buttonStyles } from "@/components/ui/button";

export const metadata: Metadata = { title: "Integrations" };

const integrations = [
  {
    name: "Payments and subscriptions",
    vendor: "Stripe",
    purpose: "Hosted checkout, billing and refunds",
    keys: "STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET",
    status: "Not connected",
    tone: "warning" as const,
  },
  {
    name: "Transactional email",
    vendor: "Resend",
    purpose: "Verification, order and ticket email",
    keys: "RESEND_API_KEY, EMAIL_FROM",
    status: "Not connected",
    tone: "warning" as const,
  },
  {
    name: "File storage",
    vendor: "S3-compatible",
    purpose: "Product images and ticket attachments",
    keys: "S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY",
    status: "Local provider only",
    tone: "neutral" as const,
  },
  {
    name: "QR generation",
    vendor: "In application",
    purpose: "Printable batch codes",
    keys: "No key required",
    status: "Ready in code later",
    tone: "success" as const,
  },
  {
    name: "Analytics",
    vendor: "First-party",
    purpose: "Consent-gated event counts",
    keys: "No key required",
    status: "Planned",
    tone: "neutral" as const,
  },
];

export default function AdminIntegrationsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration"
        title="Integrations"
        description="External services, their state and the variables each one needs."
      />

      <Alert tone="warning" title="No integration is live">
        This page reads a static list. Key values are never shown here, only the
        variable names. Do not paste a secret into any field of this page.
      </Alert>

      <div className="grid gap-3">
        {integrations.map((item) => (
          <Card key={item.name}>
            <CardBody className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="grid size-9 place-items-center rounded-full bg-forest-50 text-forest-700">
                  <Plug className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink-900">
                    {item.name}{" "}
                    <span className="font-normal text-ink-400">
                      · {item.vendor}
                    </span>
                  </p>
                  <p className="mt-0.5 text-sm text-ink-600">{item.purpose}</p>
                  <p className="mt-1.5 font-mono text-[0.7rem] text-ink-400">
                    {item.keys}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone={item.tone}>{item.status}</Badge>
                <button
                  type="button"
                  disabled
                  className={buttonStyles({
                    variant: "outline",
                    size: "sm",
                    className: "opacity-50",
                  })}
                >
                  Configure
                </button>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader title="How keys are handled" />
        <CardBody>
          <ul className="space-y-2 text-sm text-ink-600">
            {[
              "Keys live in environment variables, never in the database or the browser.",
              "Only NEXT_PUBLIC_ variables reach the client, and they hold no secrets.",
              "A key that is pasted into a chat or a ticket is treated as compromised and rotated.",
              "Production keys are stored in the hosting platform secret store.",
            ].map((item) => (
              <li
                key={item}
                className="rounded-md border border-sand-200 bg-sand-50/60 px-3 py-2"
              >
                {item}
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>
    </div>
  );
}
