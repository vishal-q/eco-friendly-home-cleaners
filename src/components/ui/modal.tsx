"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { IconButton } from "@/components/ui/button";

/**
 * Dialog built on the native <dialog> element, so focus trapping, Escape
 * handling and the top layer come from the browser.
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg";
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const width = {
    sm: "max-w-md",
    md: "max-w-xl",
    lg: "max-w-3xl",
  }[size];

  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-title"
      onClose={onClose}
      onCancel={onClose}
      className={`m-auto w-[calc(100%-2rem)] ${width} rounded-xl border border-sand-200 bg-white p-0 text-ink-900 shadow-lift backdrop:bg-forest-950/45 backdrop:backdrop-blur-sm`}
    >
      <div className="flex items-start justify-between gap-4 border-b border-sand-200 px-5 py-4">
        <div className="space-y-1">
          <h2 id="modal-title" className="font-display text-xl text-forest-950">
            {title}
          </h2>
          {description ? (
            <p className="text-sm text-ink-500">{description}</p>
          ) : null}
        </div>
        <IconButton label="Close dialog" variant="text" onClick={onClose}>
          <X className="size-4" aria-hidden="true" />
        </IconButton>
      </div>
      <div className="max-h-[70vh] overflow-y-auto px-5 py-4">{children}</div>
      {footer ? (
        <div className="flex flex-wrap justify-end gap-2 border-t border-sand-200 px-5 py-3.5">
          {footer}
        </div>
      ) : null}
    </dialog>
  );
}
