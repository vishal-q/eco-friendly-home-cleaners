import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { TrendingUp } from "lucide-react";

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "default",
  trend,
}: {
  label: string;
  value: string;
  hint?: string;
  icon?: ReactNode;
  tone?: "default" | "warning" | "danger";
  trend?: { value: string; up: boolean };
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border bg-white p-5 shadow-[var(--shadow-soft)] transition-shadow hover:shadow-[var(--shadow-lift)]",
        tone === "warning"
          ? "border-warning-500/30 bg-gradient-to-br from-white to-warning-50/40"
          : tone === "danger"
            ? "border-danger-600/25 bg-gradient-to-br from-white to-danger-50/40"
            : "border-sand-200 bg-gradient-to-br from-white to-sand-50/60",
      )}
    >
      {/* Subtle pattern */}
      <div
        className="pointer-events-none absolute right-0 top-0 h-24 w-24 opacity-5"
        style={{
          background:
            "radial-gradient(circle at 100% 0%, currentColor 0%, transparent 70%)",
          color:
            tone === "warning"
              ? "#b07d28"
              : tone === "danger"
                ? "#a02a2a"
                : "#1a4a2c",
        }}
        aria-hidden="true"
      />

      <div className="flex items-start justify-between gap-3">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-ink-400">
          {label}
        </p>
        {icon ? (
          <span
            className={cn(
              "grid size-8 place-items-center rounded-xl",
              tone === "warning"
                ? "bg-warning-50 text-warning-700"
                : tone === "danger"
                  ? "bg-danger-50 text-danger-600"
                  : "bg-forest-50 text-forest-700",
            )}
          >
            {icon}
          </span>
        ) : null}
      </div>

      <p className="mt-3 font-display text-[2.1rem] font-light leading-none tracking-[-0.04em] text-forest-950">
        {value}
      </p>

      <div className="mt-2 flex items-center gap-2">
        {hint ? (
          <p className="text-[0.78rem] text-ink-400">{hint}</p>
        ) : null}
        {trend ? (
          <span
            className={cn(
              "ml-auto inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[0.68rem] font-semibold",
              trend.up
                ? "bg-success-50 text-success-700"
                : "bg-danger-50 text-danger-700",
            )}
          >
            <TrendingUp
              className={cn("size-2.5", !trend.up && "rotate-180")}
              aria-hidden="true"
            />
            {trend.value}
          </span>
        ) : null}
      </div>
    </div>
  );
}
