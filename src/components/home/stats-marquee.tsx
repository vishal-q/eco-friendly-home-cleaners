/**
 * Animated marquee trust bar — pure CSS, no JS library needed.
 * Shows brand trust signals in an infinite horizontal scroll.
 */

const items = [
  "✦ Glass bottle",
  "✦ Dissolvable pods",
  "✦ QR preparation steps",
  "✦ Refill subscription",
  "✦ No plastic bottles",
  "✦ Reusable packaging",
  "✦ Batch traceability",
  "✦ Clear ingredients",
  "✦ Support included",
];

export function StatsMarquee() {
  const doubled = [...items, ...items];

  return (
    <div
      className="overflow-hidden border-y border-sand-200 bg-forest-950 py-3.5"
      aria-hidden="true"
    >
      <div className="marquee-track gap-10">
        {doubled.map((item, index) => (
          <span
            key={index}
            className="shrink-0 font-sans text-[0.72rem] font-medium uppercase tracking-[0.18em] text-sand-300/70"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
