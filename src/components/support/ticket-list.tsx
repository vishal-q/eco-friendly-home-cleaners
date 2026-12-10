"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { LifeBuoy, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";

type Ticket = {
  id: string;
  ticketNumber: string;
  subject: string;
  category: string;
  priority: string;
  status: string;
  safetyFlag: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: { messages: number };
};

const statusTone: Record<string, "success" | "warning" | "danger" | "info" | "neutral"> = {
  OPEN: "info",
  PENDING_CUSTOMER: "warning",
  RESOLVED: "success",
  CLOSED: "neutral",
};

export function TicketList() {
  const { toast } = useToast();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    subject: "",
    category: "product",
    description: "",
    batchCode: "",
    productId: "",
  });
  const [products, setProducts] = useState<{ id: string; name: string }[]>([]);

  const load = useCallback(async () => {
    setStatus("loading");
    const response = await fetch("/api/v1/tickets", { cache: "no-store" });
    const body = await response.json().catch(() => null);
    if (!response.ok) {
      setStatus("error");
      return;
    }
    setTickets(body.data as Ticket[]);
    setStatus("ready");
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (open) {
      fetch("/api/v1/products?perPage=50", { cache: "no-store" })
        .then((response) => response.json())
        .then((body) => setProducts((body?.data ?? []).map((p: { id: string; name: string }) => ({ id: p.id, name: p.name }))))
        .catch(() => {});
    }
  }, [open]);

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    const response = await fetch("/api/v1/tickets", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        subject: form.subject,
        category: form.category,
        description: form.description,
        batchCode: form.batchCode || undefined,
        productId: form.productId || undefined,
      }),
    });
    const body = await response.json().catch(() => null);
    setSaving(false);
    if (!response.ok) {
      setErrors(body?.error?.fields ?? {});
      toast({ tone: "error", title: "Ticket not created", description: body?.error?.message });
      return;
    }
    setOpen(false);
    setForm({ subject: "", category: "product", description: "", batchCode: "", productId: "" });
    toast({ tone: "success", title: "Support ticket created" });
    await load();
  }

  if (status === "loading") {
    return (
      <div className="space-y-3">
        <Skeleton className="h-24 w-full" rounded="lg" />
        <Skeleton className="h-24 w-full" rounded="lg" />
      </div>
    );
  }

  if (status === "error") {
    return (
      <Alert tone="danger" title="Tickets did not load">
        Check your connection and try again.{" "}
        <button type="button" onClick={() => void load()} className="underline">
          Retry
        </button>
      </Alert>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setOpen(true)} leftIcon={<Plus className="size-4" aria-hidden="true" />}>
          New ticket
        </Button>
      </div>

      {tickets.length ? (
        <ul className="divide-y divide-sand-200 rounded-xl border border-sand-200 bg-white">
          {tickets.map((ticket) => (
            <li key={ticket.id} className="p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link href={`/account/support/${ticket.id}`} className="link-underline font-medium text-ink-900">
                    {ticket.ticketNumber} — {ticket.subject}
                  </Link>
                  <p className="mt-1 text-xs text-ink-500">
                    {ticket.category} · {ticket._count?.messages ?? 0} messages ·{" "}
                    {new Date(ticket.updatedAt).toLocaleDateString("en-GB")}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {ticket.safetyFlag ? <Badge tone="danger">Safety</Badge> : null}
                  <Badge tone={statusTone[ticket.status] ?? "neutral"}>{ticket.status}</Badge>
                  <Badge tone="neutral">{ticket.priority}</Badge>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={<LifeBuoy className="size-5" aria-hidden="true" />}
          title="No tickets"
          description="When you contact support, the thread appears here with its status and every reply."
        />
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="New support ticket"
        description="Safety concerns are flagged and escalated."
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="ticket-form" loading={saving} loadingText="Sending">
              Send
            </Button>
          </>
        }
      >
        <form id="ticket-form" onSubmit={create} className="space-y-3">
          <Input
            label="Subject"
            name="subject"
            value={form.subject}
            onChange={(event) => setForm({ ...form, subject: event.target.value })}
            error={errors.subject}
            required
          />
          <Select
            label="Category"
            name="category"
            value={form.category}
            onChange={(event) => setForm({ ...form, category: event.target.value })}
          >
            <option value="order">Order or delivery</option>
            <option value="product">Product</option>
            <option value="safety">Safety concern</option>
            <option value="account">Account</option>
            <option value="other">Other</option>
          </Select>
          <Textarea
            label="Description"
            name="description"
            rows={4}
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
            error={errors.description}
            required
          />
          <Input
            label="Batch code"
            name="batchCode"
            optional
            value={form.batchCode}
            onChange={(event) => setForm({ ...form, batchCode: event.target.value })}
            error={errors.batchCode}
            hint="Required for safety concerns."
          />
          <Select
            label="Related product"
            name="productId"
            optional
            value={form.productId}
            onChange={(event) => setForm({ ...form, productId: event.target.value })}
          >
            <option value="">None</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </Select>
        </form>
      </Modal>
    </div>
  );
}
