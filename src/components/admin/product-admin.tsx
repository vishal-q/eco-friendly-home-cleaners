"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Pencil, Plus, RefreshCw, Power } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { Modal } from "@/components/ui/modal";
import { Alert } from "@/components/ui/alert";
import { useToast } from "@/components/ui/toast";
import { Input, Select, Textarea, Field } from "@/components/ui/input";
import { Table, Td, Th } from "@/components/ui/table";
import { formatPrice } from "@/lib/utils";
import type { ProductDto } from "@/lib/products/dto";
import { typeLabel } from "@/lib/products/present";

type FormErrors = Record<string, string>;

const categories = [
  { slug: "starter-kits", name: "Starter kits" },
  { slug: "refills", name: "Refills" },
  { slug: "bundles", name: "Bundles" },
];

export function ProductAdmin() {
  const { toast } = useToast();
  const [items, setItems] = useState<ProductDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<ProductDto | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/v1/admin/products?perPage=100", {
        cache: "no-store",
      });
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
    if (!term) return items;
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(term) ||
        item.slug.toLowerCase().includes(term),
    );
  }, [items, query]);

  function openCreate() {
    setEditing(null);
    setErrors({});
    setOpen(true);
  }

  function openEdit(product: ProductDto) {
    setEditing(product);
    setErrors({});
    setOpen(true);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setErrors({});

    const data = new FormData(event.currentTarget);
    const variant = editing?.variants[0];
    const price = Number(data.get("priceMinor") ?? 0);

    const payload = {
      name: String(data.get("name") ?? "").trim(),
      slug: String(data.get("slug") ?? "").trim(),
      categorySlug: String(data.get("categorySlug") ?? "refills"),
      productType: String(data.get("productType") ?? "REFILL"),
      tagline: String(data.get("tagline") ?? "").trim(),
      shortDescription: String(data.get("shortDescription") ?? "").trim(),
      fullDescription: String(data.get("fullDescription") ?? "").trim(),
      ingredients: String(data.get("ingredients") ?? "").trim(),
      usageInstructions: String(data.get("usageInstructions") ?? "").trim(),
      safetyInfo: String(data.get("safetyInfo") ?? "").trim(),
      pricePerRefillMinor: data.get("pricePerRefillMinor")
        ? Number(data.get("pricePerRefillMinor"))
        : null,
      pricePer500mlMinor: data.get("pricePer500mlMinor")
        ? Number(data.get("pricePer500mlMinor"))
        : null,
      imageUrls: String(data.get("imageUrl") ?? "").trim()
        ? [String(data.get("imageUrl")).trim()]
        : [],
      variants: [
        variant
          ? { ...variant, label: String(data.get("variantLabel") ?? variant.label), priceMinor: price, sku: String(data.get("sku") ?? variant.sku) }
          : {
              sku: String(data.get("sku") ?? "").trim(),
              label: String(data.get("variantLabel") ?? "").trim(),
              priceMinor: price,
              currency: "GBP",
              isActive: true,
            },
      ],
      ...(editing ? { status: String(data.get("status") ?? editing.status) } : {}),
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
      const fields = body?.error?.fields ?? {};
      setErrors(fields);
      toast({
        tone: "error",
        title: "Product not saved",
        description: body?.error?.message ?? "Check the form and try again.",
      });
      return;
    }

    setOpen(false);
    toast({
      tone: "success",
      title: editing ? "Product updated" : "Product created as a draft",
    });
    await load();
  }

  async function toggleStatus(product: ProductDto) {
    if (product.status === "ACTIVE") {
      const response = await fetch(`/api/v1/admin/products/${product.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        toast({ tone: "error", title: "Could not deactivate the product" });
        return;
      }
      toast({ tone: "success", title: "Product deactivated", description: "It is hidden from the shop." });
    } else {
      const response = await fetch(`/api/v1/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status: "ACTIVE" }),
      });
      if (!response.ok) {
        toast({ tone: "error", title: "Could not activate the product" });
        return;
      }
      toast({ tone: "success", title: "Product is live" });
    }
    await load();
  }

  const initial = editing;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <Input
          label="Search products"
          name="admin-product-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="max-w-xs"
        />
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => void load()} leftIcon={<RefreshCw className="size-4" aria-hidden="true" />}>
            Refresh
          </Button>
          <Button onClick={openCreate} leftIcon={<Plus className="size-4" aria-hidden="true" />}>
            New product
          </Button>
        </div>
      </div>

      {error ? (
        <Alert tone="danger" title="Catalogue did not load">
          {error}
        </Alert>
      ) : null}

      <Card>
        <CardHeader
          title="Catalogue"
          description={loading ? "Loading…" : `${items.length} records, including drafts and archived`}
        />
        <CardBody className="p-0">
          {loading ? (
            <p className="px-5 py-8 text-center text-sm text-ink-500">Loading products…</p>
          ) : visible.length ? (
            <Table caption="Product catalogue" minWidth="52rem">
              <thead>
                <tr>
                  <Th>Product</Th>
                  <Th>Type</Th>
                  <Th>Category</Th>
                  <Th align="right">From</Th>
                  <Th>Status</Th>
                  <Th align="right">Actions</Th>
                </tr>
              </thead>
              <tbody>
                {visible.map((product) => (
                  <tr key={product.id}>
                    <Td>
                      <span className="font-medium text-ink-900">{product.name}</span>
                      <span className="block font-mono text-[0.7rem] text-ink-400">
                        /{product.slug}
                        {product.isDemo ? " · demo" : ""}
                      </span>
                    </Td>
                    <Td>{typeLabel(product.productType)}</Td>
                    <Td>{product.category.name}</Td>
                    <Td align="right">
                      {product.priceFromMinor !== null
                        ? formatPrice(product.priceFromMinor, product.currency)
                        : "—"}
                    </Td>
                    <Td>
                      <Badge
                        tone={
                          product.status === "ACTIVE"
                            ? "success"
                            : product.status === "DRAFT"
                              ? "warning"
                              : "neutral"
                        }
                      >
                        {product.status}
                      </Badge>
                    </Td>
                    <Td align="right">
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(product)}
                          aria-label={`Edit ${product.name}`}
                          className="grid size-8 place-items-center rounded-md border border-sand-200 text-ink-600 hover:bg-sand-100"
                        >
                          <Pencil className="size-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void toggleStatus(product)}
                          aria-label={
                            product.status === "ACTIVE"
                              ? `Deactivate ${product.name}`
                              : `Activate ${product.name}`
                          }
                          className="grid size-8 place-items-center rounded-md border border-sand-200 text-ink-600 hover:bg-sand-100"
                        >
                          <Power className="size-3.5" aria-hidden="true" />
                        </button>
                        <Link
                          href={`/products/${product.slug}`}
                          target="_blank"
                          className="grid size-8 place-items-center rounded-md border border-sand-200 text-ink-600 hover:bg-sand-100"
                          aria-label={`Open ${product.name} on the site`}
                        >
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
              title="No products"
              description="Add the first product. It is saved as a draft until you activate it."
              action={<Button onClick={openCreate}>New product</Button>}
            />
          )}
        </CardBody>
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        size="lg"
        title={initial ? `Edit ${initial.name}` : "New product"}
        description="Saved with validation on the server. New products start as drafts."
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="product-form" loading={saving} loadingText="Saving">
              Save product
            </Button>
          </>
        }
      >
        <form id="product-form" onSubmit={onSubmit} className="space-y-4">
          {errors._form ? <Alert tone="danger">{errors._form}</Alert> : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="Name" name="name" defaultValue={initial?.name} error={errors.name} required />
            <Input label="Slug" name="slug" defaultValue={initial?.slug} error={errors.slug} hint="lowercase-with-hyphens" required />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Select label="Category" name="categorySlug" defaultValue={initial?.category.slug ?? "refills"} error={errors.categorySlug}>
              {categories.map((category) => (
                <option key={category.slug} value={category.slug}>
                  {category.name}
                </option>
              ))}
            </Select>
            <Select label="Product type" name="productType" defaultValue={initial?.productType ?? "REFILL"}>
              <option value="STARTER_KIT">Starter kit</option>
              <option value="REFILL">Refill pack</option>
              <option value="BUNDLE">Bundle</option>
            </Select>
          </div>

          <Input label="Tagline" name="tagline" defaultValue={initial?.tagline ?? ""} hint="One short line, optional" />
          <Textarea label="Short description" name="shortDescription" rows={2} defaultValue={initial?.shortDescription ?? ""} />
          <Textarea label="Full description" name="fullDescription" rows={3} defaultValue={initial?.fullDescription ?? ""} />

          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="SKU" name="sku" defaultValue={initial?.variants[0]?.sku ?? ""} error={errors["variants.0.sku"]} required />
            <Input label="Variant label" name="variantLabel" defaultValue={initial?.variants[0]?.label ?? ""} error={errors["variants.0.label"]} required />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Price (pence)" htmlFor="priceMinor">
              <input
                id="priceMinor"
                name="priceMinor"
                type="number"
                min={0}
                defaultValue={initial?.variants[0]?.priceMinor ?? 0}
                className="h-11 w-full rounded-lg border border-sand-300 bg-white px-3.5 text-sm"
                required
              />
            </Field>
            <Input label="Price per refill (pence)" name="pricePerRefillMinor" type="number" min={0} defaultValue={initial?.pricePerRefillMinor ?? ""} />
            <Input label="Price per 500 ml (pence)" name="pricePer500mlMinor" type="number" min={0} defaultValue={initial?.pricePer500mlMinor ?? ""} />
          </div>

          <Input label="Image URL" name="imageUrl" defaultValue={initial?.images[0]?.url ?? ""} hint="Use /images/... or an https link" />

          <Textarea label="Ingredients" name="ingredients" rows={2} defaultValue={initial?.ingredients ?? ""} hint="Publish only after approval" />
          <Textarea label="Usage instructions" name="usageInstructions" rows={2} defaultValue={initial?.usageInstructions ?? ""} />
          <Textarea label="Safety information" name="safetyInfo" rows={2} defaultValue={initial?.safetyInfo ?? ""} />

          {initial ? (
            <Select label="Status" name="status" defaultValue={initial.status}>
              <option value="DRAFT">Draft</option>
              <option value="ACTIVE">Active</option>
              <option value="ARCHIVED">Archived</option>
            </Select>
          ) : null}
        </form>
      </Modal>
    </div>
  );
}
