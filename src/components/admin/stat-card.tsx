import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "default",
}: {
  label: string;
  value: string;
  hint?: string;
  icon?: ReactNode;
  tone?: "default" | "warning" | "danger";
}) {
  return (
    <div
      className={cn(
        "rounded-xl border bg-white p-4 shadow-soft",
        tone === "warning"
          ? "border-warning-500/30"
          : tone === "danger"
            ? "border-danger-600/25"
            : "border-sand-200",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-ink-400">
          {label}
        </p>
        {icon ? <span className="text-ink-300">{icon}</span> : null}
      </div>
      <p className="mt-2 font-display text-3xl text-forest-950">{value}</p>
      {hint ? <p className="mt-1 text-xs text-ink-400">{hint}</p> : null}
    </div>
  );
}
