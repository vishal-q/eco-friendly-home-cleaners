import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MessageSquare, ShieldAlert } from "lucide-react";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Alert } from "@/components/ui/alert";
import { ContactForm } from "@/components/forms/contact-form";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Talk to the support team about an order, a product or a safety concern.",
};

const channels = [
  {
    icon: MessageSquare,
    title: "Support tickets",
    body: "The best route for an order question. A ticket keeps the history in one place.",
    href: "/account/support",
    linkLabel: "Open a ticket",
  },
  {
    icon: Mail,
    title: "Email",
    body: "The support address is added when the mailbox and sending domain are confirmed.",
    href: "/support",
    linkLabel: "Read the support page",
  },
  {
    icon: ShieldAlert,
    title: "Safety concern",
    body: "Reports about a product reaction or a damaged label are flagged for the quality team.",
    href: "/ingredients-and-safety",
    linkLabel: "Safety information",
  },
];

export default function ContactPage() {
  return (
    <div className="container-page py-10 sm:py-12">
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: "Contact" }]}
        className="mb-5"
      />

      <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <div className="space-y-6">
          <div className="space-y-2">
            <p className="eyebrow">Contact</p>
            <h1 className="font-display text-4xl leading-tight text-forest-950">
              Tell us what happened
            </h1>
            <p className="max-w-lg text-[0.98rem] leading-relaxed text-ink-600">
              Include the order number if you have one. For a safety concern,
              tell us the product name, the batch code from the label and what
              went wrong.
            </p>
          </div>

          <Alert tone="note" title="Response times are not published yet">
            Opening hours and reply targets will be set by the support team
            before launch. This page does not promise a response time.
          </Alert>

          <div className="grid gap-3 sm:grid-cols-2">
            {channels.map((channel) => {
              const Icon = channel.icon;
              return (
                <div
                  key={channel.title}
                  className="rounded-xl border border-sand-200 bg-white p-4"
                >
                  <Icon className="size-4 text-forest-600" aria-hidden="true" />
                  <h2 className="mt-2.5 font-display text-lg text-forest-950">
                    {channel.title}
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-ink-500">
                    {channel.body}
                  </p>
                  <Link
                    href={channel.href}
                    className="link-underline mt-2 inline-block text-xs font-medium text-forest-800"
                  >
                    {channel.linkLabel}
                  </Link>
                </div>
              );
            })}
          </div>

          <p className="flex items-start gap-2 text-xs leading-relaxed text-ink-500">
            <Clock className="mt-px size-3.5 shrink-0" aria-hidden="true" />
            The form on this page validates input on your device only. No message
            is transmitted until the support API is built.
          </p>
        </div>

        <div className="rounded-2xl border border-sand-200 bg-white p-6 shadow-soft sm:p-8">
          <h2 className="mb-5 font-display text-2xl text-forest-950">
            Send a message
          </h2>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
