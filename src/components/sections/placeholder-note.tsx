import { Info } from "lucide-react";

export function PlaceholderNote({ className }: { className?: string }) {
  return (
    <p
      className={
        "flex items-start gap-2 rounded-lg border border-sand-300 bg-sand-100/70 px-3.5 py-2.5 text-xs leading-relaxed text-ink-600 " +
        (className ?? "")
      }
    >
      <Info className="mt-px size-3.5 shrink-0 text-ink-400" aria-hidden="true" />
      <span>
        <strong className="font-semibold text-ink-800">Design preview.</strong>{" "}
        Product names, prices, contents and safety text are placeholders pending
        product and regulatory approval. Checkout, accounts and staff data are
        not live in this build.
      </span>
    </p>
  );
}
