import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ContactForm } from "@/components/forms/contact-form";
import { getContactPage } from "@/lib/cms/data";
import { canPreviewCms } from "@/lib/cms/preview";
import { PreviewBanner } from "@/components/cms/preview-banner";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getContactPage();
  return {
    title: page.seoTitle ?? page.title,
    description: page.seoDescription ?? page.summary,
  };
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const previewParams = await searchParams;
  const preview = previewParams.preview === "1" && (await canPreviewCms());
  const page = await getContactPage(preview);
  const c = page.content;

  return (
    <div className="container-page py-10 sm:py-12">
      <PreviewBanner status={page.status} />
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: "Contact" }]}
        className="mb-5"
      />

      <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <div className="space-y-6">
          <div className="space-y-2">
            <p className="eyebrow">{c.eyebrow}</p>
            <h1 className="font-display text-4xl leading-tight text-forest-950">
              {c.title}
            </h1>
            <p className="max-w-lg text-[0.98rem] leading-relaxed text-ink-600">
              {c.subtitle}
            </p>
          </div>

          <ul className="grid gap-3 sm:grid-cols-2">
            {c.email ? (
              <li className="rounded-xl border border-sand-200 bg-white p-4">
                <Mail className="size-4 text-forest-600" aria-hidden="true" />
                <h2 className="mt-2.5 font-display text-lg text-forest-950">Email</h2>
                <a href={`mailto:${c.email}`} className="mt-1 inline-block break-all text-sm text-forest-800 underline underline-offset-4">
                  {c.email}
                </a>
              </li>
            ) : null}
            {c.phone ? (
              <li className="rounded-xl border border-sand-200 bg-white p-4">
                <Phone className="size-4 text-forest-600" aria-hidden="true" />
                <h2 className="mt-2.5 font-display text-lg text-forest-950">Phone</h2>
                <a href={`tel:${c.phone.replace(/\s+/g, "")}`} className="mt-1 inline-block text-sm text-forest-800 underline underline-offset-4">
                  {c.phone}
                </a>
              </li>
            ) : null}
            {c.address ? (
              <li className="rounded-xl border border-sand-200 bg-white p-4">
                <MapPin className="size-4 text-forest-600" aria-hidden="true" />
                <h2 className="mt-2.5 font-display text-lg text-forest-950">Address</h2>
                <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink-500">{c.address}</p>
              </li>
            ) : null}
            {c.hours ? (
              <li className="rounded-xl border border-sand-200 bg-white p-4">
                <Clock className="size-4 text-forest-600" aria-hidden="true" />
                <h2 className="mt-2.5 font-display text-lg text-forest-950">Business hours</h2>
                <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink-500">{c.hours}</p>
              </li>
            ) : null}
          </ul>

          <div className="rounded-xl border border-sand-200 bg-sand-50/60 p-4">
            <h2 className="font-display text-lg text-forest-950">Location</h2>
            <p className="mt-1 text-sm text-ink-600">{c.mapNote}</p>
            {c.mapUrl ? (
              <a
                href={c.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline mt-2 inline-block text-xs font-medium text-forest-800"
              >
                Open map location
              </a>
            ) : null}
          </div>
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
