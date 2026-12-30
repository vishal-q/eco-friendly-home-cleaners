import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Renvyora wordmark. SVG leaf icon keeps the premium botanical identity sharp
 * at every size without depending on icon font loading.
 */
export function Logo({
  tone = "dark",
  className,
  showTagline = false,
}: {
  tone?: "dark" | "light";
  className?: string;
  showTagline?: boolean;
}) {
  return (
    <Link
      href="/"
      aria-label="Home — Renvyora"
      className={cn(
        "group inline-flex items-center gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest-400",
        className,
      )}
    >
      {/* Premium circular mark with leaf motif */}
      <span
        className={cn(
          "grid size-9 place-items-center rounded-full border transition-transform duration-[var(--duration-fast)] group-hover:scale-105",
          tone === "light"
            ? "border-sand-50/25 bg-gradient-to-br from-sand-50/20 to-transparent"
            : "border-forest-800/15 bg-gradient-to-br from-forest-800 to-forest-950",
        )}
      >
        <svg
          viewBox="0 0 24 24"
          className={cn(
            "size-5",
            tone === "light" ? "text-sand-50" : "text-sand-100",
          )}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 20V9" />
          <path d="M12 9c0-3.3 2.3-5.6 6-5.7-.2 3.7-2.5 5.7-6 5.7Z" />
          <path d="M12 13c0-2.6-1.8-4.4-4.8-4.5.2 2.9 2 4.5 4.8 4.5Z" />
          <path d="M7 20h10" />
        </svg>
      </span>

      <span className="leading-none">
        <span
          className={cn(
            "block font-display text-[1.08rem] tracking-tight",
            tone === "light" ? "text-sand-50" : "text-forest-950",
          )}
        >
          Renvyora
        </span>
        {showTagline ? (
          <span
            className={cn(
              "mt-0.5 block text-[0.58rem] uppercase tracking-[0.24em]",
              tone === "light" ? "text-sand-300/70" : "text-ink-400",
            )}
          >
            Refillable cleaning
          </span>
        ) : null}
      </span>
    </Link>
  );
}
