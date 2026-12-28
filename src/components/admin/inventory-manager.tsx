"use client";

import { useCallback, useEffect, useState } from "react";
import { PackageSearch, RefreshCw, SlidersHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { Alert } from "@/components/ui/alert";
import { Modal } from "@/components/ui/modal";
import { Input, Textarea } from "@/components/ui/input";
import { Table, Td, Th } from "@/components/ui/table";
import { useToast } from "@/components/ui/toast";

type Row = {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  stockQuantity: number;
  lowStockThreshold: number;
  status: string;
  state: "OK" | "LOW" | "OUT";
};

type HistoryRow = {
  id: string;
  action: string;
  entityId: string | null;
  afterJson: string | null;
  createdAt: string;
  actor: { email: string; name: string } | null;
};

const filters = [
  { value: "all", label: "All" },
  { value: "low", label: "Low stock" },
  { value: "out", label: "Out of stock" },
];

export function InventoryManager() {
  const { toast } = useToast();
  const [rows, setRows] = useState<Row[]>([]);
  const [history, setHistory] = useState<HistoryRow[]>([]);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Row | null>(null);
  const [quantity, setQuantity] = useState("0");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [stockResponse, auditResponse] = await Promise.all([
        fetch(`/api/v1/admin/inventory?filter=${filter}`, { cache: "no-store" }),
        fetch("/api/v1/admin/audit?perPage=25&action=inventory.adjusted", { cache: "no-store" }),
      ]);
      const stock = await stockResponse.json();
      if (!stockResponse.ok) throw new Error(stock?.error?.message ?? "Could not load stock.");
      setRows(stock.data as Row[]);
      if (auditResponse.ok) {
        const audit = await auditResponse.json();
        setHistory(audit.data as HistoryRow[]);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load stock.");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  const visible = rows.filter((row) => {
    const term = query.trim().toLowerCase();
    return term ? `${row.name} ${row.slug} ${row.sku ?? ""}`.toLowerCase().includes(term) : true;
  });

  function openAdjust(row: Row) {
    setEditing(row);
    setQuantity(String(row.stockQuantity));
    setReason("");
    setErrors({});
  }

  async function adjust(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    setSaving(true);
    setErrors({});
    const response = await fetch("/api/v1/admin/inventory", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        productId: editing.id,
        quantity: Number(quantity || 0),
        reason: reason.trim(),
      }),
    });
    const body = await response.json().catch(() => null);
    setSaving(false);
    if (!response.ok) {
      setErrors(body?.error?.fields ?? {});
      toast({ tone: "error", title: "Stock not saved", description: body?.error?.message });
      return;
    }
    toast({ tone: "success", title: "Stock updated", description: `${editing.name} now has ${quantity} units.` });
    setEditing(null);
    await load();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-end gap-3">
          <Input label="Search stock" name="stock-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} className="w-full sm:w-60" placeholder="Name, slug or SKU" />
          <div className="flex gap-1.5 pb-1">
            {filters.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                className={
                  filter === item.value
                    ? "rounded-full bg-forest-900 px-3 py-1.5 text-xs font-semibold text-white"
                    : "rounded-full border border-sand-200 bg-white px-3 py-1.5 text-xs font-medium text-ink-600 hover:bg-sand-100"
                }
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <Button variant="outline" onClick={() => void load()} leftIcon={<RefreshCw className="size-4" aria-hidden="true" />}>
          Refresh
        </Button>
      </div>

      {error ? <Alert tone="danger" title="Stock did not load">{error}</Alert> : null}

      <Card>
        <CardHeader title="Stock levels" description={loading ? "Loading…" : `${visible.length} products`} />
        <CardBody className="p-0">
          {loading ? (
            <p className="px-5 py-10 text-center text-sm text-ink-500">Loading stock…</p>
          ) : visible.length ? (
            <Table caption="Stock levels" minWidth="48rem">
              <thead>
                <tr>
                  <Th>Product</Th>
                  <Th>SKU</Th>
                  <Th align="right">On hand</Th>
                  <Th align="right">Alert at</Th>
                  <Th>State</Th>
                  <Th align="right">Action</Th>
                </tr>
              </thead>
              <tbody>
                {visible.map((row) => (
                  <tr key={row.id}>
                    <Td>
                      <span className="font-medium text-ink-900">{row.name}</span>
                      <span className="block font-mono text-[0.7rem] text-ink-400">/{row.slug}</span>
                    </Td>
                    <Td className="font-mono text-xs">{row.sku ?? "—"}</Td>
                    <Td align="right" className="font-semibold">{row.stockQuantity}</Td>
                    <Td align="right">{row.lowStockThreshold}</Td>
                    <Td>
                      <Badge tone={row.state === "OUT" ? "danger" : row.state === "LOW" ? "warning" : "success"}>
                        {row.state === "OUT" ? "Out of stock" : row.state === "LOW" ? "Low" : "In stock"}
                      </Badge>
                    </Td>
                    <Td align="right">
                      <Button variant="outline" size="sm" onClick={() => openAdjust(row)} leftIcon={<SlidersHorizontal className="size-3.5" aria-hidden="true" />}>
                        Adjust
                      </Button>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <EmptyState
              icon={<PackageSearch className="size-5" aria-hidden="true" />}
              title="No products in this view"
              description="Change the filter. Stock is counted per product and checked on the server."
            />
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Recent stock changes" description="Read from the audit log." />
        <CardBody className="p-0">
          {history.length ? (
            <Table caption="Recent stock changes" minWidth="40rem">
              <thead>
                <tr>
                  <Th>When</Th>
                  <Th>Product ID</Th>
                  <Th>Change</Th>
                  <Th>By</Th>
                </tr>
              </thead>
              <tbody>
                {history.slice(0, 12).map((row) => {
                  let change = "—";
                  try {
                    const parsed = row.afterJson ? JSON.parse(row.afterJson) : null;
                    change = parsed?.stockQuantity !== undefined ? `${parsed.stockQuantity} units` : "—";
                  } catch {
                    change = "—";
                  }
                  return (
                    <tr key={row.id}>
                      <Td className="text-xs text-ink-500">{new Date(row.createdAt).toLocaleString("en-IN")}</Td>
                      <Td className="font-mono text-xs">{row.entityId?.slice(0, 10)}…</Td>
                      <Td>{change}</Td>
                      <Td className="text-xs">{row.actor?.email ?? "system"}</Td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          ) : (
            <p className="px-5 py-8 text-center text-sm text-ink-500">No stock change has been recorded yet.</p>
          )}
        </CardBody>
      </Card>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Adjust stock · ${editing?.name ?? ""}`}
        description="Saved on the server with an audit entry."
        footer={
          <>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button type="submit" form="stock-form" loading={saving} loadingText="Saving">Save stock</Button>
          </>
        }
      >
        <form id="stock-form" onSubmit={adjust} className="space-y-3">
          <Input label="New quantity" name="quantity" type="number" min={0} value={quantity} onChange={(e) => setQuantity(e.target.value)} error={errors.quantity} required />
          <Textarea label="Reason" name="reason" rows={2} value={reason} onChange={(e) => setReason(e.target.value)} hint="Optional, for the audit log" />
        </form>
      </Modal>
    </div>
  );
}
