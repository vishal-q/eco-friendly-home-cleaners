"use client";

import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { Alert } from "@/components/ui/alert";

type Feedback = {
  id: string;
  rating: number;
  title: string | null;
  body: string | null;
  status: string;
  createdAt: string;
  user: { name: string; email: string };
  product: { name: string };
};

export function FeedbackModeration() {
  const [items, setItems] = useState<Feedback[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  const load = useCallback(async () => {
    setStatus("loading");
    const response = await fetch("/api/v1/feedback?all=1", { cache: "no-store" });
    const body = await response.json().catch(() => null);
    if (!response.ok) {
      setStatus("error");
      return;
    }
    setItems(body.data as Feedback[]);
    setStatus("ready");
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function setStatusFor(id: string, newStatus: "APPROVED" | "REJECTED") {
    await fetch(`/api/v1/feedback/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    await load();
  }

  if (status === "loading") return <Skeleton className="h-48 w-full" rounded="lg" />;
  if (status === "error") return <Alert tone="danger" title="Feedback did not load">Try again later.</Alert>;

  if (!items.length) {
    return <EmptyState title="No feedback yet" description="Customer reviews appear here." />;
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <Card key={item.id}>
          <CardBody className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-medium text-ink-900">
                {item.user.name} — {item.product.name}
              </p>
              <Badge tone={item.status === "APPROVED" ? "success" : item.status === "REJECTED" ? "danger" : "warning"}>
                {item.status}
              </Badge>
            </div>
            <p className="text-sm text-ink-700">
              {item.rating}/5{item.title ? ` — ${item.title}` : ""}
            </p>
            {item.body ? <p className="text-sm text-ink-600">{item.body}</p> : null}
            <div className="flex gap-2">
              <Button size="sm" onClick={() => void setStatusFor(item.id, "APPROVED")}>
                Approve
              </Button>
              <Button size="sm" variant="outline" onClick={() => void setStatusFor(item.id, "REJECTED")}>
                Reject
              </Button>
            </div>
          </CardBody>
        </Card>
      ))}
    </div>
  );
}
