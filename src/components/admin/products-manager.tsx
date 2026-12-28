"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Pencil, Plus, RefreshCw, Star, Trash2 } from "lucide-react";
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
import { formatPrice } from "@/lib/utils";
import type { ProductDto } from "@/lib/products/dto";

type Category = { slug: string; name: string };

const emptyForm = {
  name: "",
  slug: "",
  categorySlug: "",
  productType: "REFILL",
  tagline: "",
  shortDescription: "",
  fullDescription: "",
  ingredients: "",
  usageInstructions: "",
  safetyInfo: "",
  sku: "",
  variantLabel: "Single pack",
  priceMinor: "0",
  salePriceMinor: "",
  stockQuantity: "0",
  lowStockThreshold: "5",
  imageUrl: "",
  status: "DRAFT",
  isFeatured: false,
};

export function ProductsManager({ categories }: { categories: Category[] }) {
  const { toast } = useToast();
  const [items, setItems] = useState<ProductDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [availability, setAvailability] = useState("all");
  const [sort, setSort] = useState("newest");
  const [editing, setEditing] = useState<ProductDto | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState(emptyForm);
  const [confirming, setConfirming] = useState<ProductDto | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/v1/admin/products?perPage=100", { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body?.error?.message ?? "Could not load products.");
      setItems(body.data as ProductDto[]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load products.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    const rows = items.filter((item) => {
      if (term && !`${item.name} ${item.slug}`.toLowerCase().includes(term)) return false;
      if (category && item.category.slug !== category) return false;
      if (availability === "active" && item.status !== "ACTIVE") return false;
      if (availability === "draft" && item.status !== "DRAFT") return false;
      if (availability === "archived" && item.status !== "ARCHIVED") return false;
      if (availability === "out" && item.stockQuantity > 0) return false;
      if (availability === "low" && (item.stockQuantity <= 0 || item.stockQuantity > item.lowStockThreshold)) return false;
      return true;
    });
    return rows.sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "price") return (b.priceFromMinor ?? 0) - (a.priceFromMinor ?? 0);
      if (sort === "stock") return a.stockQuantity - b.stockQuantity;
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }, [items, query, category, availability, sort]);

  function openCreate() {
    setEditing(null);
    setErrors({});
    setForm({ ...emptyForm, categorySlug: categories[0]?.slug ?? "" });
    setOpen(true);
  }

  function openEdit(product: ProductDto) {
    setEditing(product);
    setErrors({});
    setForm({
      name: product.name,
      slug: product.slug,
      categorySlug: product.category.slug,
      productType: product.productType,
      tagline: product.tagline ?? "",
      shortDescription: product.shortDescription ?? "",
      fullDescription: product.fullDescription ?? "",
      ingredients: product.ingredients ?? "",
      usageInstructions: product.usageInstructions ?? "",
      safetyInfo: product.safetyInfo ?? "",
      sku: product.variants[0]?.sku ?? "",
      variantLabel: product.variants[0]?.label ?? "Single pack",
      priceMinor: String(product.variants[0]?.priceMinor ?? 0),
      salePriceMinor: product.salePriceMinor !== null ? String(product.salePriceMinor) : "",
      stockQuantity: String(product.stockQuantity),
      lowStockThreshold: String(product.lowStockThreshold),
      imageUrl: product.images[0]?.url ?? "",
      status: product.status,
      isFeatured: product.isFeatured,
    });
    setOpen(true);
  }

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setErrors({});

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      categorySlug: form.categorySlug,
      productType: form.productType,
      tagline: form.tagline.trim(),
      shortDescription: form.shortDescription.trim(),
      fullDescription: form.fullDescription.trim(),
      ingredients: form.ingredients.trim(),
      usageInstructions: form.usageInstructions.trim(),
      safetyInfo: form.safetyInfo.trim(),
      pricePerRefillMinor: null,
      pricePer500mlMinor: null,
      salePriceMinor: form.salePriceMinor === "" ? null : Number(form.salePriceMinor),
      stockQuantity: Number(form.stockQuantity || 0),
      lowStockThreshold: Number(form.lowStockThreshold || 0),
      isFeatured: form.isFeatured,
      imageUrls: form.imageUrl.trim() ? [form.imageUrl.trim()] : [],
      variants: [
        {
          ...(editing?.variants[0] ? { id: editing.variants[0].id } : {}),
          sku: form.sku.trim(),
          label: form.variantLabel.trim(),
          priceMinor: Number(form.priceMinor || 0),
          currency: "GBP",
          isActive: true,
        },
      ],
      ...(editing ? { status: form.status } : {}),
    };

    const response = await fetch(
      editing ? `/api/v1/admin/products/${editing.id}` : "/api/v1/admin/products",
      {
        method: editing ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      },
    );
    const body = await response.json().catch(() => null);
    setSaving(false);

    if (!response.ok) {
      setErrors(body?.error?.fields ?? {});
      toast({
        tone: "error",
        title: "Product not saved",
        description: body?.error?.message ?? "Check the form and try again.",
      });
      return;
    }

    setOpen(false);
    toast({ tone: "success", title: editing ? "Product updated" : "Product created as a draft" });
    await load();
  }

  async function remove() {
    if (!confirming) return;
    setDeleting(true);
    const response = await fetch(`/api/v1/admin/products/${confirming.id}`, { method: "DELETE" });
    const body = await response.json().catch(() => null);
    setDeleting(false);
    setConfirming(null);
    if (!response.ok) {
      toast({ tone: "error", title: "Could not remove the product", description: body?.error?.message });
      return;
    }
    toast({ tone: "success", title: "Product archived", description: "Order history is kept." });
    await load();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-end gap-3">
          <Input
            label="Search"
            name="product-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="w-full sm:w-56"
            placeholder="Name or slug"
          />
          <Select label="Category" name="category-filter" value={category} onChange={(event) => setCategory(event.target.value)} className="w-full sm:w-44">
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item.slug} value={item.slug}>{item.name}</option>
            ))}
          </Select>
          <Select label="Availability" name="availability-filter" value={availability} onChange={(event) => setAvailability(event.target.value)} className="w-full sm:w-44">
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
            <option value="low">Low stock</option>
            <option value="out">Out of stock</option>
          </Select>
          <Select label="Sort" name="sort" value={sort} onChange={(event) => setSort(event.target.value)} className="w-full sm:w-44">
            <option value="newest">Recently updated</option>
            <option value="name">Name</option>
            <option value="price">Highest price</option>
            <option value="stock">Lowest stock</option>
          </Select>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => void load()} leftIcon={<RefreshCw className="size-4" aria-hidden="true" />}>
            Refresh
          </Button>
          <Button onClick={openCreate} leftIcon={<Plus className="size-4" aria-hidden="true" />}>
            New product
          </Button>
        </div>
      </div>

      {error ? <Alert tone="danger" title="Catalogue did not load">{error}</Alert> : null}

      <Card>
        <CardHeader
          title="Products"
          description={loading ? "Loading…" : `${visible.length} of ${items.length} products`}
        />
        <CardBody className="p-0">
          {loading ? (
            <p className="px-5 py-10 text-center text-sm text-ink-500">Loading products…</p>
          ) : visible.length ? (
            <Table caption="Products" minWidth="60rem">
              <thead>
                <tr>
                  <Th>Product</Th>
                  <Th>Category</Th>
                  <Th align="right">Price</Th>
                  <Th align="right">Stock</Th>
                  <Th>Status</Th>
                  <Th align="right">Actions</Th>
                </tr>
              </thead>
              <tbody>
                {visible.map((product) => (
                  <tr key={product.id}>
                    <Td>
                      <span className="flex items-center gap-1.5 font-medium text-ink-900">
                        {product.isFeatured ? <Star className="size-3.5 fill-warning-500 text-warning-500" aria-label="Featured" /> : null}
                        {product.name}
                      </span>
                      <span className="block font-mono text-[0.7rem] text-ink-400">/{product.slug}</span>
                    </Td>
                    <Td>{product.category.name}</Td>
                    <Td align="right">
                      {product.priceFromMinor !== null ? (
                        <span className="flex flex-col items-end">
                          <span>{formatPrice(product.salePriceMinor ?? product.priceFromMinor, product.currency)}</span>
                          {product.salePriceMinor !== null ? (
                            <span className="text-xs text-ink-400 line-through">{formatPrice(product.priceFromMinor, product.currency)}</span>
                          ) : null}
                        </span>
                      ) : "—"}
                    </Td>
                    <Td align="right">
                      <span className={product.stockQuantity <= 0 ? "font-semibold text-danger-700" : product.stockQuantity <= product.lowStockThreshold ? "font-semibold text-warning-700" : ""}>
                        {product.stockQuantity}
                      </span>
                    </Td>
                    <Td>
                      <div className="flex flex-wrap gap-1">
                        <Badge tone={product.status === "ACTIVE" ? "success" : product.status === "DRAFT" ? "warning" : "neutral"}>
                          {product.status}
                        </Badge>
                        {product.isDemo ? <Badge tone="sand">Demo</Badge> : null}
                      </div>
                    </Td>
                    <Td align="right">
                      <div className="flex justify-end gap-1.5">
                        <button type="button" onClick={() => openEdit(product)} aria-label={`Edit ${product.name}`} className="grid size-8 place-items-center rounded-md border border-sand-200 text-ink-600 hover:bg-sand-100">
                          <Pencil className="size-3.5" aria-hidden="true" />
                        </button>
                        <button type="button" onClick={() => setConfirming(product)} aria-label={`Archive ${product.name}`} className="grid size-8 place-items-center rounded-md border border-sand-200 text-danger-600 hover:bg-danger-50">
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </button>
                        <Link href={`/products/${product.slug}`} target="_blank" className="grid size-8 place-items-center rounded-md border border-sand-200 text-ink-600 hover:bg-sand-100" aria-label={`Open ${product.name} on the site`}>
                          ↗
                        </Link>
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <EmptyState
              icon={<Plus className="size-5" aria-hidden="true" />}
              title="No products match"
              description="Change the filters, or add a product. New products stay drafts until you activate them."
              action={<Button onClick={openCreate}>New product</Button>}
            />
          )}
        </CardBody>
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        size="lg"
        title={editing ? `Edit ${editing.name}` : "New product"}
        description="The server validates every field. New products start as drafts."
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" form="product-form" loading={saving} loadingText="Saving">Save product</Button>
          </>
        }
      >
        <form id="product-form" onSubmit={save} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="Product name" name="name" value={form.name} onChange={(e) => set("name", e.target.value)} error={errors.name} required />
            <Input label="Slug" name="slug" value={form.slug} onChange={(e) => set("slug", e.target.value)} error={errors.slug} hint="lowercase-with-hyphens" required />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Select label="Category" name="categorySlug" value={form.categorySlug} onChange={(e) => set("categorySlug", e.target.value)} error={errors.categorySlug}>
              {categories.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
            </Select>
            <Select label="Product type" name="productType" value={form.productType} onChange={(e) => set("productType", e.target.value)}>
              <option value="STARTER_KIT">Starter kit</option>
              <option value="REFILL">Refill pack</option>
              <option value="BUNDLE">Bundle</option>
            </Select>
          </div>
          <Input label="Tagline" name="tagline" value={form.tagline} onChange={(e) => set("tagline", e.target.value)} hint="One short line" />
          <Textarea label="Short description" name="shortDescription" rows={2} value={form.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} />
          <Textarea label="Full description" name="fullDescription" rows={3} value={form.fullDescription} onChange={(e) => set("fullDescription", e.target.value)} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="SKU" name="sku" value={form.sku} onChange={(e) => set("sku", e.target.value)} error={errors["variants.0.sku"]} required />
            <Input label="Variant label" name="variantLabel" value={form.variantLabel} onChange={(e) => set("variantLabel", e.target.value)} error={errors["variants.0.label"]} required />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Input label="Price (minor units)" name="priceMinor" type="number" min={0} value={form.priceMinor} onChange={(e) => set("priceMinor", e.target.value)} error={errors["variants.0.priceMinor"]} hint="10000 = £100" required />
            <Input label="Sale price" name="salePriceMinor" type="number" min={0} value={form.salePriceMinor} onChange={(e) => set("salePriceMinor", e.target.value)} error={errors.salePriceMinor} hint="Leave empty for no sale" />
            <Input label="Image URL" name="imageUrl" value={form.imageUrl} onChange={(e) => set("imageUrl", e.target.value)} hint="/images/... or https" />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Input label="Stock quantity" name="stockQuantity" type="number" min={0} value={form.stockQuantity} onChange={(e) => set("stockQuantity", e.target.value)} error={errors.stockQuantity} required />
            <Input label="Low stock alert at" name="lowStockThreshold" type="number" min={0} value={form.lowStockThreshold} onChange={(e) => set("lowStockThreshold", e.target.value)} />
            <Select label="Status" name="status" value={form.status} onChange={(e) => set("status", e.target.value)}>
              <option value="DRAFT">Draft</option>
              <option value="ACTIVE">Active</option>
              <option value="ARCHIVED">Archived</option>
            </Select>
          </div>
          <label className="flex items-center gap-2.5 rounded-lg border border-sand-200 px-3 py-2.5 text-sm text-ink-700">
            <input type="checkbox" checked={form.isFeatured} onChange={(e) => set("isFeatured", e.target.checked)} className="size-4 accent-forest-700" />
            Feature this product on the storefront
          </label>
          <Textarea label="Ingredients" name="ingredients" rows={2} value={form.ingredients} onChange={(e) => set("ingredients", e.target.value)} hint="Publish only after approval" />
          <Textarea label="Usage instructions" name="usageInstructions" rows={2} value={form.usageInstructions} onChange={(e) => set("usageInstructions", e.target.value)} />
          <Textarea label="Safety information" name="safetyInfo" rows={2} value={form.safetyInfo} onChange={(e) => set("safetyInfo", e.target.value)} />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirming)}
        title={`Archive ${confirming?.name ?? "product"}?`}
        description="The product leaves the shop and keeps all past order records. You can reactivate it later."
        confirmLabel="Archive product"
        loading={deleting}
        onConfirm={() => void remove()}
        onCancel={() => setConfirming(null)}
      />
    </div>
  );
}
