import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Table shell. It scrolls horizontally on small screens and keeps a visible
 * caption for screen readers.
 */
export function Table({
  caption,
  children,
  className,
  minWidth = "40rem",
}: {
  caption: string;
  children: ReactNode;
  className?: string;
  minWidth?: string;
}) {
  return (
    <div className={cn("w-full overflow-x-auto", className)}>
      <table
        className="w-full border-collapse text-left text-sm"
        style={{ minWidth }}
      >
        <caption className="sr-only">{caption}</caption>
        {children}
      </table>
    </div>
  );
}

export function Th({
  children,
  className,
  align = "left",
}: {
  children: ReactNode;
  className?: string;
  align?: "left" | "right";
}) {
  return (
    <th
      scope="col"
      className={cn(
        "border-b border-sand-200 bg-sand-50/80 px-4 py-2.5 text-[0.72rem] font-semibold uppercase tracking-[0.1em] text-ink-500",
        align === "right" ? "text-right" : "text-left",
        className,
      )}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  className,
  align = "left",
  colSpan,
}: {
  children: ReactNode;
  className?: string;
  align?: "left" | "right";
  colSpan?: number;
}) {
  return (
    <td
      colSpan={colSpan}
      className={cn(
        "border-b border-sand-100 px-4 py-3 align-middle text-ink-700",
        align === "right" ? "text-right" : "text-left",
        className,
      )}
    >
      {children}
    </td>
  );
}
