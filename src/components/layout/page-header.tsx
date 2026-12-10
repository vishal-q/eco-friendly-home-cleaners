import type { ReactNode } from "react";

export function PageHeader({
  title,
  description,
  action,
  eyebrow,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  eyebrow?: string;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div className="space-y-1">
        {eyebrow ? (
          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-ink-400">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="font-display text-3xl text-forest-950">{title}</h1>
        {description ? (
          <p className="max-w-2xl text-sm leading-relaxed text-ink-500">
            {description}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  );
}
