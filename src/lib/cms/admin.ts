import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/db/prisma";
import { badRequest, conflict, forbidden, notFound } from "@/lib/http/errors";
import type { SessionUser } from "@/lib/auth/session";
import { assertPublishPermission, isCmsAdmin } from "@/lib/cms/auth";
import {
  PAGE_DEFAULTS,
  defaultLegal,
  type PageSlug,
} from "@/lib/cms/defaults";

export const CMS_RESOURCES = [
  "pages",
  "legal",
  "blog",
  "jobs",
  "applications",
  "enquiries",
  "clients",
  "testimonials",
  "faqs",
  "media",
] as const;
export type CmsResource = (typeof CMS_RESOURCES)[number];

const slugField = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, "Enter a slug.")
  .max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens.");
const text = (max: number) => z.string().trim().max(max);
const optionalText = (max: number) =>
  z.string().trim().max(max).nullable().optional();

/** Empty string or null becomes null; undefined stays undefined for PATCH. */
function toDate(value: string | null | undefined): Date | null | undefined {
  if (value === undefined) return undefined;
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw badRequest("Enter a valid date.");
  return date;
}

function parse<T extends z.ZodTypeAny>(schema: T, body: unknown): z.infer<T> {
  return schema.parse(body ?? {});
}

const pageSlugs = Object.keys(PAGE_DEFAULTS) as PageSlug[];
const legalSlugs = ["privacy", "terms"] as const;

function revalidateSite() {
  revalidatePath("/", "layout");
}

async function audit(
  user: SessionUser,
  action: string,
  entityType: string,
  entityId: string | null,
  after?: Record<string, unknown>,
) {
  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      action,
      entityType,
      entityId,
      afterJson: after ? JSON.stringify(after) : null,
    },
  });
}

// ------------------------------------------------------------------ schemas

const blogSchema = z.object({
  slug: slugField,
  title: text(180).min(2, "Enter a title."),
  excerpt: optionalText(400),
  content: text(60000).min(1, "Write the article content."),
  featuredImageUrl: optionalText(600),
  authorName: text(120).min(2, "Enter the author name."),
  category: optionalText(100),
  tags: optionalText(300),
  seoTitle: optionalText(200),
  seoDescription: optionalText(400),
  status: z.enum(["DRAFT", "PUBLISHED"]).optional(),
});

const jobSchema = z.object({
  slug: slugField,
  title: text(150).min(2, "Enter a job title."),
  department: text(100).min(2, "Enter a department."),
  description: text(20000).min(10, "Describe the role."),
  qualifications: optionalText(8000),
  skills: optionalText(8000),
  employmentType: z
    .enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP"])
    .optional(),
  location: text(160).min(2, "Enter a location."),
  applicationDeadline: z.string().trim().max(40).nullable().optional(),
  status: z.enum(["DRAFT", "OPEN", "CLOSED"]).optional(),
});

const clientSchema = z.object({
  name: text(150).min(2, "Enter a name."),
  type: z.enum(["CLIENT", "PARTNER"]).optional(),
  category: optionalText(100),
  description: optionalText(1500),
  partnershipDetails: optionalText(3000),
  logoUrl: optionalText(600),
  websiteUrl: z
    .string()
    .trim()
    .max(400)
    .refine((value) => !value || /^https?:\/\//i.test(value), "Enter a full URL starting with http.")
    .nullable()
    .optional(),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
  isActive: z.boolean().optional(),
});

const testimonialSchema = z.object({
  customerName: text(120).min(2, "Enter the customer name."),
  customerRole: optionalText(120),
  avatarUrl: optionalText(600),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  content: text(4000).min(5, "Enter the review content."),
  relatedTo: optionalText(160),
  reviewDate: z.string().trim().max(40).nullable().optional(),
  isFeatured: z.boolean().optional(),
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(),
  isPublished: z.boolean().optional(),
});

const faqSchema = z.object({
  question: text(300).min(3, "Enter a question."),
  answer: text(8000).min(3, "Enter an answer."),
  category: optionalText(100),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
  isPublished: z.boolean().optional(),
});

const enquirySchema = z.object({
  status: z.enum(["NEW", "IN_PROGRESS", "RESOLVED", "ARCHIVED"]),
});

const applicationSchema = z.object({
  status: z.enum(["NEW", "REVIEWING", "SHORTLISTED", "REJECTED", "HIRED"]),
});

const pageSchema = z.object({
  title: text(200).min(2, "Enter a title.").optional(),
  summary: optionalText(1200),
  heroImageUrl: optionalText(600),
  seoTitle: optionalText(200),
  seoDescription: optionalText(400),
  content: z.record(z.string(), z.unknown()).optional(),
  status: z.enum(["DRAFT", "PUBLISHED"]).optional(),
});

const legalSchema = z.object({
  title: text(200).min(2, "Enter a title.").optional(),
  summary: optionalText(1200),
  body: text(80000).min(10, "Write the document content.").optional(),
  seoTitle: optionalText(200),
  seoDescription: optionalText(400),
  lastUpdated: z.string().trim().max(40).nullable().optional(),
  status: z.enum(["DRAFT", "PUBLISHED"]).optional(),
});

const mediaMetaSchema = z.object({
  altText: optionalText(300),
  kind: z.enum(["IMAGE", "LOGO", "TEAM", "BLOG", "PRODUCT"]).optional(),
});

// ------------------------------------------------------------------ list / get

export async function listResource(resource: CmsResource) {
  switch (resource) {
    case "pages": {
      const rows = await prisma.contentPage.findMany({
        where: { slug: { in: pageSlugs } },
      });
      return pageSlugs.map((slug) => {
        const row = rows.find((item) => item.slug === slug);
        const fallback = PAGE_DEFAULTS[slug];
        if (!row) {
          return {
            id: null,
            slug,
            title: fallback.title,
            summary: fallback.summary,
            heroImageUrl: null,
            seoTitle: null,
            seoDescription: null,
            content: fallback.content,
            status: "DEFAULT",
            publishedAt: null,
            updatedAt: null,
          };
        }
        return {
          id: row.id,
          slug: row.slug,
          title: row.title,
          summary: row.summary ?? "",
          heroImageUrl: row.heroImageUrl,
          seoTitle: row.seoTitle,
          seoDescription: row.seoDescription,
          content: safeJson(row.content),
          status: row.status,
          publishedAt: row.publishedAt,
          updatedAt: row.updatedAt,
        };
      });
    }
    case "legal": {
      const rows = await prisma.legalDocument.findMany({
        where: { slug: { in: [...legalSlugs] } },
      });
      return legalSlugs.map((slug) => {
        const row = rows.find((item) => item.slug === slug);
        const fallback = defaultLegal[slug];
        if (!row) {
          return {
            id: null,
            slug,
            title: fallback.title,
            summary: fallback.summary,
            body: fallback.body,
            seoTitle: fallback.title,
            seoDescription: fallback.seoDescription,
            lastUpdated: null,
            status: "DEFAULT",
            updatedAt: null,
          };
        }
        return {
          id: row.id,
          slug: row.slug,
          title: row.title,
          summary: row.summary ?? "",
          body: row.body,
          seoTitle: row.seoTitle,
          seoDescription: row.seoDescription,
          lastUpdated: row.lastUpdated,
          status: row.status,
          updatedAt: row.updatedAt,
        };
      });
    }
    case "blog":
      return prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
    case "jobs": {
      const rows = await prisma.jobOpening.findMany({
        orderBy: { createdAt: "desc" },
        include: { _count: { select: { applications: true } } },
      });
      return rows.map((row) => ({
        ...row,
        applicationCount: row._count.applications,
        _count: undefined,
      }));
    }
    case "applications": {
      const rows = await prisma.jobApplication.findMany({
        orderBy: { createdAt: "desc" },
        take: 300,
        include: {
          job: { select: { id: true, title: true, slug: true } },
          resume: { select: { id: true, fileName: true, sizeBytes: true } },
        },
      });
      return rows.map((row) => ({
        ...row,
        jobTitle: row.job.title,
        hasResume: Boolean(row.resume),
        resumeFileName: row.resume?.fileName ?? null,
      }));
    }
    case "enquiries":
      return prisma.contactEnquiry.findMany({
        orderBy: { createdAt: "desc" },
        take: 300,
      });
    case "clients":
      return prisma.clientPartner.findMany({
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      });
    case "testimonials":
      return prisma.testimonial.findMany({
        orderBy: [{ createdAt: "desc" }],
      });
    case "faqs":
      return prisma.faq.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      });
    case "media":
      return prisma.mediaAsset.findMany({
        orderBy: { createdAt: "desc" },
        take: 200,
        select: {
          id: true,
          fileName: true,
          mimeType: true,
          sizeBytes: true,
          kind: true,
          altText: true,
          createdAt: true,
        },
      });
  }
}

function safeJson(raw: string | null): Record<string, unknown> | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function getResourceItem(resource: CmsResource, id: string) {
  if (resource === "pages") {
    if (!pageSlugs.includes(id as PageSlug)) throw notFound("Page not found.");
    const items = (await listResource("pages")) as Record<string, unknown>[];
    const item = items.find((row) => row.slug === id);
    if (!item) throw notFound("Page not found.");
    return item;
  }
  if (resource === "legal") {
    if (!legalSlugs.includes(id as (typeof legalSlugs)[number])) {
      throw notFound("Document not found.");
    }
    const items = (await listResource("legal")) as Record<string, unknown>[];
    const item = items.find((row) => row.slug === id);
    if (!item) throw notFound("Document not found.");
    return item;
  }
  throw badRequest("Use the list endpoint for this resource.");
}

// ------------------------------------------------------------------ create

export async function createResource(
  resource: CmsResource,
  body: unknown,
  user: SessionUser,
) {
  let result: unknown;
  switch (resource) {
    case "blog": {
      const input = parse(blogSchema, body);
      assertPublishPermission(user, resource, input);
      const duplicate = await prisma.blogPost.findUnique({ where: { slug: input.slug } });
      if (duplicate) throw conflict("That blog slug is already in use.");
      const status = input.status ?? "DRAFT";
      result = await prisma.blogPost.create({
        data: {
          slug: input.slug,
          title: input.title,
          excerpt: input.excerpt || null,
          content: input.content,
          featuredImageUrl: input.featuredImageUrl || null,
          authorName: input.authorName,
          category: input.category || null,
          tags: input.tags || null,
          seoTitle: input.seoTitle || null,
          seoDescription: input.seoDescription || null,
          status,
          publishedAt: status === "PUBLISHED" ? new Date() : null,
        },
      });
      await audit(user, "blog.created", "BlogPost", (result as { id: string }).id, { slug: input.slug });
      break;
    }
    case "jobs": {
      const input = parse(jobSchema, body);
      assertPublishPermission(user, resource, input);
      const duplicate = await prisma.jobOpening.findUnique({ where: { slug: input.slug } });
      if (duplicate) throw conflict("That job slug is already in use.");
      result = await prisma.jobOpening.create({
        data: {
          slug: input.slug,
          title: input.title,
          department: input.department,
          description: input.description,
          qualifications: input.qualifications || null,
          skills: input.skills || null,
          employmentType: input.employmentType ?? "FULL_TIME",
          location: input.location,
          applicationDeadline: toDate(input.applicationDeadline) ?? null,
          status: input.status ?? "DRAFT",
        },
      });
      await audit(user, "job.created", "JobOpening", (result as { id: string }).id, { slug: input.slug });
      break;
    }
    case "clients": {
      const input = parse(clientSchema, body);
      result = await prisma.clientPartner.create({
        data: {
          name: input.name,
          type: input.type ?? "CLIENT",
          category: input.category || null,
          description: input.description || null,
          partnershipDetails: input.partnershipDetails || null,
          logoUrl: input.logoUrl || null,
          websiteUrl: input.websiteUrl || null,
          sortOrder: input.sortOrder ?? 0,
          isActive: input.isActive ?? true,
        },
      });
      await audit(user, "client.created", "ClientPartner", (result as { id: string }).id, { name: input.name });
      break;
    }
    case "testimonials": {
      const input = parse(testimonialSchema, body);
      if (!isCmsAdmin(user) && (input.status === "APPROVED" || input.isPublished)) {
        throw forbidden();
      }
      result = await prisma.testimonial.create({
        data: {
          customerName: input.customerName,
          customerRole: input.customerRole || null,
          avatarUrl: input.avatarUrl || null,
          rating: input.rating ?? 5,
          content: input.content,
          relatedTo: input.relatedTo || null,
          reviewDate: toDate(input.reviewDate) ?? new Date(),
          isFeatured: input.isFeatured ?? false,
          status: input.status ?? "PENDING",
          isPublished: input.isPublished ?? false,
        },
      });
      await audit(user, "testimonial.created", "Testimonial", (result as { id: string }).id);
      break;
    }
    case "faqs": {
      const input = parse(faqSchema, body);
      assertPublishPermission(user, resource, input);
      result = await prisma.faq.create({
        data: {
          question: input.question,
          answer: input.answer,
          category: input.category || null,
          sortOrder: input.sortOrder ?? 0,
          isPublished: input.isPublished ?? false,
          locale: "en-GB",
        },
      });
      await audit(user, "faq.created", "Faq", (result as { id: string }).id);
      break;
    }
    default:
      throw badRequest("This resource does not support creating items here.");
  }
  revalidateSite();
  return result;
}

// ------------------------------------------------------------------ update

export async function updateResource(
  resource: CmsResource,
  id: string,
  body: unknown,
  user: SessionUser,
) {
  let result: unknown;
  switch (resource) {
    case "pages": {
      if (!pageSlugs.includes(id as PageSlug)) throw notFound("Page not found.");
      const slug = id as PageSlug;
      const fallback = PAGE_DEFAULTS[slug];
      const input = parse(pageSchema, body);
      assertPublishPermission(user, resource, input);
      const existing = await prisma.contentPage.findUnique({
        where: { slug_locale: { slug, locale: "en-GB" } },
      });
      const status = input.status ?? existing?.status ?? "DRAFT";
      const data = {
        title: input.title ?? existing?.title ?? fallback.title,
        body: existing?.body ?? input.summary ?? fallback.summary,
        summary: input.summary !== undefined ? input.summary || null : existing?.summary ?? fallback.summary,
        heroImageUrl: input.heroImageUrl !== undefined ? input.heroImageUrl || null : existing?.heroImageUrl ?? null,
        seoTitle: input.seoTitle !== undefined ? input.seoTitle || null : existing?.seoTitle ?? null,
        seoDescription: input.seoDescription !== undefined ? input.seoDescription || null : existing?.seoDescription ?? null,
        content: input.content !== undefined
          ? JSON.stringify(input.content)
          : existing?.content ?? JSON.stringify(fallback.content),
        status,
        publishedAt: status === "PUBLISHED" ? existing?.publishedAt ?? new Date() : existing?.publishedAt ?? null,
        updatedById: user.id,
      };
      result = existing
        ? await prisma.contentPage.update({ where: { id: existing.id }, data })
        : await prisma.contentPage.create({
            data: { ...data, slug, locale: "en-GB" },
          });
      await audit(user, "page.updated", "ContentPage", id, { status });
      break;
    }
    case "legal": {
      if (!legalSlugs.includes(id as (typeof legalSlugs)[number])) throw notFound("Document not found.");
      const slug = id as "privacy" | "terms";
      const fallback = defaultLegal[slug];
      const input = parse(legalSchema, body);
      assertPublishPermission(user, resource, input);
      const existing = await prisma.legalDocument.findUnique({ where: { slug } });
      const data = {
        title: input.title ?? existing?.title ?? fallback.title,
        summary: input.summary !== undefined ? input.summary || null : existing?.summary ?? fallback.summary,
        body: input.body ?? existing?.body ?? fallback.body,
        seoTitle: input.seoTitle !== undefined ? input.seoTitle || null : existing?.seoTitle ?? fallback.title,
        seoDescription: input.seoDescription !== undefined ? input.seoDescription || null : existing?.seoDescription ?? fallback.seoDescription,
        lastUpdated: toDate(input.lastUpdated) ?? existing?.lastUpdated ?? new Date(),
        status: input.status ?? existing?.status ?? "DRAFT",
      };
      result = existing
        ? await prisma.legalDocument.update({ where: { id: existing.id }, data })
        : await prisma.legalDocument.create({ data: { ...data, slug } });
      await audit(user, "legal.updated", "LegalDocument", slug, { status: data.status });
      break;
    }
    case "blog": {
      const input = parse(blogSchema.partial(), body);
      assertPublishPermission(user, resource, input);
      const existing = await prisma.blogPost.findUnique({ where: { id } });
      if (!existing) throw notFound("Article not found.");
      if (input.slug && input.slug !== existing.slug) {
        const duplicate = await prisma.blogPost.findUnique({ where: { slug: input.slug } });
        if (duplicate) throw conflict("That blog slug is already in use.");
      }
      const status = input.status ?? existing.status;
      result = await prisma.blogPost.update({
        where: { id },
        data: {
          ...(input.slug ? { slug: input.slug } : {}),
          ...(input.title ? { title: input.title } : {}),
          ...(input.excerpt !== undefined ? { excerpt: input.excerpt || null } : {}),
          ...(input.content ? { content: input.content } : {}),
          ...(input.featuredImageUrl !== undefined ? { featuredImageUrl: input.featuredImageUrl || null } : {}),
          ...(input.authorName ? { authorName: input.authorName } : {}),
          ...(input.category !== undefined ? { category: input.category || null } : {}),
          ...(input.tags !== undefined ? { tags: input.tags || null } : {}),
          ...(input.seoTitle !== undefined ? { seoTitle: input.seoTitle || null } : {}),
          ...(input.seoDescription !== undefined ? { seoDescription: input.seoDescription || null } : {}),
          status,
          publishedAt: status === "PUBLISHED" ? existing.publishedAt ?? new Date() : existing.publishedAt,
        },
      });
      await audit(user, "blog.updated", "BlogPost", id, { status });
      break;
    }
    case "jobs": {
      const input = parse(jobSchema.partial(), body);
      assertPublishPermission(user, resource, input);
      const existing = await prisma.jobOpening.findUnique({ where: { id } });
      if (!existing) throw notFound("Job not found.");
      if (input.slug && input.slug !== existing.slug) {
        const duplicate = await prisma.jobOpening.findUnique({ where: { slug: input.slug } });
        if (duplicate) throw conflict("That job slug is already in use.");
      }
      result = await prisma.jobOpening.update({
        where: { id },
        data: {
          ...(input.slug ? { slug: input.slug } : {}),
          ...(input.title ? { title: input.title } : {}),
          ...(input.department ? { department: input.department } : {}),
          ...(input.description ? { description: input.description } : {}),
          ...(input.qualifications !== undefined ? { qualifications: input.qualifications || null } : {}),
          ...(input.skills !== undefined ? { skills: input.skills || null } : {}),
          ...(input.employmentType ? { employmentType: input.employmentType } : {}),
          ...(input.location ? { location: input.location } : {}),
          ...(input.applicationDeadline !== undefined
            ? { applicationDeadline: toDate(input.applicationDeadline) ?? null }
            : {}),
          ...(input.status ? { status: input.status } : {}),
        },
      });
      await audit(user, "job.updated", "JobOpening", id, { status: (result as { status: string }).status });
      break;
    }
    case "applications": {
      const input = parse(applicationSchema, body);
      const existing = await prisma.jobApplication.findUnique({ where: { id } });
      if (!existing) throw notFound("Application not found.");
      result = await prisma.jobApplication.update({
        where: { id },
        data: { status: input.status },
      });
      await audit(user, "application.updated", "JobApplication", id, { status: input.status });
      break;
    }
    case "enquiries": {
      const input = parse(enquirySchema, body);
      const existing = await prisma.contactEnquiry.findUnique({ where: { id } });
      if (!existing) throw notFound("Enquiry not found.");
      result = await prisma.contactEnquiry.update({
        where: { id },
        data: { status: input.status },
      });
      await audit(user, "enquiry.updated", "ContactEnquiry", id, { status: input.status });
      break;
    }
    case "clients": {
      const input = parse(clientSchema.partial(), body);
      const existing = await prisma.clientPartner.findUnique({ where: { id } });
      if (!existing) throw notFound("Client or partner not found.");
      result = await prisma.clientPartner.update({
        where: { id },
        data: {
          ...(input.name ? { name: input.name } : {}),
          ...(input.type ? { type: input.type } : {}),
          ...(input.category !== undefined ? { category: input.category || null } : {}),
          ...(input.description !== undefined ? { description: input.description || null } : {}),
          ...(input.partnershipDetails !== undefined ? { partnershipDetails: input.partnershipDetails || null } : {}),
          ...(input.logoUrl !== undefined ? { logoUrl: input.logoUrl || null } : {}),
          ...(input.websiteUrl !== undefined ? { websiteUrl: input.websiteUrl || null } : {}),
          ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
          ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        },
      });
      await audit(user, "client.updated", "ClientPartner", id);
      break;
    }
    case "testimonials": {
      const input = parse(testimonialSchema.partial(), body);
      if (
        !isCmsAdmin(user) &&
        (input.status === "APPROVED" || input.isPublished === true)
      ) {
        throw forbidden();
      }
      const existing = await prisma.testimonial.findUnique({ where: { id } });
      if (!existing) throw notFound("Testimonial not found.");
      result = await prisma.testimonial.update({
        where: { id },
        data: {
          ...(input.customerName ? { customerName: input.customerName } : {}),
          ...(input.customerRole !== undefined ? { customerRole: input.customerRole || null } : {}),
          ...(input.avatarUrl !== undefined ? { avatarUrl: input.avatarUrl || null } : {}),
          ...(input.rating !== undefined ? { rating: input.rating } : {}),
          ...(input.content ? { content: input.content } : {}),
          ...(input.relatedTo !== undefined ? { relatedTo: input.relatedTo || null } : {}),
          ...(input.reviewDate !== undefined ? { reviewDate: toDate(input.reviewDate) ?? existing.reviewDate } : {}),
          ...(input.isFeatured !== undefined ? { isFeatured: input.isFeatured } : {}),
          ...(input.status ? { status: input.status } : {}),
          ...(input.isPublished !== undefined ? { isPublished: input.isPublished } : {}),
        },
      });
      await audit(user, "testimonial.updated", "Testimonial", id, { status: (result as { status: string }).status });
      break;
    }
    case "faqs": {
      const input = parse(faqSchema.partial(), body);
      assertPublishPermission(user, resource, input);
      const existing = await prisma.faq.findUnique({ where: { id } });
      if (!existing) throw notFound("FAQ not found.");
      result = await prisma.faq.update({
        where: { id },
        data: {
          ...(input.question ? { question: input.question } : {}),
          ...(input.answer ? { answer: input.answer } : {}),
          ...(input.category !== undefined ? { category: input.category || null } : {}),
          ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
          ...(input.isPublished !== undefined ? { isPublished: input.isPublished } : {}),
        },
      });
      await audit(user, "faq.updated", "Faq", id);
      break;
    }
    case "media": {
      const input = parse(mediaMetaSchema, body);
      const existing = await prisma.mediaAsset.findUnique({
        where: { id },
        select: { id: true },
      });
      if (!existing) throw notFound("Media file not found.");
      result = await prisma.mediaAsset.update({
        where: { id },
        data: {
          ...(input.altText !== undefined ? { altText: input.altText || null } : {}),
          ...(input.kind ? { kind: input.kind } : {}),
        },
        select: {
          id: true,
          fileName: true,
          mimeType: true,
          sizeBytes: true,
          kind: true,
          altText: true,
          createdAt: true,
        },
      });
      await audit(user, "media.updated", "MediaAsset", id);
      break;
    }
    default:
      throw badRequest("This resource cannot be updated here.");
  }
  revalidateSite();
  return result;
}

// ------------------------------------------------------------------ delete

export async function deleteResource(
  resource: CmsResource,
  id: string,
  user: SessionUser,
) {
  if (!isCmsAdmin(user)) throw forbidden();
  switch (resource) {
    case "pages":
    case "legal":
      throw badRequest("This content cannot be deleted. You can unpublish it instead.");
    case "blog":
      await mustExist(prisma.blogPost.findUnique({ where: { id } }), "Article not found.");
      await prisma.blogPost.delete({ where: { id } });
      break;
    case "jobs":
      await mustExist(prisma.jobOpening.findUnique({ where: { id } }), "Job not found.");
      await prisma.jobOpening.delete({ where: { id } });
      break;
    case "applications":
      await mustExist(prisma.jobApplication.findUnique({ where: { id } }), "Application not found.");
      await prisma.jobApplication.delete({ where: { id } });
      break;
    case "enquiries":
      await mustExist(prisma.contactEnquiry.findUnique({ where: { id } }), "Enquiry not found.");
      await prisma.contactEnquiry.delete({ where: { id } });
      break;
    case "clients":
      await mustExist(prisma.clientPartner.findUnique({ where: { id } }), "Client or partner not found.");
      await prisma.clientPartner.delete({ where: { id } });
      break;
    case "testimonials":
      await mustExist(prisma.testimonial.findUnique({ where: { id } }), "Testimonial not found.");
      await prisma.testimonial.delete({ where: { id } });
      break;
    case "faqs":
      await mustExist(prisma.faq.findUnique({ where: { id } }), "FAQ not found.");
      await prisma.faq.delete({ where: { id } });
      break;
    case "media":
      await mustExist(prisma.mediaAsset.findUnique({ where: { id } }), "Media file not found.");
      await prisma.mediaAsset.delete({ where: { id } });
      break;
    default:
      throw badRequest("This resource cannot be deleted here.");
  }
  await audit(user, `${resource}.deleted`, resource, id);
  revalidateSite();
  return { id, deleted: true };
}

async function mustExist<T>(promise: Promise<T | null>, message: string): Promise<T> {
  const row = await promise;
  if (!row) throw notFound(message);
  return row;
}

// ------------------------------------------------------------------ media upload

export const IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
export const DOC_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

export async function uploadMedia(request: Request, user: SessionUser) {
  const form = await request.formData().catch(() => null);
  if (!form) throw badRequest("Send the file as multipart form data.");
  const file = form.get("file");
  if (!(file instanceof File)) throw badRequest("Choose a file to upload.");
  const kind = String(form.get("kind") ?? "IMAGE");
  const altText = String(form.get("altText") ?? "").trim().slice(0, 300);
  const allowDocs = kind === "DOCUMENT" || kind === "RESUME";
  if (!["IMAGE", "LOGO", "TEAM", "BLOG", "PRODUCT", "DOCUMENT"].includes(kind)) {
    throw badRequest("That media type is not allowed.");
  }
  if (file.size === 0) throw badRequest("The file is empty.");
  const maxBytes = (allowDocs ? 5 : 4) * 1024 * 1024;
  if (file.size > maxBytes) {
    throw badRequest(`File is too large. Maximum ${allowDocs ? 5 : 4} MB.`);
  }
  const allowed = allowDocs ? new Set([...DOC_TYPES, ...IMAGE_TYPES]) : IMAGE_TYPES;
  if (!allowed.has(file.type)) {
    throw badRequest("That file type is not allowed.");
  }
  const safeName =
    file.name.replace(/[^A-Za-z0-9._-]/g, "_").slice(0, 100) || "upload";
  const buffer = Buffer.from(await file.arrayBuffer());
  if (file.type === "application/pdf" && buffer.subarray(0, 5).toString() !== "%PDF-") {
    throw badRequest("The PDF file is not valid.");
  }
  if (file.type.startsWith("image/")) {
    const signatureOk =
      (file.type === "image/jpeg" && buffer[0] === 0xff && buffer[1] === 0xd8) ||
      (file.type === "image/png" &&
        buffer.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") ||
      (file.type === "image/gif" && buffer.subarray(0, 3).toString() === "GIF") ||
      (file.type === "image/webp" &&
        buffer.subarray(0, 4).toString() === "RIFF" &&
        buffer.subarray(8, 12).toString() === "WEBP");
    if (!signatureOk) throw badRequest("The image file is not valid.");
  }
  const asset = await prisma.mediaAsset.create({
    data: {
      fileName: safeName,
      mimeType: file.type,
      sizeBytes: file.size,
      kind,
      altText: altText || null,
      data: buffer,
      uploadedById: user.id,
    },
    select: {
      id: true,
      fileName: true,
      mimeType: true,
      sizeBytes: true,
      kind: true,
      altText: true,
      createdAt: true,
    },
  });
  await audit(user, "media.uploaded", "MediaAsset", asset.id, {
    fileName: safeName,
    kind,
  });
  revalidateSite();
  return { ...asset, url: `/api/v1/media/${asset.id}` };
}
