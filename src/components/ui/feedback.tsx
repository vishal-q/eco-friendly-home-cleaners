import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Skeleton({
  className,
  rounded = "md",
}: {
  className?: string;
  rounded?: "sm" | "md" | "lg" | "full";
}) {
  const radius = {
    sm: "rounded-sm",
    md: "rounded-md",
    lg: "rounded-lg",
    full: "rounded-full",
  }[rounded];
  return (
    <span
      aria-hidden="true"
      className={cn(
        "block animate-pulse bg-sand-200/80",
        radius,
        className,
      )}
    />
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-sand-300 bg-sand-50/60 px-6 py-12 text-center",
        className,
      )}
    >
      {icon ? (
        <span className="grid size-11 place-items-center rounded-full bg-forest-50 text-forest-700">
          {icon}
        </span>
      ) : null}
      <h3 className="font-display text-lg text-forest-950">{title}</h3>
      <p className="max-w-md text-sm leading-relaxed text-ink-500">
        {description}
      </p>
      {action ? <div className="pt-1">{action}</div> : null}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description,
  action,
}: {
  title?: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-xl border border-danger-600/25 bg-danger-50 px-6 py-10 text-center"
    >
      <h3 className="font-display text-lg text-danger-700">{title}</h3>
      <p className="max-w-md text-sm text-danger-700/90">{description}</p>
      {action}
    </div>
  );
}
