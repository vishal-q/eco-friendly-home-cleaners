import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Rating display. With no reviews the component says so instead of showing
 * invented numbers.
 */
export function Rating({
  value,
  count = 0,
  className,
}: {
  value?: number;
  count?: number;
  className?: string;
}) {
  const hasRating = typeof value === "number" && count > 0;

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div
        className="flex items-center gap-0.5"
        role="img"
        aria-label={
          hasRating
            ? `Rated ${value} out of 5 from ${count} reviews`
            : "No reviews yet"
        }
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={cn(
              "size-3.5",
              hasRating && star <= Math.round(value!)
                ? "fill-clay-500 text-clay-500"
                : "fill-transparent text-sand-400",
            )}
            aria-hidden="true"
          />
        ))}
      </div>
      <span className="text-xs text-ink-500">
        {hasRating ? `${value!.toFixed(1)} (${count})` : "No reviews yet"}
      </span>
    </div>
  );
}
