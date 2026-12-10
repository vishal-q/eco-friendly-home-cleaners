import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

export type AlertTone = "info" | "success" | "warning" | "danger" | "note";

const tones: Record<AlertTone, { box: string; icon: ReactNode }> = {
  note: {
    box: "border-sand-300 bg-sand-100 text-ink-700",
    icon: <Info className="size-4 text-ink-500" aria-hidden="true" />,
  },
  info: {
    box: "border-info-700/20 bg-info-50 text-info-700",
    icon: <Info className="size-4" aria-hidden="true" />,
  },
  success: {
    box: "border-success-700/20 bg-success-50 text-success-700",
    icon: <CheckCircle2 className="size-4" aria-hidden="true" />,
  },
  warning: {
    box: "border-warning-500/30 bg-warning-50 text-warning-700",
    icon: <AlertTriangle className="size-4" aria-hidden="true" />,
  },
  danger: {
    box: "border-danger-600/25 bg-danger-50 text-danger-700",
    icon: <ShieldAlert className="size-4" aria-hidden="true" />,
  },
};

export function Alert({
  tone = "note",
  title,
  children,
  className,
}: {
  tone?: AlertTone;
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  const config = tones[tone];
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn(
        "flex gap-2.5 rounded-lg border p-3.5 text-sm leading-relaxed",
        config.box,
        className,
      )}
    >
      <span className="mt-0.5 shrink-0">{config.icon}</span>
      <div className="space-y-1">
        {title ? <p className="font-semibold">{title}</p> : null}
        <div>{children}</div>
      </div>
    </div>
  );
}
