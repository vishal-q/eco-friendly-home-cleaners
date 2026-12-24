"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { Input, Select, Textarea, Checkbox } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Table, Td, Th } from "@/components/ui/table";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";

export type ResourceField = {
  name: string;
  label: string;
  type: "text" | "textarea" | "number" | "checkbox" | "select" | "date" | "image" | "rating";
  options?: { value: string; label: string }[];
  required?: boolean;
  hint?: string;
  rows?: number;
  full?: boolean;
};

export type ResourceColumn = {
  key: string;
  label: string;
  format?: "text" | "badge" | "date" | "bool" | "rating" | "image" | "link";
};

export type PublishConfig = {
  isPublished: (row: Record<string, unknown>) => boolean;
  on: Record<string, unknown>;
  off: Record<string, unknown>;
  label?: string;
};

type Row = Record<string, unknown>;

export function ResourceManager({
  resource,
  singular,
  title,
  description,
  fields,
  columns,
  defaults,
  publish,
  canPublish,
  canDelete,
  previewPath,
  reorderKey,
  createLabel,
  readOnly = false,
  hideCreate = false,
  extra,
}: {
  resource: string;
  singular: string;
  title: string;
  description: string;
  fields: ResourceField[];
  columns: ResourceColumn[];
  defaults: Row;
  publish?: PublishConfig;
  canPublish: boolean;
  canDelete: boolean;
  previewPath?: (row: Row) => string;
  reorderKey?: string;
  createLabel?: string;
  readOnly?: boolean;
  hideCreate?: boolean;
  extra?: ReactNode;
}) {
  const { toast } = useToast();
  const endpoint = `/api/v1/admin/cms/${resource}`;
  const [items, setItems] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Row>(defaults);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [confirming, setConfirming] = useState<Row | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(endpoint, { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) {
        throw new Error(body?.error?.message ?? "Could not load this module.");
      }
      setItems((body.data as Row[]) ?? []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load this module.");
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    void load();
  }, [load]);

  function toForm(row: Row | null): Row {
    if (!row) return { ...defaults };
    const next: Row = {};
    for (const field of fields) {
      const value = row[field.name];
      if (field.type === "date") {
        next[field.name] = value ? String(value).slice(0, 10) : "";
      } else if (field.type === "checkbox") {
        next[field.name] = Boolean(value);
      } else {
        next[field.name] = value === null || value === undefined ? "" : String(value);
      }
    }
    return next;
  }

  function openCreate() {
    setEditing(null);
    setFieldErrors({});
    setForm({ ...defaults });
    setOpen(true);
  }

  function openEdit(row: Row) {
    setEditing(row);
    setFieldErrors({});
    setForm(toForm(row));
    setOpen(true);
  }

  function buildPayload(nextStatus?: "PUBLISHED" | "DRAFT") {
    const payload: Row = {};
    for (const field of fields) {
      const value = form[field.name];
      if (field.type === "number" || field.type === "rating") {
        payload[field.name] = Number(value || 0);
      } else if (field.type === "checkbox") {
        payload[field.name] = Boolean(value);
      } else {
        payload[field.name] = typeof value === "string" ? value.trim() : value;
      }
    }
    if (nextStatus) {
      if (resource === "blog" || resource === "jobs" || resource === "legal") {
        payload.status = nextStatus;
      }
    }
    return payload;
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFieldErrors({});
    const response = await fetch(editing ? `${endpoint}/${editing.id}` : endpoint, {
      method: editing ? "PATCH" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(buildPayload()),
    });
    const body = await response.json().catch(() => null);
    setSaving(false);
    if (!response.ok) {
      setFieldErrors(body?.error?.fields ?? {});
      toast({
        tone: "error",
        title: `${singular} not saved`,
        description: body?.error?.message ?? "Try again.",
      });
      return;
    }
    setOpen(false);
    toast({ tone: "success", title: editing ? `${singular} updated` : `${singular} created` });
    await load();
  }

  async function patchRow(row: Row, data: Row, success: string) {
    setBusyId(String(row.id));
    const response = await fetch(`${endpoint}/${row.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data),
    });
    const body = await response.json().catch(() => null);
    setBusyId(null);
    if (!response.ok) {
      toast({
        tone: "error",
        title: "Change not saved",
        description: body?.error?.message ?? "Try again.",
      });
      return;
    }
    toast({ tone: "success", title: success });
    await load();
  }

  async function remove() {
    if (!confirming) return;
    setDeleting(true);
    const response = await fetch(`${endpoint}/${confirming.id}`, { method: "DELETE" });
    const body = await response.json().catch(() => null);
    setDeleting(false);
    if (!response.ok) {
      toast({
        tone: "error",
        title: `${singular} not deleted`,
        description: body?.error?.message ?? "Try again.",
      });
      setConfirming(null);
      return;
    }
    setConfirming(null);
    toast({ tone: "success", title: `${singular} deleted` });
    await load();
  }

  async function move(row: Row, direction: -1 | 1) {
    if (!reorderKey) return;
    const current = Number(row[reorderKey] ?? 0);
    await patchRow(row, { [reorderKey]: Math.max(0, current + direction) }, "Order updated");
  }

  function renderCell(row: Row, column: ResourceColumn) {
    const value = row[column.key];
    switch (column.format) {
      case "badge":
        return <Badge tone={badgeTone(String(value ?? ""))}>{String(value ?? "—").replaceAll("_", " ")}</Badge>;
      case "date": {
        if (!value) return <span className="text-ink-400">—</span>;
        const date = new Date(String(value));
        return <span>{Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-GB")}</span>;
      }
      case "bool":
        return <Badge tone={value ? "success" : "neutral"}>{value ? "Yes" : "No"}</Badge>;
      case "rating":
        return <span aria-label={`${value} out of 5 stars`}>{"★".repeat(Number(value) || 0)}</span>;
      case "image":
        return value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={String(value)} alt="" className="h-9 w-9 rounded object-cover" />
        ) : (
          <span className="text-ink-400">—</span>
        );
      default:
        return <span>{value === null || value === undefined || value === "" ? "—" : String(value)}</span>;
    }
  }

  return (
    <div className="space-y-4">
      {extra}
      {!readOnly && !hideCreate ? (
        <div className="flex justify-end">
          <Button onClick={openCreate} leftIcon={<Plus className="size-4" aria-hidden="true" />}>
            {createLabel ?? `New ${singular.toLowerCase()}`}
          </Button>
        </div>
      ) : null}

      {error ? <Alert tone="danger" title="Module did not load">{error}</Alert> : null}

      <Card>
        <CardHeader
          title={title}
          description={loading ? "Loading…" : `${items.length} ${items.length === 1 ? "item" : "items"}`}
        />
        <CardBody className="p-0">
          {loading ? (
            <p className="px-5 py-10 text-center text-sm text-ink-500">Loading…</p>
          ) : items.length ? (
            <Table caption={title} minWidth="52rem">
              <thead>
                <tr>
                  {columns.map((column) => (
                    <Th key={column.key}>{column.label}</Th>
                  ))}
                  <Th align="right">Actions</Th>
                </tr>
              </thead>
              <tbody>
                {items.map((row) => (
                  <tr key={String(row.id)}>
                    {columns.map((column) => (
                      <Td key={column.key} className="align-top text-xs">
                        {renderCell(row, column)}
                      </Td>
                    ))}
                    <Td align="right">
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        {previewPath ? (
                          <Link
                            href={previewPath(row)}
                            target="_blank"
                            aria-label="Preview"
                            title="Preview"
                            className="grid size-8 place-items-center rounded-md border border-sand-200 text-ink-600 hover:bg-sand-100"
                          >
                            <ExternalLink className="size-3.5" aria-hidden="true" />
                          </Link>
                        ) : null}
                        {reorderKey && !readOnly ? (
                          <>
                            <button
                              type="button"
                              onClick={() => void move(row, -1)}
                              disabled={busyId === String(row.id)}
                              aria-label="Move up"
                              className="grid size-8 place-items-center rounded-md border border-sand-200 text-ink-600 hover:bg-sand-100"
                            >
                              <ArrowUp className="size-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void move(row, 1)}
                              disabled={busyId === String(row.id)}
                              aria-label="Move down"
                              className="grid size-8 place-items-center rounded-md border border-sand-200 text-ink-600 hover:bg-sand-100"
                            >
                              <ArrowDown className="size-3.5" aria-hidden="true" />
                            </button>
                          </>
                        ) : null}
                        {publish && canPublish ? (
                          <Button
                            size="sm"
                            variant="outline"
                            loading={busyId === String(row.id)}
                            onClick={() =>
                              void patchRow(
                                row,
                                publish.isPublished(row) ? publish.off : publish.on,
                                publish.isPublished(row) ? "Unpublished" : "Published",
                              )
                            }
                          >
                            {publish.isPublished(row)
                              ? `Un${publish.label ?? "publish"}`
                              : publish.label ?? "Publish"}
                          </Button>
                        ) : null}
                        {!readOnly ? (
                          <button
                            type="button"
                            onClick={() => openEdit(row)}
                            aria-label={`Edit ${singular}`}
                            className="grid size-8 place-items-center rounded-md border border-sand-200 text-ink-600 hover:bg-sand-100"
                          >
                            <Pencil className="size-3.5" aria-hidden="true" />
                          </button>
                        ) : null}
                        {canDelete ? (
                          <button
                            type="button"
                            onClick={() => setConfirming(row)}
                            aria-label={`Delete ${singular}`}
                            className="grid size-8 place-items-center rounded-md border border-sand-200 text-danger-600 hover:bg-danger-50"
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          </button>
                        ) : null}
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <EmptyState
              icon={<Plus className="size-5" aria-hidden="true" />}
              title={`No ${title.toLowerCase()} yet`}
              description={
                readOnly
                  ? "Nothing has arrived yet."
                  : `Use the button above to add the first ${singular.toLowerCase()}.`
              }
            />
          )}
        </CardBody>
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        size={fields.length > 5 ? "lg" : "md"}
        title={editing ? `Edit ${singular.toLowerCase()}` : `New ${singular.toLowerCase()}`}
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" form="cms-resource-form" loading={saving} loadingText="Saving">
              Save
            </Button>
          </>
        }
      >
        <form id="cms-resource-form" onSubmit={save} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            {fields.map((field) => {
              const value = form[field.name];
              const error = fieldErrors[field.name];
              const className = field.full || field.type === "textarea" ? "sm:col-span-2" : "";
              return (
                <div key={field.name} className={className}>
                  {field.type === "textarea" ? (
                    <Textarea
                      label={field.label}
                      rows={field.rows ?? 4}
                      value={String(value ?? "")}
                      hint={field.hint}
                      error={error}
                      onChange={(event) => setForm({ ...form, [field.name]: event.target.value })}
                    />
                  ) : field.type === "select" ? (
                    <Select
                      label={field.label}
                      value={String(value ?? "")}
                      hint={field.hint}
                      error={error}
                      onChange={(event) => setForm({ ...form, [field.name]: event.target.value })}
                    >
                      {(field.options ?? []).map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </Select>
                  ) : field.type === "checkbox" ? (
                    <Checkbox
                      label={field.label}
                      checked={Boolean(value)}
                      onChange={(event) => setForm({ ...form, [field.name]: event.target.checked })}
                    />
                  ) : (
                    <Input
                      label={field.label}
                      type={
                        field.type === "number" || field.type === "rating"
                          ? "number"
                          : field.type === "date"
                            ? "date"
                            : "text"
                      }
                      min={field.type === "rating" ? 1 : field.type === "number" ? 0 : undefined}
                      max={field.type === "rating" ? 5 : undefined}
                      value={String(value ?? "")}
                      hint={field.hint}
                      error={error}
                      required={field.required}
                      onChange={(event) => setForm({ ...form, [field.name]: event.target.value })}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirming)}
        title={`Delete ${singular.toLowerCase()}?`}
        description="This cannot be undone."
        confirmLabel={`Delete ${singular.toLowerCase()}`}
        loading={deleting}
        onConfirm={() => void remove()}
        onCancel={() => setConfirming(null)}
      />
    </div>
  );
}

function badgeTone(value: string): "success" | "warning" | "danger" | "neutral" {
  const upper = value.toUpperCase();
  if (["PUBLISHED", "OPEN", "APPROVED", "RESOLVED", "HIRED", "SHORTLISTED", "ACTIVE", "TRUE"].includes(upper)) {
    return "success";
  }
  if (["CLOSED", "REJECTED", "ARCHIVED", "FALSE"].includes(upper)) return "danger";
  if (["DRAFT", "PENDING", "NEW", "IN_PROGRESS", "REVIEWING"].includes(upper)) return "warning";
  return "neutral";
}
