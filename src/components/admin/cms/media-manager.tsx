"use client";

import { useCallback, useEffect, useState } from "react";
import { Copy, Trash2, Upload } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { Input, Select } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";

type MediaItem = {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  kind: string;
  altText: string | null;
  createdAt: string;
};

export function MediaManager({
  canUpload,
  canDelete,
}: {
  canUpload: boolean;
  canDelete: boolean;
}) {
  const { toast } = useToast();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [kind, setKind] = useState("IMAGE");
  const [altText, setAltText] = useState("");
  const [uploading, setUploading] = useState(false);
  const [confirming, setConfirming] = useState<MediaItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/v1/admin/cms/media", { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body?.error?.message ?? "Could not load media.");
      setItems((body.data as MediaItem[]) ?? []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load media.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      toast({ tone: "error", title: "Choose a file first" });
      return;
    }
    setUploading(true);
    const data = new FormData();
    data.set("file", file);
    data.set("kind", kind);
    data.set("altText", altText);
    const response = await fetch("/api/v1/admin/cms/media", { method: "POST", body: data });
    const body = await response.json().catch(() => null);
    setUploading(false);
    if (!response.ok) {
      toast({
        tone: "error",
        title: "Upload failed",
        description: body?.error?.message ?? "Try again.",
      });
      return;
    }
    setFile(null);
    setAltText("");
    (event.target as HTMLFormElement).reset();
    toast({ tone: "success", title: "File uploaded" });
    await load();
  }

  async function remove() {
    if (!confirming) return;
    setDeleting(true);
    const response = await fetch(`/api/v1/admin/cms/media/${confirming.id}`, {
      method: "DELETE",
    });
    const body = await response.json().catch(() => null);
    setDeleting(false);
    if (!response.ok) {
      toast({ tone: "error", title: "File not deleted", description: body?.error?.message });
      setConfirming(null);
      return;
    }
    setConfirming(null);
    toast({ tone: "success", title: "File deleted" });
    await load();
  }

  async function copyUrl(item: MediaItem) {
    const url = `${window.location.origin}/api/v1/media/${item.id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast({ tone: "success", title: "URL copied" });
    } catch {
      toast({ tone: "error", title: "Copy failed", description: url });
    }
  }

  return (
    <div className="space-y-5">
      {canUpload ? (
        <Card>
          <CardHeader
            title="Upload a file"
            description="Images (JPEG, PNG, WebP, GIF) up to 4 MB. Files are stored in the database, so they persist on Vercel. Safe file names are applied on the server."
          />
          <CardBody>
            <form onSubmit={upload} className="grid gap-3 sm:grid-cols-4 sm:items-end">
              <div className="sm:col-span-2">
                <label htmlFor="media-file" className="mb-1.5 block text-sm font-medium text-ink-800">
                  File
                </label>
                <input
                  id="media-file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                  className="block w-full rounded-lg border border-sand-300 bg-white px-3 py-2 text-sm text-ink-900 file:mr-3 file:rounded-md file:border-0 file:bg-forest-900 file:px-3 file:py-1.5 file:text-xs file:text-white"
                />
              </div>
              <Select label="Type" value={kind} onChange={(event) => setKind(event.target.value)}>
                <option value="IMAGE">Image / banner</option>
                <option value="LOGO">Client or partner logo</option>
                <option value="TEAM">Team photo</option>
                <option value="BLOG">Blog image</option>
                <option value="PRODUCT">Product image</option>
                <option value="DOCUMENT">Document (PDF)</option>
              </Select>
              <Input
                label="Alt text"
                value={altText}
                onChange={(event) => setAltText(event.target.value)}
                hint="Optional"
              />
              <div className="sm:col-span-4">
                <Button type="submit" loading={uploading} leftIcon={<Upload className="size-4" aria-hidden="true" />}>
                  Upload file
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      ) : null}

      {error ? <Alert tone="danger" title="Media did not load">{error}</Alert> : null}

      <Card>
        <CardHeader title="Media library" description={loading ? "Loading…" : `${items.length} files`} />
        <CardBody>
          {loading ? (
            <p className="py-8 text-center text-sm text-ink-500">Loading media…</p>
          ) : items.length ? (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <li key={item.id} className="overflow-hidden rounded-xl border border-sand-200 bg-sand-50/50">
                  <div className="grid h-36 place-items-center bg-sand-100">
                    {item.mimeType.startsWith("image/") && item.kind !== "DOCUMENT" ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={`/api/v1/media/${item.id}`}
                        alt={item.altText ?? item.fileName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-xs text-ink-500">File</span>
                    )}
                  </div>
                  <div className="space-y-1.5 p-3">
                    <p className="truncate text-sm font-medium text-ink-900">{item.fileName}</p>
                    <p className="truncate text-[0.7rem] text-ink-500">
                      {item.mimeType} · {(item.sizeBytes / 1024).toFixed(0)} KB
                    </p>
                    <Badge tone="neutral">{item.kind}</Badge>
                    <div className="flex gap-1.5 pt-1">
                      <Button size="sm" variant="outline" onClick={() => void copyUrl(item)} leftIcon={<Copy className="size-3.5" />}>
                        Copy URL
                      </Button>
                      {canDelete ? (
                        <button
                          type="button"
                          onClick={() => setConfirming(item)}
                          aria-label={`Delete ${item.fileName}`}
                          className="grid size-8 place-items-center rounded-md border border-sand-200 text-danger-600 hover:bg-danger-50"
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </button>
                      ) : null}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="No files yet" description="Upload an image or document to get a stable URL." />
          )}
        </CardBody>
      </Card>

      <ConfirmDialog
        open={Boolean(confirming)}
        title="Delete this file?"
        description="Any page that uses this file URL will show a broken image. This cannot be undone."
        confirmLabel="Delete file"
        loading={deleting}
        onConfirm={() => void remove()}
        onCancel={() => setConfirming(null)}
      />
    </div>
  );
}
