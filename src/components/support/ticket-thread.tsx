"use client";

import { useCallback, useEffect, useState } from "react";
import { Paperclip, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { Card, CardBody } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";

type Message = {
  id: string;
  body: string;
  isInternal: boolean;
  createdAt: string;
  author: { id: string; name: string };
  attachments: { id: string; fileName: string; mimeType: string; sizeBytes: number }[];
};

type Ticket = {
  id: string;
  ticketNumber: string;
  subject: string;
  category: string;
  priority: string;
  status: string;
  safetyFlag: boolean;
  acknowledgedAt: string | null;
  escalatedAt: string | null;
  createdAt: string;
  user?: { id: string; name: string; email: string };
  messages: Message[];
};

const statusTone: Record<string, "success" | "warning" | "danger" | "info" | "neutral"> = {
  OPEN: "info",
  PENDING_CUSTOMER: "warning",
  RESOLVED: "success",
  CLOSED: "neutral",
};

export function TicketThread({ ticketId, isStaff }: { ticketId: string; isStaff: boolean }) {
  const { toast } = useToast();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [reply, setReply] = useState("");
  const [internal, setInternal] = useState(false);
  const [sending, setSending] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    setStatus("loading");
    const response = await fetch(`/api/v1/tickets/${ticketId}`, { cache: "no-store" });
    const body = await response.json().catch(() => null);
    if (!response.ok) {
      setStatus("error");
      return;
    }
    setTicket(body.data as Ticket);
    setStatus("ready");
  }, [ticketId]);

  useEffect(() => {
    void load();
  }, [load]);

  async function sendReply() {
    if (!reply.trim()) return;
    setSending(true);
    const response = await fetch(`/api/v1/tickets/${ticketId}/messages`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ body: reply, isInternal: internal }),
    });
    const body = await response.json().catch(() => null);
    setSending(false);
    if (!response.ok) {
      toast({ tone: "error", title: "Reply not sent", description: body?.error?.message });
      return;
    }
    setReply("");
    await load();
  }

  async function upload() {
    if (!file) return;
    setUploading(true);
    const form = new FormData();
    form.append("file", file);
    form.append("body", "Attachment");
    if (internal) form.append("internal", "true");
    const response = await fetch(`/api/v1/tickets/${ticketId}/attachments`, {
      method: "POST",
      body: form,
    });
    const body = await response.json().catch(() => null);
    setUploading(false);
    if (!response.ok) {
      toast({ tone: "error", title: "Upload failed", description: body?.error?.message });
      return;
    }
    setFile(null);
    toast({ tone: "success", title: "File uploaded" });
    await load();
  }

  async function updateStatus(newStatus: string) {
    const response = await fetch(`/api/v1/tickets/${ticketId}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    const body = await response.json().catch(() => null);
    if (!response.ok) {
      toast({ tone: "error", title: "Update failed", description: body?.error?.message });
      return;
    }
    await load();
  }

  async function acknowledge() {
    await fetch(`/api/v1/tickets/${ticketId}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ acknowledged: true }),
    });
    await load();
  }

  if (status === "loading") {
    return <div className="text-sm text-ink-500">Loading ticket…</div>;
  }
  if (status === "error" || !ticket) {
    return <Alert tone="danger" title="Ticket did not load">Try again later.</Alert>;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={statusTone[ticket.status] ?? "neutral"}>{ticket.status}</Badge>
        <Badge tone="neutral">{ticket.priority}</Badge>
        {ticket.safetyFlag ? (
          <Badge tone="danger">
            <ShieldAlert className="size-3" aria-hidden="true" /> Safety flagged
          </Badge>
        ) : null}
        {ticket.acknowledgedAt ? (
          <span className="text-xs text-ink-500">
            Acknowledged {new Date(ticket.acknowledgedAt).toLocaleString("en-GB")}
          </span>
        ) : null}
      </div>

      {isStaff && !ticket.acknowledgedAt ? (
        <Button size="sm" variant="outline" onClick={() => void acknowledge()}>
          Acknowledge (24h target)
        </Button>
      ) : null}

      {isStaff && ticket.safetyFlag && !ticket.escalatedAt ? (
        <Button size="sm" variant="danger" onClick={() => void (async () => {
          await fetch(`/api/v1/tickets/${ticketId}`, {
            method: "PATCH",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ escalated: true }),
          });
          await load();
        })()}>
          Escalate to QA (4h target)
        </Button>
      ) : null}

      <div className="space-y-3">
        {ticket.messages.map((message) => (
          <div
            key={message.id}
            className={`min-w-0 max-w-2xl rounded-lg border p-4 text-sm ${
              message.isInternal
                ? "border-dashed border-sand-300 bg-sand-50/60"
                : "border-sand-200 bg-white"
            }`}
          >
            <p className="text-xs font-semibold text-ink-900">
              {message.author.name}
              {message.isInternal ? " (internal note)" : ""}
            </p>
            <p className="mt-1 leading-relaxed break-words text-ink-700">{message.body}</p>
            {message.attachments.length ? (
              <ul className="mt-2 space-y-1">
                {message.attachments.map((attachment) => (
                  <li key={attachment.id}>
                    <a
                      href={`/api/v1/tickets/attachments/${attachment.id}`}
                      className="inline-flex max-w-full flex-wrap items-center gap-1.5 break-all text-xs text-forest-800 underline"
                    >
                      <Paperclip className="size-3" aria-hidden="true" />
                      {attachment.fileName} ({Math.round(attachment.sizeBytes / 1024)} KB)
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
            <p className="mt-2 text-xs text-ink-400">
              {new Date(message.createdAt).toLocaleString("en-GB")}
            </p>
          </div>
        ))}
      </div>

      {isStaff ? (
        <div className="flex flex-wrap gap-2">
          <Select
            name="status"
            value={ticket.status}
            onChange={(event) => void updateStatus(event.target.value)}
          >
            <option value="OPEN">Open</option>
            <option value="PENDING_CUSTOMER">Pending customer</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </Select>
        </div>
      ) : null}

      <Card>
        <CardBody className="space-y-3">
          <Textarea
            label="Reply"
            name="reply"
            rows={3}
            value={reply}
            onChange={(event) => setReply(event.target.value)}
            placeholder="Write your reply…"
          />
          {isStaff ? (
            <label className="flex items-center gap-2 text-sm text-ink-700">
              <input
                type="checkbox"
                checked={internal}
                onChange={(event) => setInternal(event.target.checked)}
                className="size-4 accent-forest-700"
              />
              Internal note (customer will not see this)
            </label>
          ) : null}
          <div className="flex flex-wrap items-center gap-2">
            <Button loading={sending} onClick={() => void sendReply()}>
              Send reply
            </Button>
            <input
              type="file"
              className="text-xs"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            />
            <Button variant="outline" size="sm" loading={uploading} disabled={!file} onClick={() => void upload()}>
              Upload file
            </Button>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
