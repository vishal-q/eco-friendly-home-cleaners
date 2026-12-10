import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export type AccordionItem = {
  id: string;
  question: string;
  answer: ReactNode;
};

/**
 * Native details/summary accordion. It works without JavaScript, keeps
 * keyboard support from the browser and needs no state.
 */
export function Accordion({
  items,
  className,
  defaultOpenId,
}: {
  items: AccordionItem[];
  className?: string;
  defaultOpenId?: string;
}) {
  return (
    <div className={cn("divide-y divide-sand-200", className)}>
      {items.map((item) => (
        <details
          key={item.id}
          open={item.id === defaultOpenId}
          className="group py-1"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-[1.02rem] font-medium text-forest-950 marker:hidden hover:text-forest-700 [&::-webkit-details-marker]:hidden">
            {item.question}
            <Plus
              className="size-4 shrink-0 text-forest-600 transition-transform duration-200 group-open:rotate-45"
              aria-hidden="true"
            />
          </summary>
          <div className="pb-5 pr-8 text-sm leading-relaxed text-ink-600">
            {item.answer}
          </div>
        </details>
      ))}
    </div>
  );
}
