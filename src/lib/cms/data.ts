import { prisma } from "@/db/prisma";
import {
  PAGE_DEFAULTS,
  defaultLegal,
  parseContent,
  type AboutContent,
  type CareersContent,
  type ContactContent,
  type HomeContent,
  type PageSlug,
  type ServicesContent,
} from "@/lib/cms/defaults";

export type PageData<T> = {
  title: string;
  summary: string;
  content: T;
  seoTitle: string | null;
  seoDescription: string | null;
  status: string;
  publishedAt: Date | null;
};

export async function getPublishedPage<T>(
  slug: PageSlug,
  preview = false,
): Promise<PageData<T>> {
  const fallback = PAGE_DEFAULTS[slug];
  const row = await prisma.contentPage.findUnique({
    where: { slug_locale: { slug, locale: "en-GB" } },
  });
  if (!row || (row.status !== "PUBLISHED" && !preview)) {
    return {
      title: fallback.title,
      summary: fallback.summary,
      content: parseContent<T>(null, fallback.content as unknown as T),
      seoTitle: null,
      seoDescription: null,
      status: "PUBLISHED",
      publishedAt: null,
    };
  }
  return {
    title: row.title,
    summary: row.summary ?? fallback.summary,
    content: parseContent<T>(row.content, fallback.content as unknown as T),
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    status: row.status,
    publishedAt: row.publishedAt,
  };
}

export const getHomePage = (preview = false) => getPublishedPage<HomeContent>("home", preview);
export const getAboutPage = (preview = false) => getPublishedPage<AboutContent>("about", preview);
export const getServicesPage = (preview = false) =>
  getPublishedPage<ServicesContent>("services", preview);
export const getContactPage = (preview = false) => getPublishedPage<ContactContent>("contact", preview);
export const getCareersPage = (preview = false) => getPublishedPage<CareersContent>("careers", preview);

export async function getPublishedFaqs(options?: {
  q?: string;
  category?: string;
}) {
  const q = options?.q?.trim();
  const category = options?.category?.trim();
  const rows = await prisma.faq.findMany({
    where: {
      locale: "en-GB",
      isPublished: true,
      ...(category ? { category } : {}),
      ...(q
        ? {
            OR: [
              { question: { contains: q } },
              { answer: { contains: q } },
            ],
          }
        : {}),
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return rows.map((row) => ({
    id: row.id,
    question: row.question,
    answer: row.answer,
    category: row.category ?? "General",
  }));
}

export async function getApprovedTestimonials(featuredOnly = false) {
  return prisma.testimonial.findMany({
    where: {
      status: "APPROVED",
      isPublished: true,
      ...(featuredOnly ? { isFeatured: true } : {}),
    },
    orderBy: [{ isFeatured: "desc" }, { reviewDate: "desc" }],
  });
}

export async function listPublishedPosts(options: {
  q?: string;
  page?: number;
  perPage?: number;
}) {
  const page = Math.max(1, options.page ?? 1);
  const perPage = Math.min(24, Math.max(1, options.perPage ?? 9));
  const q = options.q?.trim();
  const where = {
    status: "PUBLISHED",
    ...(q
      ? {
          OR: [
            { title: { contains: q } },
            { excerpt: { contains: q } },
            { content: { contains: q } },
            { category: { contains: q } },
            { tags: { contains: q } },
          ],
        }
      : {}),
  };
  const [items, total] = await Promise.all([
    prisma.blogPost.findMany({
      where,
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    prisma.blogPost.count({ where }),
  ]);
  return { items, total, page, perPage, totalPages: Math.max(1, Math.ceil(total / perPage)) };
}

export async function getPublishedPostBySlug(slug: string) {
  return prisma.blogPost.findFirst({
    where: { slug, status: "PUBLISHED" },
  });
}

export async function getOpenJobs() {
  return prisma.jobOpening.findMany({
    where: { status: "OPEN" },
    orderBy: { createdAt: "desc" },
  });
}

export async function getOpenJobBySlug(slug: string) {
  return prisma.jobOpening.findFirst({
    where: { slug, status: "OPEN" },
  });
}

export async function getActiveClients(type?: string) {
  return prisma.clientPartner.findMany({
    where: { isActive: true, ...(type ? { type } : {}) },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
}

export async function getPublishedLegal(slug: "privacy" | "terms", preview = false) {
  const fallback = defaultLegal[slug];
  const row = await prisma.legalDocument.findUnique({ where: { slug } });
  if (!row || (row.status !== "PUBLISHED" && !preview)) {
    return {
      slug,
      title: fallback.title,
      summary: fallback.summary,
      body: fallback.body,
      seoTitle: fallback.title,
      seoDescription: fallback.seoDescription,
      lastUpdated: null as Date | null,
      status: "PUBLISHED",
    };
  }
  return {
    slug,
    title: row.title,
    summary: row.summary ?? "",
    body: row.body,
    seoTitle: row.seoTitle ?? row.title,
    seoDescription: row.seoDescription ?? "",
    lastUpdated: row.lastUpdated,
    status: row.status,
  };
}

export type LegalSection = { heading: string; paragraphs: string[] };

/** Split legal body text into "## Heading" sections with paragraph/bullet lines. */
export function parseLegalBody(body: string): LegalSection[] {
  const sections: LegalSection[] = [];
  let current: LegalSection | null = null;
  for (const rawLine of body.replace(/\r\n/g, "\n").split("\n")) {
    const line = rawLine.trim();
    if (line.startsWith("## ")) {
      current = { heading: line.slice(3).trim(), paragraphs: [] };
      sections.push(current);
      continue;
    }
    if (!line) continue;
    if (!current) {
      current = { heading: "", paragraphs: [] };
      sections.push(current);
    }
    current.paragraphs.push(line);
  }
  return sections.filter((section) => section.heading || section.paragraphs.length);
}
