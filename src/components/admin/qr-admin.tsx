"use client";

import { useCallback, useEffect, useState } from "react";
import { QrCode, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";

type Product = {
  id: string;
  name: string;
  variants: { id: string; label: string; sku: string; isActive: boolean }[];
};

type Instruction = {
  id: string;
  locale: string;
  version: number;
  steps: { title: string; body: string }[];
  safetyNotice: string | null;
  approved: boolean;
};

type Batch = {
  id: string;
  code: string;
  publicCode: string;
  isActive: boolean;
  producedOn: string | null;
  bestBefore: string | null;
  variant: { id: string; sku: string; label: string; productId: string; productName: string; productSlug: string };
  instructions: Instruction[];
  qrUrl: string;
};

const blankStep = { title: "", body: "" };

export function QrAdmin() {
  const { toast } = useToast();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [openCreate, setOpenCreate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    variantId: "",
    code: "",
    publicCode: "",
    producedOn: "",
    bestBefore: "",
    isActive: true,
  });

  const [qrBatch, setQrBatch] = useState<Batch | null>(null);
  const [qrData, setQrData] = useState<{ svg: string; dataUrl: string; url: string } | null>(null);
  const [qrLoading, setQrLoading] = useState(false);

  const [instructionBatch, setInstructionBatch] = useState<Batch | null>(null);
  const [instructionLocale, setInstructionLocale] = useState<"en-GB" | "hi-IN">("en-GB");
  const [steps, setSteps] = useState<{ title: string; body: string }[]>([blankStep]);
  const [safetyNotice, setSafetyNotice] = useState("");
  const [approved, setApproved] = useState(false);
  const [savingInstruction, setSavingInstruction] = useState(false);

  const load = useCallback(async () => {
    setStatus("loading");
    const response = await fetch("/api/v1/batches", { cache: "no-store" });
    const body = await response.json().catch(() => null);
    if (!response.ok) {
      setStatus("error");
      return;
    }
    setBatches(body.data as Batch[]);
    setStatus("ready");
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (openCreate) {
      fetch("/api/v1/products?perPage=50", { cache: "no-store" })
        .then((response) => response.json())
        .then((body) => {
          const list = (body?.data ?? []) as Product[];
          setProducts(list);
          const first = list[0];
          const variant = first?.variants.find((item) => item.isActive);
          setForm((current) => ({
            ...current,
            variantId: variant?.id ?? "",
          }));
        })
        .catch(() => {});
    }
  }, [openCreate]);

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.variantId) {
      setErrors({ variantId: "Choose a product option." });
      return;
    }
    setSaving(true);
    setErrors({});
    const response = await fetch("/api/v1/batches", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        variantId: form.variantId,
        code: form.code || undefined,
        publicCode: form.publicCode || undefined,
        producedOn: form.producedOn || undefined,
        bestBefore: form.bestBefore || undefined,
        isActive: form.isActive,
      }),
    });
    const body = await response.json().catch(() => null);
    setSaving(false);
    if (!response.ok) {
      setErrors(body?.error?.fields ?? {});
      toast({
        tone: "error",
        title: "Batch not created",
        description: body?.error?.message,
      });
      return;
    }
    setOpenCreate(false);
    setForm({ variantId: "", code: "", publicCode: "", producedOn: "", bestBefore: "", isActive: true });
    toast({ tone: "success", title: "Batch created" });
    await load();
  }

  async function toggleActive(batch: Batch) {
    const response = await fetch(`/api/v1/batches/${batch.id}/active`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ isActive: !batch.isActive }),
    });
    const body = await response.json().catch(() => null);
    if (!response.ok) {
      toast({ tone: "error", title: "Could not update the batch", description: body?.error?.message });
      return;
    }
    toast({ tone: "success", title: batch.isActive ? "Batch deactivated" : "Batch activated" });
    await load();
  }

  async function openQr(batch: Batch) {
    setQrBatch(batch);
    setQrData(null);
    setQrLoading(true);
    const response = await fetch(`/api/v1/batches/${batch.id}/qr`, { cache: "no-store" });
    const body = await response.json().catch(() => null);
    setQrLoading(false);
    if (!response.ok) {
      toast({ tone: "error", title: "QR code did not load", description: body?.error?.message });
      setQrBatch(null);
      return;
    }
    setQrData(body.data);
  }

  function openInstructions(batch: Batch) {
    setInstructionBatch(batch);
    const existing = batch.instructions.find((item) => item.locale === instructionLocale);
    setSteps(existing?.steps.length ? existing.steps : [blankStep]);
    setSafetyNotice(existing?.safetyNotice ?? "");
    setApproved(existing?.approved ?? false);
  }

  useEffect(() => {
    if (instructionBatch) {
      const existing = instructionBatch.instructions.find(
        (item) => item.locale === instructionLocale,
      );
      setSteps(existing?.steps.length ? existing.steps : [blankStep]);
      setSafetyNotice(existing?.safetyNotice ?? "");
      setApproved(existing?.approved ?? false);
    }
  }, [instructionLocale, instructionBatch]);

  async function saveInstruction(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!instructionBatch) return;
    const cleaned = steps
      .map((step) => ({ title: step.title.trim(), body: step.body.trim() }))
      .filter((step) => step.title || step.body);
    if (!cleaned.length) {
      toast({ tone: "error", title: "Add at least one step." });
      return;
    }
    setSavingInstruction(true);
    const response = await fetch(`/api/v1/batches/${instructionBatch.id}/instructions`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        locale: instructionLocale,
        steps: cleaned,
        safetyNotice: safetyNotice || undefined,
        approved,
      }),
    });
    const body = await response.json().catch(() => null);
    setSavingInstruction(false);
    if (!response.ok) {
      toast({ tone: "error", title: "Instructions not saved", description: body?.error?.message });
      return;
    }
    setInstructionBatch(null);
    toast({ tone: "success", title: "Instructions saved" });
    await load();
  }

  if (status === "loading") {
    return (
      <div className="space-y-3">
        <Skeleton className="h-32 w-full" rounded="lg" />
        <Skeleton className="h-32 w-full" rounded="lg" />
      </div>
    );
  }

  if (status === "error") {
    return (
      <Alert tone="danger" title="Batches did not load">
        Check your connection and try again.{" "}
        <button type="button" onClick={() => void load()} className="underline">
          Retry
        </button>
      </Alert>
    );
  }

  const selectedProduct = products.find((product) => product.id === form.variantId.split("__")[0]);
  void selectedProduct;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-600">
          A batch links a product option to a public preparation page. Print the
          QR code on the label.
        </p>
        <Button onClick={() => setOpenCreate(true)} leftIcon={<Plus className="size-4" aria-hidden="true" />}>
          New batch
        </Button>
      </div>

      {batches.length ? (
        <ul className="grid gap-4 lg:grid-cols-2">
          {batches.map((batch) => (
            <li key={batch.id}>
              <Card className="h-full">
                <CardHeader
                  title={batch.variant.productName}
                  description={`${batch.variant.label} · ${batch.variant.sku}`}
                  action={
                    <Badge tone={batch.isActive ? "success" : "neutral"}>
                      {batch.isActive ? "Active" : "Inactive"}
                    </Badge>
                  }
                />
                <CardBody className="space-y-3">
                  <p className="text-xs text-ink-500">
                    Batch code: {batch.code}
                    <br />
                    Public code: {batch.publicCode}
                    <br />
                    Instructions:{" "}
                    {batch.instructions.length
                      ? batch.instructions.map((item) => `${item.locale}${item.approved ? "" : " (draft)"}`).join(", ")
                      : "none yet"}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" onClick={() => void openQr(batch)}>
                      QR code
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => openInstructions(batch)}>
                      Instructions
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => void toggleActive(batch)}
                    >
                      {batch.isActive ? "Deactivate" : "Activate"}
                    </Button>
                  </div>
                </CardBody>
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={<QrCode className="size-5" aria-hidden="true" />}
          title="No batches yet"
          description="Create a batch to generate a QR code that links to preparation instructions."
          action={<Button onClick={() => setOpenCreate(true)}>New batch</Button>}
        />
      )}

      <Modal
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        title="Create a batch"
        description="Each batch gets a unique public code for its QR label."
        footer={
          <>
            <Button variant="outline" onClick={() => setOpenCreate(false)}>
              Cancel
            </Button>
            <Button type="submit" form="create-batch-form" loading={saving} loadingText="Creating">
              Create batch
            </Button>
          </>
        }
      >
        <form id="create-batch-form" onSubmit={create} className="space-y-3">
          <Select
            label="Product option"
            name="variantId"
            value={form.variantId}
            onChange={(event) => setForm({ ...form, variantId: event.target.value })}
            error={errors.variantId}
          >
            {products.map((product) =>
              product.variants
                .filter((variant) => variant.isActive)
                .map((variant) => (
                  <option key={variant.id} value={variant.id}>
                    {product.name} — {variant.label} ({variant.sku})
                  </option>
                )),
            )}
          </Select>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Batch code"
              name="code"
              optional
              placeholder="Auto-generated"
              value={form.code}
              onChange={(event) => setForm({ ...form, code: event.target.value })}
              hint="Printed on the label. Leave blank to generate one."
            />
            <Input
              label="Public code"
              name="publicCode"
              optional
              placeholder="Auto-generated"
              value={form.publicCode}
              onChange={(event) => setForm({ ...form, publicCode: event.target.value })}
              hint="Used in the QR URL. Leave blank to generate one."
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Produced on"
              name="producedOn"
              type="date"
              optional
              value={form.producedOn}
              onChange={(event) => setForm({ ...form, producedOn: event.target.value })}
            />
            <Input
              label="Best before"
              name="bestBefore"
              type="date"
              optional
              value={form.bestBefore}
              onChange={(event) => setForm({ ...form, bestBefore: event.target.value })}
            />
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(qrBatch)}
        onClose={() => {
          setQrBatch(null);
          setQrData(null);
        }}
        title={qrBatch ? `QR code — ${qrBatch.code}` : "QR code"}
        description="Scan this code to open the preparation page."
        size="md"
      >
        {qrLoading ? (
          <p className="text-sm text-ink-500">Loading…</p>
        ) : qrData ? (
          <div className="space-y-4">
            <div
              className="mx-auto w-fit rounded-lg border border-sand-200 bg-white p-3"
              dangerouslySetInnerHTML={{ __html: qrData.svg }}
            />
            <p className="break-all text-xs text-ink-500">{qrData.url}</p>
            <div className="flex flex-wrap gap-2">
              <a
                href={qrData.dataUrl}
                download={`qr-${qrBatch?.publicCode}.png`}
                className="inline-flex h-9 items-center rounded-md border border-forest-800/25 px-3.5 text-sm text-forest-900 hover:bg-forest-50"
              >
                Download PNG
              </a>
              <a
                href={`data:image/svg+xml;utf8,${encodeURIComponent(qrData.svg)}`}
                download={`qr-${qrBatch?.publicCode}.svg`}
                className="inline-flex h-9 items-center rounded-md border border-forest-800/25 px-3.5 text-sm text-forest-900 hover:bg-forest-50"
              >
                Download SVG
              </a>
            </div>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={Boolean(instructionBatch)}
        onClose={() => setInstructionBatch(null)}
        title={instructionBatch ? `Instructions — ${instructionBatch.code}` : "Instructions"}
        description="Approved instructions are the only ones shown to customers."
        size="lg"
      >
        <form onSubmit={saveInstruction} className="space-y-4">
          <Select
            label="Language"
            name="locale"
            value={instructionLocale}
            onChange={(event) =>
              setInstructionLocale(event.target.value as "en-GB" | "hi-IN")
            }
          >
            <option value="en-GB">English (en-GB)</option>
            <option value="hi-IN">Hindi (hi-IN)</option>
          </Select>

          <div className="space-y-3">
            {steps.map((step, index) => (
              <div key={index} className="rounded-lg border border-sand-200 p-3 space-y-2">
                <Input
                  label={`Step ${index + 1} title`}
                  name={`title-${index}`}
                  value={step.title}
                  onChange={(event) => {
                    const next = [...steps];
                    next[index] = { ...next[index], title: event.target.value };
                    setSteps(next);
                  }}
                />
                <Textarea
                  label="Text"
                  name={`body-${index}`}
                  rows={3}
                  value={step.body}
                  onChange={(event) => {
                    const next = [...steps];
                    next[index] = { ...next[index], body: event.target.value };
                    setSteps(next);
                  }}
                />
                <Button
                  type="button"
                  variant="text"
                  size="sm"
                  onClick={() => setSteps(steps.filter((_, i) => i !== index))}
                >
                  Remove step
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setSteps([...steps, blankStep])}
            >
              Add step
            </Button>
          </div>

          <Textarea
            label="Safety notice"
            name="safetyNotice"
            rows={3}
            optional
            value={safetyNotice}
            onChange={(event) => setSafetyNotice(event.target.value)}
            hint="Leave blank if no approved safety text exists."
          />

          <label className="flex items-center gap-2 text-sm text-ink-700">
            <input
              type="checkbox"
              checked={approved}
              onChange={(event) => setApproved(event.target.checked)}
              className="size-4 accent-forest-700"
            />
            Mark as approved (customers will see it)
          </label>

          <div className="flex justify-end gap-2 border-t border-sand-200 pt-3">
            <Button variant="outline" type="button" onClick={() => setInstructionBatch(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={savingInstruction} loadingText="Saving">
              Save instructions
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
