import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Briefcase, CalendarDays, MapPin } from "lucide-react";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { getCareersPage, getOpenJobs } from "@/lib/cms/data";
import { canPreviewCms } from "@/lib/cms/preview";
import { PreviewBanner } from "@/components/cms/preview-banner";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Careers",
  description: "Open roles and career opportunities at Renvyora.",
};

const TYPE_LABEL: Record<string, string> = {
  FULL_TIME: "Full time",
  PART_TIME: "Part time",
  CONTRACT: "Contract",
  INTERNSHIP: "Internship",
};

export default async function CareersPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const previewParams = await searchParams;
  const preview = previewParams.preview === "1" && (await canPreviewCms());
  const [page, jobs] = await Promise.all([getCareersPage(preview), getOpenJobs()]);
  const c = page.content;

  return (
    <div className="container-page py-10 sm:py-12">
      <PreviewBanner status={page.status} />
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: "Careers" }]}
        className="mb-5"
      />
      <div className="mb-8 max-w-2xl space-y-2">
        <p className="eyebrow">{c.eyebrow}</p>
        <h1 className="font-display text-4xl leading-tight text-forest-950">{c.title}</h1>
        <p className="text-[0.98rem] leading-relaxed text-ink-600">{c.subtitle}</p>
        <p className="text-sm leading-relaxed text-ink-500">{c.intro}</p>
      </div>

      {jobs.length ? (
        <ul className="grid gap-5 md:grid-cols-2">
          {jobs.map((job) => (
            <li key={job.id} className="flex flex-col gap-3 rounded-2xl border border-sand-200 bg-white p-6 shadow-soft">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="success">Open</Badge>
                <Badge tone="neutral">{TYPE_LABEL[job.employmentType] ?? job.employmentType}</Badge>
              </div>
              <h2 className="font-display text-2xl text-forest-950">{job.title}</h2>
              <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-500">
                <span className="inline-flex items-center gap-1.5">
                  <Briefcase className="size-3.5" aria-hidden="true" /> {job.department}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-3.5" aria-hidden="true" /> {job.location}
                </span>
                {job.applicationDeadline ? (
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="size-3.5" aria-hidden="true" />
                    Apply by {new Date(job.applicationDeadline).toLocaleDateString("en-GB")}
                  </span>
                ) : null}
              </p>
              <p className="line-clamp-3 text-sm leading-relaxed text-ink-600">{job.description}</p>
              <Link
                href={`/careers/${job.slug}`}
                className={buttonStyles({ variant: "outline", size: "md", className: "mt-auto self-start" })}
              >
                View role and apply <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={<Briefcase className="size-5" aria-hidden="true" />}
          title="No open roles"
          description={c.emptyMessage}
        />
      )}
    </div>
  );
}
