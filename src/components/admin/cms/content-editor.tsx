"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, Save } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import {
  itemsToText,
  linesToText,
  textToItems,
  textToLines,
} from "@/lib/cms/defaults";
import type { PageField } from "@/lib/cms/page-fields";

type PageRecord = {
  slug: string;
  title: string;
  summary: string | null;
  heroImageUrl?: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  content?: Record<string, unknown> | null;
  body?: string;
  lastUpdated?: string | null;
  status: string;
};

export function PageEditor({
  resource,
  slug,
  heading,
  description,
  fields,
  publicHref,
  mode = "page",
  canPublish,
}: {
  resource: "pages" | "legal";
  slug: string;
  heading: string;
  description: string;
  fields?: PageField[];
  publicHref: string;
  mode?: "page" | "legal";
  canPublish: boolean;
}) {
  const { toast } = useToast();
  const endpoint = `/api/v1/admin/cms/${resource}/${slug}`;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("DRAFT");
  const [meta, setMeta] = useState({
    title: "",
    summary: "",
    seoTitle: "",
    seoDescription: "",
    heroImageUrl: "",
    lastUpdated: "",
  });
  const [content, setContent] = useState<Record<string, unknown>>({});
  const [fieldText, setFieldText] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(endpoint, { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) {
        throw new Error(body?.error?.message ?? "Could not load this content.");
      }
      const row = body.data as PageRecord;
      setStatus(row.status === "DEFAULT" ? "DRAFT" : row.status);
      setMeta({
        title: row.title ?? "",
        summary: row.summary ?? "",
        seoTitle: row.seoTitle ?? "",
        seoDescription: row.seoDescription ?? "",
        heroImageUrl: row.heroImageUrl ?? "",
        lastUpdated: row.lastUpdated
          ? String(row.lastUpdated).slice(0, 10)
          : "",
      });
      const nextContent = (row.content ?? {}) as Record<string, unknown>;
      setContent(nextContent);
      const nextText: Record<string, string> = {};
      for (const field of fields ?? []) {
        const value = nextContent[field.name];
        if (field.type === "list") {
          nextText[field.name] = linesToText(
            Array.isArray(value) ? (value as string[]) : [],
          );
        } else if (field.type === "items") {
          nextText[field.name] = itemsToText(
            Array.isArray(value)
              ? (value as Record<string, string>[])
              : [],
            field.itemKeys ?? ["title", "body"],
          );
        } else {
          nextText[field.name] = typeof value === "string" ? value : "";
        }
      }
      if (mode === "legal") nextText.body = row.body ?? "";
      setFieldText(nextText);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load this content.");
    } finally {
      setLoading(false);
    }
  }, [endpoint, fields, mode]);

  useEffect(() => {
    void load();
  }, [load]);

  async function save(nextStatus: "DRAFT" | "PUBLISHED") {
    if (nextStatus === "PUBLISHED" && !canPublish) return;
    setSaving(true);
    let payload: Record<string, unknown>;
    if (mode === "legal") {
      payload = {
        title: meta.title.trim(),
        summary: meta.summary.trim(),
        body: fieldText.body ?? "",
        seoTitle: meta.seoTitle.trim(),
        seoDescription: meta.seoDescription.trim(),
        lastUpdated: meta.lastUpdated || null,
        status: nextStatus,
      };
    } else {
      const nextContent = { ...content };
      for (const field of fields ?? []) {
        const text = fieldText[field.name] ?? "";
        if (field.type === "list") nextContent[field.name] = textToLines(text);
        else if (field.type === "items")
          nextContent[field.name] = textToItems(
            text,
            field.itemKeys ?? ["title", "body"],
          );
        else nextContent[field.name] = text;
      }
      payload = {
        title: meta.title.trim(),
        summary: meta.summary.trim(),
        seoTitle: meta.seoTitle.trim(),
        seoDescription: meta.seoDescription.trim(),
        heroImageUrl: meta.heroImageUrl.trim(),
        content: nextContent,
        status: nextStatus,
      };
    }
    const response = await fetch(endpoint, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = await response.json().catch(() => null);
    setSaving(false);
    if (!response.ok) {
      toast({
        tone: "error",
        title: "Content not saved",
        description:
          body?.error?.message ??
          Object.values(body?.error?.fields ?? {})[0] ??
          "Try again.",
      });
      return;
    }
    setStatus(nextStatus);
    toast({
      tone: "success",
      title: nextStatus === "PUBLISHED" ? "Content published" : "Draft saved",
    });
  }

  if (loading) {
    return (
      <Card>
        <CardBody>
          <p className="py-8 text-center text-sm text-ink-500">Loading content…</p>
        </CardBody>
      </Card>
    );
  }
  if (error) {
    return (
      <Alert tone="danger" title="Content did not load">
        {error}
      </Alert>
    );
  }

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader
          title={heading}
          description={description}
          action={
            <Link
              href={publicHref}
              target="_blank"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-forest-800 underline-offset-4 hover:underline"
            >
              <ExternalLink className="size-3.5" aria-hidden="true" />
              Open public page
            </Link>
          }
        />
        <CardBody className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-ink-500">Current status:</span>
            <span className="rounded-full border border-sand-200 bg-sand-50 px-2.5 py-0.5 font-medium text-ink-700">
              {status === "PUBLISHED" ? "Published" : status === "DRAFT" ? "Draft" : status}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label={mode === "legal" ? "Document title" : "Page title (browser and heading)"}
              value={meta.title}
              onChange={(event) => setMeta({ ...meta, title: event.target.value })}
            />
            <Input
              label="Summary / meta description"
              value={meta.summary}
              onChange={(event) => setMeta({ ...meta, summary: event.target.value })}
            />
            <Input
              label="SEO title"
              value={meta.seoTitle}
              onChange={(event) => setMeta({ ...meta, seoTitle: event.target.value })}
            />
            <Input
              label="SEO description"
              value={meta.seoDescription}
              onChange={(event) => setMeta({ ...meta, seoDescription: event.target.value })}
            />
            {mode === "page" ? (
              <Input
                label="Banner / hero image URL"
                value={meta.heroImageUrl}
                onChange={(event) => setMeta({ ...meta, heroImageUrl: event.target.value })}
                hint="Use /api/v1/media/ID from the Media library"
              />
            ) : (
              <Input
                label="Last updated"
                type="date"
                value={meta.lastUpdated}
                onChange={(event) => setMeta({ ...meta, lastUpdated: event.target.value })}
              />
            )}
          </div>

          {mode === "legal" ? (
            <Textarea
              label="Document content"
              rows={22}
              value={fieldText.body ?? ""}
              onChange={(event) =>
                setFieldText({ ...fieldText, body: event.target.value })
              }
              hint={'Start each section with "## Heading". Use "- " for bullet lines.'}
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {(fields ?? []).map((field) => (
                <div
                  key={field.name}
                  className={field.type === "textarea" || field.type === "list" || field.type === "items" ? "sm:col-span-2" : ""}
                >
                  {field.type === "text" ? (
                    <Input
                      label={field.label}
                      value={fieldText[field.name] ?? ""}
                      hint={field.hint}
                      onChange={(event) =>
                        setFieldText({ ...fieldText, [field.name]: event.target.value })
                      }
                    />
                  ) : (
                    <Textarea
                      label={field.label}
                      rows={
                        field.rows ??
                        (field.type === "items" ? 5 : field.type === "list" ? 3 : 3)
                      }
                      value={fieldText[field.name] ?? ""}
                      hint={field.hint}
                      onChange={(event) =>
                        setFieldText({ ...fieldText, [field.name]: event.target.value })
                      }
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="outline"
          loading={saving}
          onClick={() => void save("DRAFT")}
          leftIcon={<Save className="size-4" aria-hidden="true" />}
        >
          Save as draft
        </Button>
        {canPublish ? (
          <Button loading={saving} onClick={() => void save("PUBLISHED")}>
            Publish
          </Button>
        ) : (
          <p className="text-xs text-ink-500">
            Only a Super Admin can publish content. Your changes are saved as a draft.
          </p>
        )}
        <Link href={publicHref + "?preview=1"} target="_blank" className="text-xs text-ink-500 underline underline-offset-4">
          Preview public page
        </Link>
      </div>
    </div>
  );
}
