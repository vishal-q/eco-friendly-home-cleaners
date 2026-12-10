"use client";

import { useEffect, useState } from "react";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { Alert } from "@/components/ui/alert";

type Summary = {
  total: number;
  purchases: number;
  reorders: number;
  qrScans: number;
  supportContacts: number;
  productViews: number;
  byName: { name: string; count: number }[];
};

export function AnalyticsDashboard() {
  const [data, setData] = useState<Summary | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    fetch("/api/v1/analytics/summary", { cache: "no-store" })
      .then((response) => response.json())
      .then((body) => {
        if (!body?.data) throw new Error("no data");
        setData(body.data as Summary);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  if (status === "loading") return <Skeleton className="h-48 w-full" rounded="lg" />;
  if (status === "error" || !data) {
    return <Alert tone="danger" title="Analytics did not load">Try again later.</Alert>;
  }

  const cards = [
    { label: "Total events", value: data.total },
    { label: "Product views", value: data.productViews },
    { label: "Purchases", value: data.purchases },
    { label: "Reorders", value: data.reorders },
    { label: "QR scans", value: data.qrScans },
    { label: "Support contacts", value: data.supportContacts },
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Card key={card.label}>
            <CardBody>
              <p className="text-xs uppercase tracking-[0.14em] text-ink-400">{card.label}</p>
              <p className="mt-2 font-display text-3xl text-forest-950">{card.value}</p>
            </CardBody>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader title="Events by name" />
        <CardBody>
          {data.byName.length ? (
            <ul className="space-y-2 text-sm">
              {data.byName.map((row) => (
                <li key={row.name} className="flex justify-between">
                  <span className="text-ink-700">{row.name}</span>
                  <span className="font-medium text-ink-900">{row.count}</span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="No events yet" description="Events appear as customers use the site." />
          )}
        </CardBody>
      </Card>
    </div>
  );
}
