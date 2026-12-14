import { prisma } from "@/db/prisma";
import { conflict, notFound, badRequest } from "@/lib/http/errors";
import {
  countProducts,
  findCategoryBySlug,
  findProductById,
  findProductBySlug,
  findProducts,
  listCategories,
} from "@/lib/repositories/product.repo";
import type { ProductDto } from "@/lib/products/dto";
import type {
  ProductInput,
  ProductUpdateInput,
} from "@/lib/validation/product.schema";

type ProductRow = NonNullable<Awaited<ReturnType<typeof findProductBySlug>>>;

function parseKitContents(value: string | null): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

/** Explicit field mapping. A Prisma row is never returned directly. */
export function toProductDto(product: ProductRow): ProductDto {
  const prices = product.variants
    .filter((variant) => variant.isActive)
    .map((variant) => variant.priceMinor);

  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    tagline: product.tagline,
    shortDescription: product.shortDescription,
    fullDescription: product.fullDescription,
    productType: product.productType,
    status: product.status,
    isDemo: product.isDemo,
    category: { slug: product.category.slug, name: product.category.name },
    priceFromMinor: prices.length ? Math.min(...prices) : null,
    salePriceMinor: product.salePriceMinor,
    stockQuantity: product.stockQuantity,
    lowStockThreshold: product.lowStockThreshold,
    isFeatured: product.isFeatured,
    pricePerRefillMinor: product.pricePerRefillMinor,
    pricePer500mlMinor: product.pricePer500mlMinor,
    currency: product.variants[0]?.currency ?? "GBP",
    ingredients: product.ingredients,
    usageInstructions: product.usageInstructions,
    safetyInfo: product.safetyInfo,
    kitContents: parseKitContents(product.kitContents),
    variants: product.variants.map((variant) => ({
      id: variant.id,
      sku: variant.sku,
      label: variant.label,
      priceMinor: variant.priceMinor,
      currency: variant.currency,
      isActive: variant.isActive,
    })),
    images: product.images.map((image) => ({
      id: image.id,
      url: image.url,
      alt: image.alt,
    })),
    updatedAt: product.updatedAt.toISOString(),
  };
}

export async function listProducts(input: {
  page: number;
  perPage: number;
  category?: string;
  q?: string;
  productType?: string;
}) {
  const skip = (input.page - 1) * input.perPage;
  const [rows, total] = await Promise.all([
    findProducts({ ...input, skip, take: input.perPage }),
    countProducts(input),
  ]);
  return {
    items: rows.map(toProductDto),
    meta: { page: input.page, perPage: input.perPage, total },
  };
}

export async function getProductBySlug(slug: string) {
  const product = await findProductBySlug(slug);
  if (!product) throw notFound("Product not found.");
  return toProductDto(product);
}

export async function getProductById(id: string) {
  const product = await findProductById(id);
  if (!product || product.status !== "ACTIVE" || product.deletedAt) {
    throw notFound("Product not found.");
  }
  return toProductDto(product);
}

export async function getCategories() {
  const rows = await listCategories();
  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
  }));
}

// ---------------------------------------------------------------- staff

export async function listProductsForStaff(input: {
  page: number;
  perPage: number;
  q?: string;
  category?: string;
}) {
  const rows = await findProducts({
    ...input,
    skip: (input.page - 1) * input.perPage,
    take: input.perPage,
    includeInactive: true,
  });
  const total = await countProducts({ ...input, includeInactive: true });
  return {
    items: rows.map(toProductDto),
    meta: { page: input.page, perPage: input.perPage, total },
  };
}

async function categoryIdFor(slug: string) {
  const category = await findCategoryBySlug(slug);
  if (!category) throw badRequest("Unknown category.", { categorySlug: "Choose a category." });
  return category.id;
}

export async function createProduct(input: ProductInput, actorId: string) {
  const existing = await findProductBySlug(input.slug, true);
  if (existing) throw conflict("That slug is already in use.");

  const categoryId = await categoryIdFor(input.categorySlug);

  const product = await prisma.$transaction(async (tx) => {
    const created = await tx.product.create({
      data: {
        slug: input.slug,
        name: input.name,
        tagline: input.tagline || null,
        shortDescription: input.shortDescription || null,
        fullDescription: input.fullDescription || null,
        productType: input.productType,
        status: "DRAFT",
        categoryId,
        ingredients: input.ingredients || null,
        usageInstructions: input.usageInstructions || null,
        safetyInfo: input.safetyInfo || null,
        kitContents: input.kitContents.length ? JSON.stringify(input.kitContents) : null,
        pricePerRefillMinor: input.pricePerRefillMinor ?? null,
        pricePer500mlMinor: input.pricePer500mlMinor ?? null,
        salePriceMinor: input.salePriceMinor ?? null,
        stockQuantity: input.stockQuantity ?? 0,
        lowStockThreshold: input.lowStockThreshold ?? 5,
        isFeatured: input.isFeatured ?? false,
        variants: {
          create: input.variants.map((variant) => ({
            sku: variant.sku,
            label: variant.label,
            priceMinor: variant.priceMinor,
            currency: variant.currency,
            isActive: variant.isActive,
          })),
        },
        images: {
          create: input.imageUrls.map((url, index) => ({
            url,
            alt: input.name,
            sortOrder: index,
          })),
        },
      },
      include: { category: true, variants: true, images: true },
    });

    await tx.auditLog.create({
      data: {
        actorId,
        action: "product.created",
        entityType: "Product",
        entityId: created.id,
        afterJson: JSON.stringify({ slug: created.slug, status: created.status }),
      },
    });

    return created;
  });

  return toProductDto(product);
}

export async function updateProduct(
  id: string,
  input: ProductUpdateInput,
  actorId: string,
) {
  const existing = await findProductById(id);
  if (!existing) throw notFound("Product not found.");

  if (input.slug && input.slug !== existing.slug) {
    const duplicate = await findProductBySlug(input.slug, true);
    if (duplicate) throw conflict("That slug is already in use.");
  }

  const categoryId = input.categorySlug
    ? await categoryIdFor(input.categorySlug)
    : undefined;

  await prisma.$transaction(async (tx) => {
    await tx.product.update({
      where: { id },
      data: {
        ...(input.slug ? { slug: input.slug } : {}),
        ...(input.name ? { name: input.name } : {}),
        ...(input.tagline !== undefined ? { tagline: input.tagline || null } : {}),
        ...(input.shortDescription !== undefined
          ? { shortDescription: input.shortDescription || null }
          : {}),
        ...(input.fullDescription !== undefined
          ? { fullDescription: input.fullDescription || null }
          : {}),
        ...(input.productType ? { productType: input.productType } : {}),
        ...(input.status ? { status: input.status } : {}),
        ...(categoryId ? { categoryId } : {}),
        ...(input.ingredients !== undefined
          ? { ingredients: input.ingredients || null }
          : {}),
        ...(input.usageInstructions !== undefined
          ? { usageInstructions: input.usageInstructions || null }
          : {}),
        ...(input.safetyInfo !== undefined
          ? { safetyInfo: input.safetyInfo || null }
          : {}),
        ...(input.kitContents !== undefined
          ? {
              kitContents: input.kitContents.length
                ? JSON.stringify(input.kitContents)
                : null,
            }
          : {}),
        ...(input.pricePerRefillMinor !== undefined
          ? { pricePerRefillMinor: input.pricePerRefillMinor }
          : {}),
        ...(input.pricePer500mlMinor !== undefined
          ? { pricePer500mlMinor: input.pricePer500mlMinor }
          : {}),
        ...(input.salePriceMinor !== undefined
          ? { salePriceMinor: input.salePriceMinor }
          : {}),
        ...(input.stockQuantity !== undefined
          ? { stockQuantity: input.stockQuantity }
          : {}),
        ...(input.lowStockThreshold !== undefined
          ? { lowStockThreshold: input.lowStockThreshold }
          : {}),
        ...(input.isFeatured !== undefined
          ? { isFeatured: input.isFeatured }
          : {}),
        ...(input.status ? { deletedAt: input.status === "ARCHIVED" ? existing.deletedAt : null } : {}),
      },
    });

    if (input.imageUrls) {
      await tx.productImage.deleteMany({ where: { productId: id } });
      if (input.imageUrls.length) {
        await tx.productImage.createMany({
          data: input.imageUrls.map((url, index) => ({
            productId: id,
            url,
            alt: input.name ?? existing.name,
            sortOrder: index,
          })),
        });
      }
    }

    if (input.variants) {
      const keepIds = input.variants
        .map((variant) => variant.id)
        .filter((value): value is string => Boolean(value));

      await tx.productVariant.updateMany({
        where: { productId: id, id: { notIn: keepIds } },
        data: { isActive: false },
      });

      for (const variant of input.variants) {
        if (variant.id) {
          await tx.productVariant.updateMany({
            where: { id: variant.id, productId: id },
            data: {
              sku: variant.sku,
              label: variant.label,
              priceMinor: variant.priceMinor,
              currency: variant.currency,
              isActive: variant.isActive,
            },
          });
        } else {
          await tx.productVariant.create({
            data: {
              productId: id,
              sku: variant.sku,
              label: variant.label,
              priceMinor: variant.priceMinor,
              currency: variant.currency,
              isActive: variant.isActive,
            },
          });
        }
      }
    }

    await tx.auditLog.create({
      data: {
        actorId,
        action: "product.updated",
        entityType: "Product",
        entityId: id,
        beforeJson: JSON.stringify({
          status: existing.status,
          stockQuantity: existing.stockQuantity,
        }),
        afterJson: JSON.stringify({
          status: input.status ?? existing.status,
          stockQuantity: input.stockQuantity ?? existing.stockQuantity,
        }),
      },
    });
  });

  return getProductForStaff(id);
}

export async function getProductForStaff(id: string) {
  const product = await findProductById(id);
  if (!product) throw notFound("Product not found.");
  return toProductDto(product);
}

/** Soft deactivation. Nothing is deleted, so order history stays intact. */
export async function deactivateProduct(id: string, actorId: string) {
  const existing = await findProductById(id);
  if (!existing) throw notFound("Product not found.");

  await prisma.$transaction(async (tx) => {
    await tx.product.update({
      where: { id },
      data: { status: "ARCHIVED", deletedAt: new Date() },
    });
    await tx.auditLog.create({
      data: {
        actorId,
        action: "product.deactivated",
        entityType: "Product",
        entityId: id,
        beforeJson: JSON.stringify({ status: existing.status }),
        afterJson: JSON.stringify({ status: "ARCHIVED" }),
      },
    });
  });

  return { id, status: "ARCHIVED" };
}
