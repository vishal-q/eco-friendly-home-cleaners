import type { Metadata } from "next";
import Link from "next/link";
import {
  Briefcase,
  Building2,
  FileText,
  HelpCircle,
  Home,
  Image as ImageIcon,
  Info,
  Mail,
  MessageSquareQuote,
  ScrollText,
  Sparkles,
} from "lucide-react";
import { prisma } from "@/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardBody } from "@/components/ui/card";

export const metadata: Metadata = { title: "Website CMS" };

export default async function AdminCmsPage() {
  const user = await getSessionUser();
  const role = user?.roles.includes("ADMIN")
    ? "Super Admin"
    : user?.roles.includes("PRODUCT_CONTENT_MANAGER")
      ? "Content Admin"
      : "Editor";

  const [
    posts,
    draftPosts,
    jobs,
    openJobs,
    applications,
    newEnquiries,
    clients,
    testimonials,
    pendingTestimonials,
    faqs,
  ] = await Promise.all([
    prisma.blogPost.count(),
    prisma.blogPost.count({ where: { status: "DRAFT" } }),
    prisma.jobOpening.count(),
    prisma.jobOpening.count({ where: { status: "OPEN" } }),
    prisma.jobApplication.count(),
    prisma.contactEnquiry.count({ where: { status: "NEW" } }),
    prisma.clientPartner.count(),
    prisma.testimonial.count(),
    prisma.testimonial.count({ where: { status: "PENDING" } }),
    prisma.faq.count(),
  ]);

  const modules = [
    { href: "/admin/cms/pages/home", title: "Homepage management", icon: Home, note: "Hero, services, USPs, testimonials and CTA content" },
    { href: "/admin/cms/pages/about", title: "About us management", icon: Info, note: "Story, mission, vision, values, team and milestones" },
    { href: "/admin/cms/services", title: "Services and products", icon: Sparkles, note: "Services page content and links to the catalogue" },
    { href: "/admin/cms/blog", title: "Blog management", icon: FileText, note: `${posts} articles (${draftPosts} drafts)` },
    { href: "/admin/cms/careers", title: "Careers and applications", icon: Briefcase, note: `${openJobs} open of ${jobs} roles, ${applications} applications` },
    { href: "/admin/cms/enquiries", title: "Contact and enquiries", icon: Mail, note: `${newEnquiries} new enquiries` },
    { href: "/admin/cms/clients", title: "Clients and partners", icon: Building2, note: `${clients} entries` },
    { href: "/admin/cms/testimonials", title: "Testimonials management", icon: MessageSquareQuote, note: `${testimonials} reviews, ${pendingTestimonials} awaiting approval` },
    { href: "/admin/cms/faqs", title: "FAQ management", icon: HelpCircle, note: `${faqs} questions` },
    { href: "/admin/cms/legal", title: "Privacy policy and terms", icon: ScrollText, note: "Legal documents and last updated dates" },
    { href: "/admin/cms/media", title: "Media library", icon: ImageIcon, note: "Images, logos, banners and documents" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`Website CMS · ${role}`}
        title="Website CMS"
        description="Manage every public page and its content. Published changes go live immediately. Drafts stay private until a Super Admin publishes them."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {modules.map((module) => {
          const Icon = module.icon;
          return (
            <Link
              key={module.href}
              href={module.href}
              className="group rounded-xl border border-sand-200 bg-white p-5 transition-colors hover:border-forest-400 hover:bg-forest-50/40"
            >
              <span className="grid size-10 place-items-center rounded-full bg-forest-50 text-forest-700">
                <Icon className="size-4.5" aria-hidden="true" />
              </span>
              <h2 className="mt-3 font-display text-lg text-forest-950">{module.title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-500">{module.note}</p>
            </Link>
          );
        })}
      </div>

      <Card>
        <CardBody className="text-sm leading-relaxed text-ink-600">
          <strong className="text-ink-900">Permissions:</strong> Super Admin can create, edit, publish, unpublish and delete all content. Content Admin can create, edit and upload media, and submits drafts for publication. Editor can create and edit drafts and preview content. Only a Super Admin can publish or delete content.
        </CardBody>
      </Card>
    </div>
  );
}
