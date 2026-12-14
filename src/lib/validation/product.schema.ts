import { z } from "zod";

const slug = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Use at least 3 characters.")
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens.");

export const variantInputSchema = z.object({
  id: z.string().optional(),
  sku: z.string().trim().min(3, "Enter a SKU.").max(40),
  label: z.string().trim().min(1, "Enter a variant label.").max(80),
  priceMinor: z
    .number()
    .int("Use whole pence.")
    .min(0, "Price cannot be negative.")
    .max(10_000_000),
  currency: z.string().length(3).default("GBP"),
  isActive: z.boolean().default(true),
});

export const productInputSchema = z.object({
  slug,
  name: z.string().trim().min(3, "Enter a product name.").max(120),
  tagline: z.string().trim().max(160).optional().or(z.literal("")),
  shortDescription: z.string().trim().max(400).optional().or(z.literal("")),
  fullDescription: z.string().trim().max(5000).optional().or(z.literal("")),
  categorySlug: z.string().trim().min(2, "Choose a category."),
  productType: z.enum(["STARTER_KIT", "REFILL", "BUNDLE"]),
  ingredients: z.string().trim().max(2000).optional().or(z.literal("")),
  usageInstructions: z.string().trim().max(2000).optional().or(z.literal("")),
  safetyInfo: z.string().trim().max(2000).optional().or(z.literal("")),
  kitContents: z.array(z.string().trim().min(1).max(200)).max(12).default([]),
  pricePerRefillMinor: z.number().int().min(0).max(10_000_000).nullable().optional(),
  pricePer500mlMinor: z.number().int().min(0).max(10_000_000).nullable().optional(),
  salePriceMinor: z.number().int().min(0).max(10_000_000).nullable().optional(),
  stockQuantity: z.number().int("Use a whole number.").min(0).max(1_000_000).optional(),
  lowStockThreshold: z.number().int().min(0).max(100_000).optional(),
  isFeatured: z.boolean().optional(),
  imageUrls: z.array(z.string().trim().max(500)).max(8).default([]),
  variants: z
    .array(variantInputSchema)
    .min(1, "Add at least one variant.")
    .max(12),
});

export const productUpdateSchema = productInputSchema.partial().extend({
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).optional(),
  isActive: z.boolean().optional(),
});

export type ProductInput = z.infer<typeof productInputSchema>;
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>;
