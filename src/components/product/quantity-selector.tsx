"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 10,
  label = "Quantity",
  className,
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  label?: string;
  className?: string;
}) {
  return (
    <div className={cn("inline-flex flex-col gap-1.5", className)}>
      <span className="text-sm font-medium text-ink-800" id="qty-label">
        {label}
      </span>
      <div
        role="group"
        aria-labelledby="qty-label"
        className="inline-flex h-11 items-center rounded-lg border border-sand-300 bg-white"
      >
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          aria-label="Decrease quantity"
          className="grid h-full w-10 place-items-center rounded-l-lg text-ink-600 hover:bg-sand-100 disabled:opacity-40"
        >
          <Minus className="size-3.5" aria-hidden="true" />
        </button>
        <span
          aria-live="polite"
          className="min-w-9 text-center text-sm font-semibold text-ink-900"
        >
          {value}
        </span>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          aria-label="Increase quantity"
          className="grid h-full w-10 place-items-center rounded-r-lg text-ink-600 hover:bg-sand-100 disabled:opacity-40"
        >
          <Plus className="size-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
