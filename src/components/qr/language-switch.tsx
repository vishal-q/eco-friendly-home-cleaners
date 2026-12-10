"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";

export function LanguageSwitch({ current }: { current: "en-GB" | "hi-IN" }) {
  const router = useRouter();
  const params = useSearchParams();

  function switchTo(locale: "en-GB" | "hi-IN") {
    const next = new URLSearchParams(params.toString());
    next.set("lang", locale === "hi-IN" ? "hi" : "en");
    router.push(`?${next.toString()}`);
  }

  return (
    <div className="flex gap-2">
      <Button
        size="sm"
        variant={current === "en-GB" ? "primary" : "outline"}
        onClick={() => switchTo("en-GB")}
      >
        English
      </Button>
      <Button
        size="sm"
        variant={current === "hi-IN" ? "primary" : "outline"}
        onClick={() => switchTo("hi-IN")}
      >
        हिन्दी
      </Button>
    </div>
  );
}
