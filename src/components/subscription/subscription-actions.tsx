"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarClock,
  MapPin,
  PauseCircle,
  PlayCircle,
  SkipForward,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import type { SubscriptionView } from "@/lib/services/subscription.service";

type Address = {
  id: string;
  label: string | null;
  recipient: string;
  line1: string;
  city: string;
  postalCode: string;
  isDefault: boolean;
};

const intervals = [
  { value: "1", label: "Every 1 month" },
  { value: "2", label: "Every 2 months" },
  { value: "3", label: "Every 3 months" },
];

type Dialog = "interval" | "address" | "cancel" | null;

export function SubscriptionActions({
  subscription,
  onChanged,
  compact = false,
}: {
  subscription: SubscriptionView;
  onChanged?: () => void;
  compact?: boolean;
}) {
  const { toast } = useToast();
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [addressId, setAddressId] = useState(subscription.address?.id ?? "");
  const [intervalMonths, setIntervalMonths] = useState(
    String(subscription.intervalMonths),
  );
  const [reason, setReason] = useState("");
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cancelled = subscription.status === "CANCELLED";
  const paused = subscription.status === "PAUSED";

  function changed() {
    if (onChanged) onChanged();
    else router.refresh();
  }

  const loadAddresses = useCallback(async () => {
    setLoadingAddresses(true);
    setError(null);
    const response = await fetch("/api/v1/me/addresses", { cache: "no-store" });
    const body = await response.json().catch(() => null);
    setLoadingAddresses(false);
    if (!response.ok) {
      setError(body?.error?.message ?? "Addresses did not load.");
      return;
    }
    setAddresses(body.data as Address[]);
    const current = subscription.address?.id;
    setAddressId(
      current ?? (body.data as Address[]).find((item) => item.isDefault)?.id ?? "",
    );
  }, [subscription.address?.id]);

  useEffect(() => {
    if (dialog === "address") void loadAddresses();
  }, [dialog, loadAddresses]);

  async function send(action: string, payload?: unknown, successTitle?: string) {
    setBusy(action);
    const response = await fetch(
      `/api/v1/subscriptions/${subscription.id}/${action}`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload ?? {}),
      },
    );
    const body = await response.json().catch(() => null);
    setBusy(null);
    if (!response.ok) {
      toast({
        tone: "error",
        title: "The change was not saved",
        description: body?.error?.message ?? "Try again.",
      });
      return false;
    }
    if (successTitle) toast({ tone: "success", title: successTitle });
    changed();
    return true;
  }

  async function saveInterval() {
    setBusy("interval");
    const response = await fetch(`/api/v1/subscriptions/${subscription.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ intervalMonths: Number(intervalMonths) }),
    });
    const body = await response.json().catch(() => null);
    setBusy(null);
    if (!response.ok) {
      toast({
        tone: "error",
        title: "The interval was not changed",
        description: body?.error?.message,
      });
      return;
    }
    setDialog(null);
    toast({ tone: "success", title: "Delivery interval updated" });
    changed();
  }

  async function saveAddress() {
    if (!addressId) {
      setError("Choose a delivery address.");
      return;
    }
    setBusy("address");
    const response = await fetch(
      `/api/v1/subscriptions/${subscription.id}/address`,
      {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ addressId }),
      },
    );
    const body = await response.json().catch(() => null);
    setBusy(null);
    if (!response.ok) {
      setError(body?.error?.message ?? "The address was not changed.");
      return;
    }
    setDialog(null);
    toast({ tone: "success", title: "Delivery address updated" });
    changed();
  }

  async function confirmCancel() {
    const done = await send("cancel", { reason }, "Subscription cancelled");
    if (done) {
      setDialog(null);
      setReason("");
    }
  }

  if (cancelled) {
    return (
      <p className="text-sm text-ink-500">
        This plan is cancelled. You can start a new plan at any time.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {paused ? (
          <Button
            size={compact ? "sm" : "md"}
            loading={busy === "resume"}
            onClick={() => void send("resume", undefined, "Subscription resumed")}
            leftIcon={<PlayCircle className="size-4" aria-hidden="true" />}
          >
            Resume
          </Button>
        ) : (
          <Button
            size={compact ? "sm" : "md"}
            variant="outline"
            loading={busy === "pause"}
            onClick={() => void send("pause", undefined, "Subscription paused")}
            leftIcon={<PauseCircle className="size-4" aria-hidden="true" />}
          >
            Pause
          </Button>
        )}

        {!paused ? (
          <Button
            size={compact ? "sm" : "md"}
            variant="outline"
            loading={busy === "skip"}
            onClick={() => void send("skip", undefined, "Next delivery skipped")}
            leftIcon={<SkipForward className="size-4" aria-hidden="true" />}
          >
            Skip next delivery
          </Button>
        ) : null}

        <Button
          size={compact ? "sm" : "md"}
          variant="outline"
          onClick={() => setDialog("interval")}
          leftIcon={<CalendarClock className="size-4" aria-hidden="true" />}
        >
          Change interval
        </Button>

        <Button
          size={compact ? "sm" : "md"}
          variant="outline"
          onClick={() => setDialog("address")}
          leftIcon={<MapPin className="size-4" aria-hidden="true" />}
        >
          Change address
        </Button>

        {!compact ? (
          <Button
            variant="text"
            onClick={() => setDialog("cancel")}
            leftIcon={<XCircle className="size-4" aria-hidden="true" />}
          >
            Cancel subscription
          </Button>
        ) : null}
      </div>

      <Modal
        open={dialog === "interval"}
        onClose={() => setDialog(null)}
        title="Change the delivery interval"
        description="The next delivery date stays the same. The new interval applies after it."
        footer={
          <>
            <Button variant="outline" onClick={() => setDialog(null)}>
              Cancel
            </Button>
            <Button loading={busy === "interval"} onClick={() => void saveInterval()}>
              Save interval
            </Button>
          </>
        }
      >
        <Select
          label="Deliver every"
          name="intervalMonths"
          value={intervalMonths}
          onChange={(event) => setIntervalMonths(event.target.value)}
        >
          {intervals.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </Modal>

      <Modal
        open={dialog === "address"}
        onClose={() => setDialog(null)}
        title="Change the delivery address"
        description="Only saved addresses on your account can be used."
        footer={
          <>
            <Button variant="outline" onClick={() => setDialog(null)}>
              Cancel
            </Button>
            <Button loading={busy === "address"} onClick={() => void saveAddress()}>
              Save address
            </Button>
          </>
        }
      >
        {loadingAddresses ? (
          <p className="text-sm text-ink-500">Loading addresses…</p>
        ) : addresses.length ? (
          <div className="space-y-2">
            <Select
              label="Delivery address"
              name="addressId"
              value={addressId}
              onChange={(event) => setAddressId(event.target.value)}
              error={error ?? undefined}
            >
              {addresses.map((address) => (
                <option key={address.id} value={address.id}>
                  {address.recipient} — {address.line1}, {address.city}{" "}
                  {address.postalCode}
                  {address.isDefault ? " (default)" : ""}
                </option>
              ))}
            </Select>
            <p className="text-xs text-ink-500">
              Add a new address in{" "}
              <a className="underline" href="/account/addresses">
                your address book
              </a>
              .
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-sm text-ink-600">
              You have no saved address. Add one first.
            </p>
            <a className="text-sm text-forest-800 underline" href="/account/addresses">
              Go to addresses
            </a>
          </div>
        )}
      </Modal>

      <Modal
        open={dialog === "cancel"}
        onClose={() => setDialog(null)}
        title="Cancel this subscription?"
        description="No further deliveries are planned. Paid orders are not refunded here."
        footer={
          <>
            <Button variant="outline" onClick={() => setDialog(null)}>
              Keep the plan
            </Button>
            <Button
              variant="danger"
              loading={busy === "cancel"}
              onClick={() => void confirmCancel()}
            >
              Cancel subscription
            </Button>
          </>
        }
      >
        <Textarea
          label="Reason"
          optional
          name="reason"
          rows={3}
          value={reason}
          maxLength={300}
          onChange={(event) => setReason(event.target.value)}
        />
      </Modal>
    </div>
  );
}
