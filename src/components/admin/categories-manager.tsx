"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { Alert } from "@/components/ui/alert";
import { Modal } from "@/components/ui/modal";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Table, Td, Th } from "@/components/ui/table";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  productCount: number;
};

const empty = { name: "", slug: "", description: "", imageUrl: "", sortOrder: "0", isActive: true };

export function CategoriesManager() {
  const { toast } = useToast();
  const [items, setItems] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState(empty);
  const [confirming, setConfirming] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/v1/admin/categories", { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body?.error?.message ?? "Could not load categories.");
      setItems(body.data as Category[]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load categories.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function openCreate() {
    setEditing(null);
    setErrors({});
    setForm(empty);
    setOpen(true);
  }

  function openEdit(category: Category) {
    setEditing(category);
    setErrors({});
    setForm({
      name: category.name,
      slug: category.slug,
      description: category.description ?? "",
      imageUrl: category.imageUrl ?? "",
      sortOrder: String(category.sortOrder),
      isActive: category.isActive,
    });
    setOpen(true);
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    const response = await fetch(
      editing ? `/api/v1/admin/categories/${editing.id}` : "/api/v1/admin/categories",
      {
        method: editing ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          slug: form.slug.trim(),
          description: form.description.trim(),
          imageUrl: form.imageUrl.trim(),
          sortOrder: Number(form.sortOrder || 0),
          isActive: form.isActive,
        }),
      },
    );
    const body = await response.json().catch(() => null);
    setSaving(false);
    if (!response.ok) {
      setErrors(body?.error?.fields ?? {});
      toast({ tone: "error", title: "Category not saved", description: body?.error?.message });
      return;
    }
    setOpen(false);
    toast({ tone: "success", title: editing ? "Category updated" : "Category created" });
    await load();
  }

  async function remove() {
    if (!confirming) return;
    setDeleting(true);
    const response = await fetch(`/api/v1/admin/categories/${confirming.id}`, { method: "DELETE" });
    const body = await response.json().catch(() => null);
    setDeleting(false);
    if (!response.ok) {
      toast({ tone: "error", title: "Category not deleted", description: body?.error?.message });
      setConfirming(null);
      return;
    }
    setConfirming(null);
    toast({ tone: "success", title: "Category deleted" });
    await load();
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={openCreate} leftIcon={<Plus className="size-4" aria-hidden="true" />}>
          New category
        </Button>
      </div>

      {error ? <Alert tone="danger" title="Categories did not load">{error}</Alert> : null}

      <Card>
        <CardHeader title="Categories" description={loading ? "Loading…" : `${items.length} categories`} />
        <CardBody className="p-0">
          {loading ? (
            <p className="px-5 py-10 text-center text-sm text-ink-500">Loading categories…</p>
          ) : items.length ? (
            <Table caption="Categories" minWidth="46rem">
              <thead>
                <tr>
                  <Th>Name</Th>
                  <Th>Slug</Th>
                  <Th align="right">Products</Th>
                  <Th align="right">Order</Th>
                  <Th>Status</Th>
                  <Th align="right">Actions</Th>
                </tr>
              </thead>
              <tbody>
                {items.map((category) => (
                  <tr key={category.id}>
                    <Td>
                      <span className="font-medium text-ink-900">{category.name}</span>
                      {category.description ? (
                        <span className="block max-w-md truncate text-xs text-ink-400">{category.description}</span>
                      ) : null}
                    </Td>
                    <Td className="font-mono text-xs">{category.slug}</Td>
                    <Td align="right">{category.productCount}</Td>
                    <Td align="right">{category.sortOrder}</Td>
                    <Td>
                      <Badge tone={category.isActive ? "success" : "neutral"}>
                        {category.isActive ? "Active" : "Hidden"}
                      </Badge>
                    </Td>
                    <Td align="right">
                      <div className="flex justify-end gap-1.5">
                        <button type="button" onClick={() => openEdit(category)} aria-label={`Edit ${category.name}`} className="grid size-8 place-items-center rounded-md border border-sand-200 text-ink-600 hover:bg-sand-100">
                          <Pencil className="size-3.5" aria-hidden="true" />
                        </button>
                        <button type="button" onClick={() => setConfirming(category)} aria-label={`Delete ${category.name}`} className="grid size-8 place-items-center rounded-md border border-sand-200 text-danger-600 hover:bg-danger-50">
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <EmptyState
              icon={<Plus className="size-5" aria-hidden="true" />}
              title="No categories"
              description="Add a category before you add products."
              action={<Button onClick={openCreate}>New category</Button>}
            />
          )}
        </CardBody>
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? `Edit ${editing.name}` : "New category"}
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" form="category-form" loading={saving} loadingText="Saving">Save category</Button>
          </>
        }
      >
        <form id="category-form" onSubmit={save} className="space-y-3">
          <Input label="Name" name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} required />
          <Input label="Slug" name="slug" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} error={errors.slug} hint="lowercase-with-hyphens" required />
          <Textarea label="Description" name="description" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Input label="Image URL" name="imageUrl" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} hint="Optional" />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="Sort order" name="sortOrder" type="number" min={0} value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} />
            <Select label="Status" name="isActive" value={form.isActive ? "yes" : "no"} onChange={(e) => setForm({ ...form, isActive: e.target.value === "yes" })}>
              <option value="yes">Active</option>
              <option value="no">Hidden</option>
            </Select>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirming)}
        title={`Delete ${confirming?.name ?? "category"}?`}
        description={
          confirming?.productCount
            ? "This category still holds products, so deletion will be refused. Move the products first."
            : "This cannot be undone. A category that holds products cannot be deleted."
        }
        confirmLabel="Delete category"
        loading={deleting}
        onConfirm={() => void remove()}
        onCancel={() => setConfirming(null)}
      />
    </div>
  );
}
