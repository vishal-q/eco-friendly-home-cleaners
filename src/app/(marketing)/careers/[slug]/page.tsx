import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Briefcase, CalendarDays, MapPin } from "lucide-react";
import { prisma } from "@/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { getOpenJobBySlug } from "@/lib/cms/data";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ApplyForm } from "@/components/careers/apply-form";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

const TYPE_LABEL: Record<string, string> = {
  FULL_TIME: "Full time",
  PART_TIME: "Part time",
  CONTRACT: "Contract",
  INTERNSHIP: "Internship",
};

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const job = await getOpenJobBySlug(slug);
  if (!job) return { title: "Careers" };
  return {
    title: `${job.title} — Careers`,
    description: `${job.department} role at Renvyora in ${job.location}.`,
  };
}

async function loadJob(slug: string, preview: boolean) {
  if (preview) {
    const user = await getSessionUser();
    const canPreview = Boolean(
      user?.roles.some((role) =>
        ["ADMIN", "PRODUCT_CONTENT_MANAGER", "EDITOR"].includes(role),
      ),
    );
    if (canPreview) return prisma.jobOpening.findUnique({ where: { slug } });
  }
  return getOpenJobBySlug(slug);
}

function TextBlock({ text }: { text: string | null }) {
  if (!text) return null;
  return (
    <div className="space-y-2 text-sm leading-relaxed text-ink-700">
      {text
        .replace(/\r\n/g, "\n")
        .split(/\n+/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line, index) => (
          <p key={index} className={line.startsWith("- ") ? "pl-4" : undefined}>
            {line.replace(/^- /, "• ")}
          </p>
        ))}
    </div>
  );
}

export default async function CareerDetailPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const job = await loadJob(slug, preview === "1");
  if (!job) notFound();

  const deadlinePassed = Boolean(
    job.applicationDeadline && job.applicationDeadline.getTime() < Date.now(),
  );
  const open = job.status === "OPEN" && !deadlinePassed;

  return (
    <div className="container-page py-10 sm:py-12">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Careers", href: "/careers" },
          { label: job.title },
        ]}
        className="mb-5"
      />
      {job.status !== "OPEN" ? (
        <div className="mb-5">
          <Badge tone="warning">Draft preview — not visible to the public</Badge>
        </div>
      ) : null}

      <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6">
          <div className="space-y-2">
            <h1 className="font-display text-4xl leading-tight text-forest-950">{job.title}</h1>
            <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-600">
              <span className="inline-flex items-center gap-1.5">
                <Briefcase className="size-4" aria-hidden="true" /> {job.department}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4" aria-hidden="true" /> {job.location}
              </span>
              <span>{TYPE_LABEL[job.employmentType] ?? job.employmentType}</span>
              {job.applicationDeadline ? (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="size-4" aria-hidden="true" />
                  Deadline {new Date(job.applicationDeadline).toLocaleDateString("en-GB")}
                </span>
              ) : null}
            </p>
          </div>

          <section className="space-y-2">
            <h2 className="font-display text-2xl text-forest-950">Job description</h2>
            <TextBlock text={job.description} />
          </section>

          {job.qualifications ? (
            <section className="space-y-2">
              <h2 className="font-display text-2xl text-forest-950">Qualifications</h2>
              <TextBlock text={job.qualifications} />
            </section>
          ) : null}

          {job.skills ? (
            <section className="space-y-2">
              <h2 className="font-display text-2xl text-forest-950">Skills and experience</h2>
              <TextBlock text={job.skills} />
            </section>
          ) : null}

          <Link href="/careers" className="inline-block text-sm font-medium text-forest-800 underline underline-offset-4">
            Back to all roles
          </Link>
        </div>

        <div className="rounded-2xl border border-sand-200 bg-white p-6 shadow-soft">
          <h2 className="mb-4 font-display text-2xl text-forest-950">Apply for this role</h2>
          {open ? (
            <ApplyForm jobSlug={job.slug} jobTitle={job.title} />
          ) : (
            <p className="text-sm leading-relaxed text-ink-600">
              {deadlinePassed
                ? "The application deadline for this role has passed."
                : "This role is not open for applications right now."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
