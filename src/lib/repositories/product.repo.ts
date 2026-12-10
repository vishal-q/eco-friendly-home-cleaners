import { prisma } from "@/db/prisma";

export const productInclude = {
  category: true,
  variants: { orderBy: { priceMinor: "asc" } },
  images: { orderBy: { sortOrder: "asc" } },
} as const;

type ListInput = {
  skip?: number;
  take?: number;
  category?: string;
  q?: string;
  productType?: string;
  includeInactive?: boolean;
};

function where(input: ListInput) {
  return {
    ...(input.includeInactive ? {} : { status: "ACTIVE", deletedAt: null }),
    ...(input.category ? { category: { slug: input.category } } : {}),
    ...(input.productType ? { productType: input.productType } : {}),
    ...(input.q
      ? {
          OR: [
            { name: { contains: input.q } },
            { tagline: { contains: input.q } },
            { shortDescription: { contains: input.q } },
          ],
        }
      : {}),
  };
}

export function findProducts(input: ListInput) {
  return prisma.product.findMany({
    where: where(input),
    include: productInclude,
    orderBy: { createdAt: "desc" },
    ...(input.skip !== undefined ? { skip: input.skip } : {}),
    ...(input.take !== undefined ? { take: input.take } : {}),
  });
}

export function countProducts(input: ListInput) {
  return prisma.product.count({ where: where(input) });
}

export function findProductBySlug(slug: string, includeInactive = false) {
  return prisma.product.findFirst({
    where: {
      slug,
      ...(includeInactive ? {} : { status: "ACTIVE", deletedAt: null }),
    },
    include: productInclude,
  });
}

export function findProductById(id: string) {
  return prisma.product.findUnique({ where: { id }, include: productInclude });
}

export function listCategories() {
  return prisma.category.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });
}

export function findCategoryBySlug(slug: string) {
  return prisma.category.findUnique({ where: { slug } });
}
