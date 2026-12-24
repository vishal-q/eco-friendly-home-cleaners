import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { PageHeader } from "@/components/layout/page-header";
import { PageEditor } from "@/components/admin/cms/content-editor";
import { PAGE_FIELDS } from "@/lib/cms/page-fields";

const PAGE_META: Record<
  string,
  { label: string; heading: string; description: string; publicHref: string }
> = {
  home: {
    label: "Homepage",
    heading: "Homepage management",
    description: "Edit the hero, company introduction, USPs, services, section headings, calls to action and contact information. Featured products, approved testimonials and published FAQs are pulled from their own modules.",
    publicHref: "/",
  },
  about: {
    label: "About us",
    heading: "About us management",
    description: "Edit the company background, story, mission, vision, values, team members, milestones and banner image.",
    publicHref: "/about",
  },
  services: {
    label: "Services",
    heading: "Services page content",
    description: "Edit the services page heading, introduction, service list and feature list. Products come from the live catalogue.",
    publicHref: "/services",
  },
  contact: {
    label: "Contact",
    heading: "Contact page content",
    description: "Edit the contact page text, email, phone, address, business hours and map link. Enquiries are managed under Contact and enquiries.",
    publicHref: "/contact",
  },
  careers: {
    label: "Careers",
    heading: "Careers page content",
    description: "Edit the careers page heading, introduction and empty state message. Job listings and applications are managed under Careers and applications.",
    publicHref: "/careers",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return { title: PAGE_META[slug] ? `${PAGE_META[slug].label} content` : "Page content" };
}

export default async function AdminCmsPageEditor({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const meta = PAGE_META[slug];
  if (!meta || !PAGE_FIELDS[slug]) notFound();
  const user = await getSessionUser();
  const canPublish = Boolean(user?.roles.includes("ADMIN"));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Website CMS"
        title={meta.heading}
        description={meta.description}
      />
      <PageEditor
        resource="pages"
        slug={slug}
        heading={meta.label}
        description={meta.description}
        fields={PAGE_FIELDS[slug]}
        publicHref={meta.publicHref}
        canPublish={canPublish}
      />
    </div>
  );
}
