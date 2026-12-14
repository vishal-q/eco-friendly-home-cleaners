import { z } from "zod";
import { prisma } from "@/db/prisma";
import { withErrorHandling } from "@/lib/http/handler";
import { created, ok } from "@/lib/http/responses";
import { requireRole } from "@/lib/auth/guards";
import { conflict } from "@/lib/http/errors";

const createSchema = z.object({
  name: z.string().trim().min(2, "Enter a category name.").max(80),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2, "Enter a slug.")
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens."),
  description: z.string().trim().max(600).optional().or(z.literal("")),
  imageUrl: z.string().trim().max(500).optional().or(z.literal("")),
  sortOrder: z.number().int().min(0).max(999).optional(),
  isActive: z.boolean().optional(),
});

/** Catalogue roles only. Counts come from the products table, not a cache. */
export const GET = withErrorHandling(async () => {
  await requireRole("PRODUCT_CONTENT_MANAGER", "ADMIN");
  const rows = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true } } },
  });
  return ok(
    rows.map((row) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      description: row.description,
      imageUrl: row.imageUrl,
      sortOrder: row.sortOrder,
      isActive: row.isActive,
      productCount: row._count.products,
    })),
  );
});

export const POST = withErrorHandling(async (request) => {
  const user = await requireRole("PRODUCT_CONTENT_MANAGER", "ADMIN");
  const input = createSchema.parse(await request.json().catch(() => ({})));

  const duplicate = await prisma.category.findUnique({ where: { slug: input.slug } });
  if (duplicate) throw conflict("That category slug is already in use.");

  const category = await prisma.$transaction(async (tx) => {
    const row = await tx.category.create({
      data: {
        name: input.name,
        slug: input.slug,
        description: input.description || null,
        imageUrl: input.imageUrl || null,
        sortOrder: input.sortOrder ?? 0,
        isActive: input.isActive ?? true,
      },
    });
    await tx.auditLog.create({
      data: {
        actorId: user.id,
        action: "category.created",
        entityType: "Category",
        entityId: row.id,
        afterJson: JSON.stringify({ slug: row.slug, name: row.name }),
      },
    });
    return row;
  });

  return created(category);
});
