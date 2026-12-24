import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { getPublishedPostBySlug } from "@/lib/cms/data";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);
  if (!post) return { title: "Article" };
  return {
    title: post.seoTitle ?? post.title,
    description: post.seoDescription ?? post.excerpt ?? undefined,
  };
}

async function loadPost(slug: string, preview: boolean) {
  if (preview) {
    const user = await getSessionUser();
    const canPreview = Boolean(
      user?.roles.some((role) =>
        ["ADMIN", "PRODUCT_CONTENT_MANAGER", "EDITOR"].includes(role),
      ),
    );
    if (canPreview) return prisma.blogPost.findUnique({ where: { slug } });
  }
  return getPublishedPostBySlug(slug);
}

export default async function BlogPostPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const post = await loadPost(slug, preview === "1");
  if (!post) notFound();

  const paragraphs = post.content
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);
  const tags = (post.tags ?? "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);

  return (
    <article className="container-page py-10 sm:py-12">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Blog", href: "/blog" },
          { label: post.title },
        ]}
        className="mb-5"
      />
      {post.status !== "PUBLISHED" ? (
        <div className="mb-5">
          <Badge tone="warning">Draft preview — not visible to the public</Badge>
        </div>
      ) : null}

      <header className="mx-auto max-w-3xl space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-500">
          {post.category ? <span className="font-medium text-forest-700">{post.category}</span> : null}
          <span>By {post.authorName}</span>
          {post.publishedAt ? (
            <span>{new Date(post.publishedAt).toLocaleDateString("en-GB")}</span>
          ) : null}
        </div>
        <h1 className="font-display text-4xl leading-tight text-forest-950 sm:text-5xl">
          {post.title}
        </h1>
        {post.excerpt ? (
          <p className="text-[1.02rem] leading-relaxed text-ink-600">{post.excerpt}</p>
        ) : null}
      </header>

      {post.featuredImageUrl ? (
        <div className="mx-auto mt-8 max-w-4xl overflow-hidden rounded-2xl border border-sand-200 bg-sand-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.featuredImageUrl} alt={post.title} className="h-auto w-full object-cover" />
        </div>
      ) : null}

      <div className="mx-auto mt-8 max-w-3xl space-y-4 text-[0.98rem] leading-relaxed text-ink-700">
        {paragraphs.map((block, index) => (
          <p key={index} className="whitespace-pre-line">{block}</p>
        ))}
      </div>

      {tags.length ? (
        <div className="mx-auto mt-8 flex max-w-3xl flex-wrap gap-2">
          {tags.map((tag) => (
            <Badge key={tag} tone="neutral">{tag}</Badge>
          ))}
        </div>
      ) : null}

      <div className="mx-auto mt-10 max-w-3xl">
        <Link href="/blog" className="text-sm font-medium text-forest-800 underline underline-offset-4">
          Back to all articles
        </Link>
      </div>
    </article>
  );
}
