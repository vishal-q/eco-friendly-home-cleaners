import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { listPublishedPosts } from "@/lib/cms/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blog and insights",
  description: "Guides, updates and insights about refillable home cleaning from Renvyora.",
};

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.slice(0, 80) : "";
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const result = await listPublishedPosts({ q, page, perPage: 9 });

  return (
    <div className="container-page py-10 sm:py-12">
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: "Blog" }]}
        className="mb-5"
      />
      <div className="mb-8 max-w-2xl space-y-2">
        <p className="eyebrow">Insights</p>
        <h1 className="font-display text-4xl leading-tight text-forest-950">Blog and insights</h1>
        <p className="text-[0.98rem] leading-relaxed text-ink-600">
          Guides, product updates and notes on refillable home cleaning.
        </p>
      </div>

      <form action="/blog" role="search" className="mb-8 flex max-w-lg gap-3">
        <label htmlFor="blog-search" className="sr-only">Search articles</label>
        <input
          id="blog-search"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Search articles"
          className="h-11 flex-1 rounded-lg border border-sand-300 bg-white px-3.5 text-sm text-ink-900 placeholder:text-ink-400 focus:border-forest-600"
        />
        <button type="submit" className={buttonStyles({ size: "md" })}>
          <Search className="size-4" aria-hidden="true" /> Search
        </button>
      </form>

      {result.items.length ? (
        <>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {result.items.map((post) => (
              <li key={post.id}>
                <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-soft">
                  {post.featuredImageUrl ? (
                    <Link href={`/blog/${post.slug}`} className="block aspect-16/9 bg-sand-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={post.featuredImageUrl} alt={post.title} className="h-full w-full object-cover" />
                    </Link>
                  ) : null}
                  <div className="flex flex-1 flex-col gap-2 p-5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-ink-500">
                      {post.category ? <span className="font-medium text-forest-700">{post.category}</span> : null}
                      {post.publishedAt ? (
                        <span>{new Date(post.publishedAt).toLocaleDateString("en-GB")}</span>
                      ) : null}
                    </div>
                    <h2 className="font-display text-xl text-forest-950">
                      <Link href={`/blog/${post.slug}`} className="hover:underline hover:underline-offset-4">
                        {post.title}
                      </Link>
                    </h2>
                    {post.excerpt ? (
                      <p className="text-sm leading-relaxed text-ink-600">{post.excerpt}</p>
                    ) : null}
                    <p className="mt-auto pt-2 text-xs text-ink-400">By {post.authorName}</p>
                  </div>
                </article>
              </li>
            ))}
          </ul>

          {result.totalPages > 1 ? (
            <nav aria-label="Blog pages" className="mt-10 flex items-center justify-center gap-2">
              {Array.from({ length: result.totalPages }).map((_, index) => {
                const target = index + 1;
                const href = `/blog?${new URLSearchParams({
                  ...(q ? { q } : {}),
                  ...(target > 1 ? { page: String(target) } : {}),
                }).toString()}`;
                return (
                  <Link
                    key={target}
                    href={href}
                    aria-current={target === result.page ? "page" : undefined}
                    className={buttonStyles({
                      variant: target === result.page ? "primary" : "outline",
                      size: "sm",
                    })}
                  >
                    {target}
                  </Link>
                );
              })}
            </nav>
          ) : null}
        </>
      ) : (
        <EmptyState
          title={q ? "No articles match your search" : "No articles published yet"}
          description={
            q
              ? "Try a different word or browse all articles."
              : "Published articles from the CMS appear here."
          }
          action={
            q ? (
              <Link href="/blog" className={buttonStyles({ variant: "outline" })}>
                Clear search
              </Link>
            ) : undefined
          }
        />
      )}
    </div>
  );
}
