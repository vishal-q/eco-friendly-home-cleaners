"use client";

import { useEffect, useState } from "react";
import { CreditCard, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { useToast } from "@/components/ui/toast";
import { formatPrice } from "@/lib/utils";

type RazorpayResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: RazorpayResponse) => void;
  modal: { ondismiss: () => void };
  theme: { color: string };
  prefill?: { name?: string; email?: string };
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void };
  }
}

const SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";

function loadScript() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) return resolve(true);
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(window.Razorpay)));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

/**
 * Opens the hosted Razorpay checkout. No card field exists in our pages: the
 * provider collects card data in its own frame. The payment is only marked paid
 * after /api/v1/payments/verify accepts the server-side signature check.
 */
export function PayButton({
  orderId,
  orderNumber,
  amountMinor,
  currency,
  customerName,
  customerEmail,
}: {
  orderId: string;
  orderNumber: string;
  amountMinor: number;
  currency: string;
  customerName?: string;
  customerEmail?: string;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [state, setState] = useState<"idle" | "opening" | "verifying" | "cancelled">("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/v1/payments/config", { cache: "no-store" })
      .then((response) => response.json())
      .then((body) => {
        if (active) setConfigured(Boolean(body?.data?.configured));
      })
      .catch(() => {
        if (active) setConfigured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function pay() {
    setError(null);
    setState("opening");

    const ready = await loadScript();
    if (!ready) {
      setState("idle");
      setError("The payment window did not load. Check your connection and try again.");
      return;
    }

    const prepared = await fetch(`/api/v1/orders/${orderId}/pay`, { method: "POST" });
    const preparedBody = await prepared.json().catch(() => null);
    if (!prepared.ok) {
      setState("idle");
      setError(preparedBody?.error?.message ?? "Could not start the payment.");
      return;
    }

    const data = preparedBody.data as {
      keyId: string;
      providerOrderId: string;
      amountMinor: number;
      currency: string;
    };

    const checkout = new window.Razorpay!({
      key: data.keyId,
      amount: data.amountMinor,
      currency: data.currency,
      name: "Verde Home",
      description: `Order ${orderNumber}`,
      order_id: data.providerOrderId,
      prefill: { name: customerName, email: customerEmail },
      theme: { color: "#1f3d2b" },
      modal: {
        ondismiss: () => {
          setState("cancelled");
          toast({
            tone: "info",
            title: "Payment cancelled",
            description: "Your order is saved and unpaid. You can pay later.",
          });
        },
      },
      handler: (response) => {
        void (async () => {
          setState("verifying");
          const verified = await fetch("/api/v1/payments/verify", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(response),
          });
          const verifiedBody = await verified.json().catch(() => null);

          if (!verified.ok) {
            setState("idle");
            setError(
              verifiedBody?.error?.message ??
                "We could not verify the payment. Do not pay again. Contact support with your order number.",
            );
            return;
          }

          toast({ tone: "success", title: "Payment confirmed" });
          setState("idle");
          router.refresh();
        })();
      },
    });

    checkout.open();
    setState("idle");
  }

  if (configured === null) return null;

  if (!configured) {
    return (
      <Alert tone="warning" title="Payments are not switched on">
        The payment provider keys are not set on this server, so no payment can be
        taken. The order is saved and stays unpaid. Add the provider keys to enable
        payment.
      </Alert>
    );
  }

  return (
    <div className="space-y-2">
      <Button
        size="lg"
        className="w-full"
        loading={state === "opening" || state === "verifying"}
        loadingText={state === "verifying" ? "Checking payment" : "Opening payment"}
        onClick={() => void pay()}
        leftIcon={<CreditCard className="size-4" aria-hidden="true" />}
      >
        Pay {formatPrice(amountMinor, currency)} now
      </Button>
      <p className="flex items-start gap-1.5 text-xs text-ink-500">
        <ShieldCheck className="mt-px size-3.5 shrink-0" aria-hidden="true" />
        The provider collects your card details on its own secure page. We store
        only the payment reference. Test mode takes no real money.
      </p>
      {state === "cancelled" ? (
        <Alert tone="note" title="Payment cancelled">
          No money was taken. You can try again when you are ready.
        </Alert>
      ) : null}
      {error ? (
        <Alert tone="danger" title="Payment problem">
          {error}
        </Alert>
      ) : null}
      <p className="text-xs text-ink-400">
        Payment failed at the provider? The order stays unpaid and you can retry
        or cancel it below.
      </p>
    </div>
  );
}
