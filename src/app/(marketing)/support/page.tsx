import type { Metadata } from "next";
import Link from "next/link";
import {
  BookOpen,
  LifeBuoy,
  Mail,
  MessageSquare,
  Package,
  ShieldAlert,
} from "lucide-react";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { buttonStyles } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { PlaceholderNote } from "@/components/sections/placeholder-note";

export const metadata: Metadata = {
  title: "Support",
  description: "Help with products, orders, subscriptions and safety reports.",
};

const topics = [
  {
    icon: Package,
    title: "An order or delivery",
    body: "Check the order status in your account, or open a ticket with the order number.",
    action: { href: "/account/orders", label: "View orders" },
  },
  {
    icon: BookOpen,
    title: "Preparing a product",
    body: "Read the approved steps on the label, the printed card and the QR page.",
    action: { href: "/how-it-works", label: "How it works" },
  },
  {
    icon: MessageSquare,
    title: "Refills and subscriptions",
    body: "Change a plan, skip a delivery or cancel from the account area.",
    action: { href: "/account/subscriptions", label: "Manage subscriptions" },
  },
  {
    icon: ShieldAlert,
    title: "A safety concern",
    body: "Report the product, the batch code and what happened. These go to the quality team.",
    action: { href: "/contact", label: "Report a concern" },
  },
];

export default function SupportPage() {
  return (
    <div className="container-page py-10 sm:py-12">
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: "Support" }]}
        className="mb-5"
      />

      <div className="max-w-2xl space-y-3">
        <p className="eyebrow">Help centre</p>
        <h1 className="font-display text-4xl leading-tight text-forest-950">
          How can we help?
        </h1>
        <p className="text-[0.98rem] leading-relaxed text-ink-600">
          Start with a topic below. If you cannot find the answer, send a message
          and the support team will pick it up.
        </p>
      </div>

      <div className="mt-8">
        <PlaceholderNote />
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {topics.map((topic) => {
          const Icon = topic.icon;
          return (
            <article
              key={topic.title}
              className="flex flex-col rounded-xl border border-sand-200 bg-white p-5 transition-colors hover:border-sand-300"
            >
              <span className="grid size-9 place-items-center rounded-full bg-forest-50 text-forest-700">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <h2 className="mt-3 font-display text-xl text-forest-950">
                {topic.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-600">
                {topic.body}
              </p>
              <Link
                href={topic.action.href}
                className="link-underline mt-4 self-start text-sm font-medium text-forest-800"
              >
                {topic.action.label}
              </Link>
            </article>
          );
        })}
      </div>

      <div className="mt-8 flex flex-col justify-between gap-4 rounded-2xl border border-sand-200 bg-sand-100/60 p-6 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <LifeBuoy className="mt-0.5 size-5 text-forest-700" aria-hidden="true" />
          <div>
            <h2 className="font-display text-xl text-forest-950">
              Still stuck?
            </h2>
            <p className="text-sm text-ink-600">
              Send a message with as much detail as you can.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/contact" className={buttonStyles({ size: "md" })}>
            <Mail className="size-4" aria-hidden="true" />
            Contact support
          </Link>
          <Link
            href="/faqs"
            className={buttonStyles({ variant: "outline", size: "md" })}
          >
            Read the FAQs
          </Link>
        </div>
      </div>

      <div className="mt-6">
        <Alert tone="note" title="Account support is not connected yet">
          The ticket list and reply screens are designed, but sign-in and the
          ticket API arrive in later phases. Nothing you type is stored in this
          build.
        </Alert>
      </div>
    </div>
  );
}
