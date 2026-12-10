import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type BadgeTone =
  | "neutral"
  | "forest"
  | "sand"
  | "warning"
  | "danger"
  | "info"
  | "success";

const tones: Record<BadgeTone, string> = {
  neutral: "bg-sand-100 text-ink-700 border-sand-200",
  forest: "bg-forest-900 text-sand-50 border-forest-900",
  sand: "bg-sand-200 text-ink-800 border-sand-300",
  warning: "bg-warning-50 text-warning-700 border-warning-500/30",
  danger: "bg-danger-50 text-danger-700 border-danger-600/25",
  info: "bg-info-50 text-info-700 border-info-700/20",
  success: "bg-success-50 text-success-700 border-success-700/20",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[0.7rem] font-semibold tracking-wide",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
