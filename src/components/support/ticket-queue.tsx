"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Headphones } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { Input, Select } from "@/components/ui/input";
import { Table, Td, Th } from "@/components/ui/table";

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
  user?: { id: string; name: string; email: string };
  _count?: { messages: number };
};

const statusTone: Record<string, "success" | "warning" | "danger" | "info" | "neutral"> = {
  OPEN: "info",
  PENDING_CUSTOMER: "warning",
  RESOLVED: "success",
  CLOSED: "neutral",
};

export function TicketQueue() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [category, setCategory] = useState("");
  const [state, setState] = useState("");
  const [q, setQ] = useState("");

  const load = useCallback(async () => {
    setStatus("loading");
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (state) params.set("status", state);
    if (q) params.set("q", q);
    const response = await fetch(`/api/v1/tickets?${params.toString()}`, { cache: "no-store" });
    const body = await response.json().catch(() => null);
    if (!response.ok) {
      setStatus("error");
      return;
    }
    setTickets(body.data as Ticket[]);
    setStatus("ready");
  }, [category, state, q]);

  useEffect(() => {
    void load();
  }, [load]);

  if (status === "loading") {
    return <Skeleton className="h-64 w-full" rounded="lg" />;
  }
  if (status === "error") {
    return (
      <Alert tone="danger" title="Queue did not load">
        <button type="button" onClick={() => void load()} className="underline">
          Retry
        </button>
      </Alert>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Category">
          <option value="">All categories</option>
          <option value="order">Order</option>
          <option value="product">Product</option>
          <option value="safety">Safety</option>
          <option value="account">Account</option>
          <option value="other">Other</option>
        </Select>
        <Select value={state} onChange={(event) => setState(event.target.value)} aria-label="Status">
          <option value="">All statuses</option>
          <option value="OPEN">Open</option>
          <option value="PENDING_CUSTOMER">Pending customer</option>
          <option value="RESOLVED">Resolved</option>
          <option value="CLOSED">Closed</option>
        </Select>
        <Input
          name="q"
          placeholder="Search ticket or subject"
          value={q}
          onChange={(event) => setQ(event.target.value)}
        />
      </div>

      {tickets.length ? (
        <Card>
          <CardBody className="p-0">
            <Table caption="Ticket queue" minWidth="46rem">
              <thead>
                <tr>
                  <Th>Ticket</Th>
                  <Th>Customer</Th>
                  <Th>Category</Th>
                  <Th>Priority</Th>
                  <Th>Status</Th>
                  <Th>Updated</Th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((ticket) => (
                  <tr key={ticket.id}>
                    <Td>
                      <Link href={`/support-desk/tickets/${ticket.id}`} className="link-underline font-medium">
                        {ticket.ticketNumber}
                      </Link>
                      <div className="text-xs text-ink-500">{ticket.subject}</div>
                    </Td>
                    <Td>{ticket.user?.name ?? "—"}</Td>
                    <Td>{ticket.category}</Td>
                    <Td>
                      {ticket.safetyFlag ? <Badge tone="danger">Safety</Badge> : null}{" "}
                      <Badge tone="neutral">{ticket.priority}</Badge>
                    </Td>
                    <Td>
                      <Badge tone={statusTone[ticket.status] ?? "neutral"}>{ticket.status}</Badge>
                    </Td>
                    <Td>{new Date(ticket.updatedAt).toLocaleDateString("en-GB")}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </CardBody>
        </Card>
      ) : (
        <EmptyState
          icon={<Headphones className="size-5" aria-hidden="true" />}
          title="No tickets"
          description="The queue fills when customers submit support requests."
        />
      )}
    </div>
  );
}
