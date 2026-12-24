import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Target, Eye } from "lucide-react";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { buttonStyles } from "@/components/ui/button";
import { getAboutPage } from "@/lib/cms/data";
import { canPreviewCms } from "@/lib/cms/preview";
import { PreviewBanner } from "@/components/cms/preview-banner";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getAboutPage();
  return {
    title: page.seoTitle ?? page.title,
    description: page.seoDescription ?? page.summary,
  };
}

export default async function AboutPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const params = await searchParams;
  const preview = params.preview === "1" && (await canPreviewCms());
  const page = await getAboutPage(preview);
  const c = page.content;
  const banner = <PreviewBanner status={page.status} />;

  return (
    <div>
      {banner}
      <div className="container-page py-10 sm:py-12">
        <Breadcrumb
          items={[{ label: "Home", href: "/" }, { label: "About us" }]}
          className="mb-5"
        />
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div className="space-y-4">
            <p className="eyebrow">{c.eyebrow}</p>
            <h1 className="font-display text-4xl leading-tight text-forest-950 sm:text-5xl">
              {c.title}
            </h1>
            <p className="max-w-xl text-[1.02rem] leading-relaxed text-ink-600">
              {c.subtitle}
            </p>
          </div>
          {c.heroImageUrl ? (
            <div className="aspect-4/3 overflow-hidden rounded-2xl border border-sand-200 bg-sand-100 shadow-soft">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.heroImageUrl} alt={c.title} className="h-full w-full object-cover" />
            </div>
          ) : null}
        </div>
      </div>

      <section className="section border-y border-sand-200 bg-white">
        <div className="container-page grid gap-10 lg:grid-cols-2">
          <article className="space-y-2">
            <h2 className="font-display text-2xl text-forest-950">{c.backgroundTitle}</h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-ink-600">{c.backgroundBody}</p>
          </article>
          <article className="space-y-2">
            <h2 className="font-display text-2xl text-forest-950">{c.storyTitle}</h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-ink-600">{c.storyBody}</p>
          </article>
        </div>
      </section>

      <section className="section">
        <div className="container-page grid gap-6 lg:grid-cols-2">
          <article className="rounded-2xl border border-sand-200 bg-white p-7 shadow-soft">
            <span className="grid size-10 place-items-center rounded-full bg-forest-50 text-forest-700">
              <Target className="size-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-2xl text-forest-950">{c.missionTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">{c.missionBody}</p>
          </article>
          <article className="rounded-2xl border border-sand-200 bg-white p-7 shadow-soft">
            <span className="grid size-10 place-items-center rounded-full bg-forest-50 text-forest-700">
              <Eye className="size-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-2xl text-forest-950">{c.visionTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">{c.visionBody}</p>
          </article>
        </div>
      </section>

      {c.values?.length ? (
        <section className="section border-y border-sand-200 bg-white">
          <div className="container-page space-y-8">
            <h2 className="font-display text-3xl text-forest-950">{c.valuesTitle}</h2>
            <ul className="grid gap-5 md:grid-cols-3">
              {c.values.map((value) => (
                <li key={value.title} className="rounded-xl border border-sand-200 bg-sand-50/60 p-6">
                  <span className="grid size-9 place-items-center rounded-full bg-forest-900 text-sand-50">
                    <Check className="size-4" aria-hidden="true" />
                  </span>
                  <h3 className="mt-3 font-display text-xl text-forest-950">{value.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-600">{value.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {c.team?.length ? (
        <section className="section">
          <div className="container-page space-y-8">
            <h2 className="font-display text-3xl text-forest-950">{c.teamTitle}</h2>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {c.team.map((member) => (
                <li key={`${member.name}-${member.role}`} className="overflow-hidden rounded-2xl border border-sand-200 bg-white">
                  {member.imageUrl ? (
                    <div className="aspect-4/3 bg-sand-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={member.imageUrl}
                        alt={member.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : null}
                  <div className="p-5">
                    <h3 className="font-display text-xl text-forest-950">{member.name}</h3>
                    <p className="text-xs font-medium uppercase tracking-wide text-forest-700">{member.role}</p>
                    {member.bio ? <p className="mt-2 text-sm leading-relaxed text-ink-600">{member.bio}</p> : null}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {c.milestones?.length ? (
        <section className="section border-y border-sand-200 bg-white">
          <div className="container-page space-y-8">
            <h2 className="font-display text-3xl text-forest-950">{c.milestonesTitle}</h2>
            <ol className="space-y-4 border-l border-sand-300 pl-5">
              {c.milestones.map((milestone) => (
                <li key={`${milestone.year}-${milestone.title}`} className="relative">
                  <span className="absolute -left-[1.65rem] top-1.5 size-2.5 rounded-full bg-forest-700" />
                  <p className="text-xs font-semibold uppercase tracking-wide text-forest-700">{milestone.year}</p>
                  <h3 className="font-display text-xl text-forest-950">{milestone.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-600">{milestone.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      <section className="bg-forest-900 py-14 text-sand-50">
        <div className="container-page flex flex-col items-center gap-4 text-center">
          <h2 className="max-w-2xl font-display text-3xl text-sand-50">{c.ctaTitle}</h2>
          <p className="max-w-lg text-sm leading-relaxed text-sand-200/85">{c.ctaBody}</p>
          <Link href="/services" className={buttonStyles({ variant: "inverse", size: "lg" })}>
            Explore services <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
