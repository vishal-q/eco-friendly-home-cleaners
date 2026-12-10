import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Accordion } from "@/components/ui/accordion";
import { buttonStyles } from "@/components/ui/button";
import { PlaceholderNote } from "@/components/sections/placeholder-note";

export const metadata: Metadata = {
  title: "FAQs",
  description: "Answers about bottles, pods, preparation, refills and support.",
};

const groups = [
  {
    title: "Products and preparation",
    items: [
      {
        id: "q-prep",
        question: "How do I prepare a refill?",
        answer:
          "Fill the bottle to the marked line with water, add one pod, and wait for the time printed on the label. Replace the trigger and it is ready. The QR page for your batch repeats the same steps.",
      },
      {
        id: "q-water",
        question: "What kind of water should I use?",
        answer:
          "The label for your product will state the water type. It is not confirmed in this build, so follow the printed instruction when the product ships.",
      },
      {
        id: "q-reuse",
        question: "How many times can I reuse the bottle?",
        answer:
          "The bottle is designed for repeated refills. The care note on the label gives the rinse and replacement guidance.",
      },
      {
        id: "q-surfaces",
        question: "Which surfaces is each product for?",
        answer:
          "Each product page lists its intended use once the approved product content is loaded. Do not use a product on a surface that is not listed.",
      },
    ],
  },
  {
    title: "Orders, refills and subscriptions",
    items: [
      {
        id: "q-sub",
        question: "Can I get refills on a schedule?",
        answer:
          "Subscriptions are part of the product plan. The account area shows the planned screens; the live plan controls arrive with the subscription build.",
      },
      {
        id: "q-skip",
        question: "Can I pause or skip a delivery?",
        answer:
          "Yes, that is the plan for subscriptions. Pause, skip and cancel are designed into the account area and are not active yet.",
      },
      {
        id: "q-delivery",
        question: "How long does delivery take?",
        answer:
          "Delivery times and costs are set by the fulfilment partner and are not published in this build.",
      },
    ],
  },
  {
    title: "Safety and support",
    items: [
      {
        id: "q-ingredients",
        question: "Where can I find the ingredients?",
        answer:
          "The full list is published after the formulation and label are approved. See the ingredients and safety page for the disclosure policy.",
      },
      {
        id: "q-report",
        question: "How do I report a problem with a product?",
        answer:
          "Contact support with the product name, the batch code from the label and what happened. Safety reports are flagged for the quality team.",
      },
    ],
  },
];

export default function FaqsPage() {
  return (
    <div className="container-page py-10 sm:py-12">
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: "FAQs" }]}
        className="mb-5"
      />

      <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-14">
        <div className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <p className="eyebrow">Help</p>
          <h1 className="font-display text-4xl leading-tight text-forest-950">
            Frequently asked questions
          </h1>
          <p className="text-[0.98rem] leading-relaxed text-ink-600">
            The answers below describe the product system. Details that depend on
            the approved label or the fulfilment partner are marked as pending.
          </p>
          <Link href="/support" className={buttonStyles({ variant: "outline" })}>
            Go to support
          </Link>
          <PlaceholderNote />
        </div>

        <div className="space-y-10">
          {groups.map((group) => (
            <section key={group.title}>
              <h2 className="mb-2 font-display text-xl text-forest-950">
                {group.title}
              </h2>
              <Accordion
                items={group.items.map((item) => ({
                  id: item.id,
                  question: item.question,
                  answer: <p>{item.answer}</p>,
                }))}
              />
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
