"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";

/** Destructive actions need a second, explicit click. */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  tone = "danger",
  loading = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  tone?: "danger" | "primary";
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={onCancel}
      onClose={onCancel}
      aria-labelledby="confirm-title"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-sand-200 bg-white p-0 shadow-lift backdrop:bg-forest-950/45"
    >
      <div className="space-y-2 border-b border-sand-200 px-5 py-4">
        <h2 id="confirm-title" className="font-display text-lg text-forest-950">
          {title}
        </h2>
        <p className="text-sm leading-relaxed text-ink-600">{description}</p>
      </div>
      <div className="flex justify-end gap-2 px-5 py-3.5">
        <Button variant="outline" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button
          variant={tone === "danger" ? "danger" : "primary"}
          onClick={onConfirm}
          loading={loading}
          loadingText="Working"
        >
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}
