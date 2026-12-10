"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { Button, type ButtonSize, type ButtonVariant } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

/**
 * Adds the available lines of an old order to the cart at current prices.
 * Unavailable lines are reported. Old prices are never reused.
 */
export function ReorderButton({
  orderId,
  label = "Reorder",
  variant = "outline",
  size = "sm",
}: {
  orderId: string;
  label?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  async function reorder() {
    setLoading(true);
    const response = await fetch(`/api/v1/orders/${orderId}/reorder`, {
      method: "POST",
    });
    const body = await response.json().catch(() => null);
    setLoading(false);

    if (!response.ok) {
      toast({
        tone: "error",
        title: "Items were not added",
        description: body?.error?.message ?? "Try again.",
      });
      return;
    }

    const added = body.data.added as { name: string; quantity: number }[];
    const unavailable = body.data.unavailable as { name: string; reason: string }[];

    if (!added.length) {
      toast({
        tone: "error",
        title: "Nothing could be added",
        description: unavailable.map((item) => item.name).join(", "),
      });
      return;
    }

    toast({
      tone: unavailable.length ? "info" : "success",
      title: `${added.length} item${added.length === 1 ? "" : "s"} added to your bag`,
      description: unavailable.length
        ? `Not available: ${unavailable.map((item) => item.name).join(", ")}`
        : "Prices were checked again at today's prices.",
    });
    router.push("/cart");
    router.refresh();
  }

  return (
    <Button
      variant={variant}
      size={size}
      loading={loading}
      onClick={() => void reorder()}
      leftIcon={<RotateCcw className="size-3.5" aria-hidden="true" />}
    >
      {label}
    </Button>
  );
}
