"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { ORDER_STATUSES, ORDER_STATUS_LABEL } from "@/lib/admin/constants";

export function OrderStatusForm({ orderId, status }: { orderId: string; status: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [next, setNext] = useState(status);
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const response = await fetch(`/api/v1/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    const body = await response.json().catch(() => null);
    setSaving(false);
    setConfirming(false);
    if (!response.ok) {
      toast({ tone: "error", title: "Order not updated", description: body?.error?.message });
      setNext(status);
      return;
    }
    toast({ tone: "success", title: "Order status updated", description: ORDER_STATUS_LABEL[next] ?? next });
    router.refresh();
  }

  return (
    <div className="flex flex-wrap items-end gap-2">
      <Select label="Order status" value={next} onChange={(event) => setNext(event.target.value)} className="w-52">
        {ORDER_STATUSES.map((value) => (
          <option key={value} value={value}>{ORDER_STATUS_LABEL[value]}</option>
        ))}
      </Select>
      <Button
        variant={next === "CANCELLED" ? "danger" : "primary"}
        disabled={next === status}
        onClick={() => setConfirming(true)}
      >
        {next === "CANCELLED" ? "Cancel order" : "Save status"}
      </Button>

      <ConfirmDialog
        open={confirming}
        tone={next === "CANCELLED" ? "danger" : "primary"}
        title={`Set the order to ${ORDER_STATUS_LABEL[next] ?? next}?`}
        description="This changes the order status only. Payment status comes from the payment provider and is never changed here."
        confirmLabel="Update order"
        loading={saving}
        onConfirm={() => void save()}
        onCancel={() => setConfirming(false)}
      />
    </div>
  );
}
