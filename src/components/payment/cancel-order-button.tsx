"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

/** Cancels an unpaid order. The server refuses a paid order. */
export function CancelOrderButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, setPending] = useState(false);
  const [confirming, setConfirming] = useState(false);

  async function cancel() {
    setPending(true);
    const response = await fetch(`/api/v1/orders/${orderId}/cancel`, { method: "POST" });
    const body = await response.json().catch(() => null);
    setPending(false);
    if (!response.ok) {
      toast({
        tone: "error",
        title: "Order not cancelled",
        description: body?.error?.message,
      });
      return;
    }
    toast({ tone: "success", title: "Order cancelled" });
    router.refresh();
  }

  if (!confirming) {
    return (
      <Button variant="text" size="sm" onClick={() => setConfirming(true)}>
        Cancel this order
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-2 text-xs text-ink-600">
      <span>Cancel the unpaid order?</span>
      <Button variant="outline" size="sm" loading={pending} onClick={() => void cancel()}>
        Yes, cancel
      </Button>
      <Button variant="text" size="sm" onClick={() => setConfirming(false)}>
        Keep it
      </Button>
    </div>
  );
}
