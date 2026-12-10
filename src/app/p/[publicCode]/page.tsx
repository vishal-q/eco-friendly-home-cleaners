import type { Metadata } from "next";
import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Accordion } from "@/components/ui/accordion";
import { LanguageSwitch } from "@/components/qr/language-switch";
import { getPublicPreparation } from "@/lib/services/batch.service";

export const metadata: Metadata = { title: "Preparation instructions" };

type Props = {
  params: Promise<{ publicCode: string }>;
  searchParams: Promise<{ lang?: string }>;
};

export default async function PreparationPage({ params, searchParams }: Props) {
  const { publicCode } = await params;
  const { lang } = await searchParams;
  const locale = lang === "hi" ? "hi-IN" : "en-GB";

  let data;
  let error: string | null = null;
  try {
    data = await getPublicPreparation(publicCode, locale);
  } catch {
    error = "These preparation instructions are not available.";
  }

  if (error || !data) {
    return (
      <main className="container-page max-w-2xl py-10 sm:py-12">
        <div className="space-y-4">
          <h1 className="font-display text-3xl text-forest-950">
            Preparation instructions
          </h1>
          <Alert tone="danger" title="Instructions not found">
            {error} The QR code may be out of date or the product may have
            changed. Check the label on your bottle and contact support if you
            need help.
          </Alert>
          <Link href="/" className="text-sm text-forest-800 underline underline-offset-4">
            Go to the home page
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container-page max-w-2xl py-8 sm:py-10">
      <div className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-[0.14em] text-ink-400">
              Product preparation
            </p>
            <h1 className="font-display text-3xl leading-tight text-forest-950">
              {data.productName}
            </h1>
            <p className="text-sm text-ink-600">{data.variantLabel}</p>
          </div>
          <LanguageSwitch current={data.locale as "en-GB" | "hi-IN"} />
        </div>

        <Card>
          <CardHeader
            title="Product details"
            action={
              <Badge tone="neutral">v{data.version}</Badge>
            }
          />
          <CardBody className="space-y-1 text-sm text-ink-600">
            <p>Batch code: {data.batchCode}</p>
            {data.sku ? <p>SKU: {data.sku}</p> : null}
            {data.producedOn ? (
              <p>Produced on: {new Date(data.producedOn).toLocaleDateString("en-GB")}</p>
            ) : null}
            {data.bestBefore ? (
              <p>Best before: {new Date(data.bestBefore).toLocaleDateString("en-GB")}</p>
            ) : null}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Steps" />
          <CardBody>
            <ol className="space-y-4">
              {data.steps.map((step, index) => (
                <li key={index} className="flex gap-3">
                  <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-forest-900 text-xs font-semibold text-sand-50">
                    {index + 1}
                  </span>
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-ink-900">{step.title}</h3>
                    <p className="text-sm leading-relaxed text-ink-600">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </CardBody>
        </Card>

        {data.safetyNotice ? (
          <Alert tone="warning" title="Safety information">
            {data.safetyNotice}
          </Alert>
        ) : (
          <Alert tone="note" title="Safety information">
            No approved safety notice has been published for this batch yet. Follow
            the label on your bottle and contact support with questions.
          </Alert>
        )}

        <Card>
          <CardHeader title="Troubleshooting" />
          <CardBody>
            <Accordion
              items={[
                {
                  id: "trouble-1",
                  question: "The pod did not dissolve fully",
                  answer:
                    "No approved troubleshooting content has been published yet. Check the water temperature on the label and contact support if the problem continues.",
                },
                {
                  id: "trouble-2",
                  question: "The spray is weak or blocked",
                  answer:
                    "No approved troubleshooting content has been published yet. Rinse the nozzle with warm water and try again.",
                },
              ]}
            />
          </CardBody>
        </Card>

        <p className="text-xs leading-relaxed text-ink-500">
          Instructions are published per batch and may change when the product
          formula changes. Always follow the printed label first.
        </p>
      </div>
    </main>
  );
}
