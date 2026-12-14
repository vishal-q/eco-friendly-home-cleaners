import { z } from "zod";
import { prisma } from "@/db/prisma";
import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireRole } from "@/lib/auth/guards";
import { conflict, notFound } from "@/lib/http/errors";

const updateSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens.")
    .optional(),
  description: z.string().trim().max(600).nullable().optional(),
  imageUrl: z.string().trim().max(500).nullable().optional(),
  sortOrder: z.number().int().min(0).max(999).optional(),
  isActive: z.boolean().optional(),
});

const roles = ["PRODUCT_CONTENT_MANAGER", "ADMIN"] as const;

export const PATCH = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (request, context) => {
    const user = await requireRole(...roles);
    const { id } = await context.params;
    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) throw notFound("Category not found.");

    const input = updateSchema.parse(await request.json().catch(() => ({})));

    if (input.slug && input.slug !== existing.slug) {
      const duplicate = await prisma.category.findUnique({ where: { slug: input.slug } });
      if (duplicate) throw conflict("That category slug is already in use.");
    }

    const updated = await prisma.$transaction(async (tx) => {
      const row = await tx.category.update({
        where: { id },
        data: {
          ...(input.name ? { name: input.name } : {}),
          ...(input.slug ? { slug: input.slug } : {}),
          ...(input.description !== undefined
            ? { description: input.description || null }
            : {}),
          ...(input.imageUrl !== undefined ? { imageUrl: input.imageUrl || null } : {}),
          ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
          ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        },
      });
      await tx.auditLog.create({
        data: {
          actorId: user.id,
          action: "category.updated",
          entityType: "Category",
          entityId: id,
          beforeJson: JSON.stringify({ name: existing.name, isActive: existing.isActive }),
          afterJson: JSON.stringify({ name: row.name, isActive: row.isActive }),
        },
      });
      return row;
    });

    return ok(updated);
  },
);

/**
 * A category with products cannot be deleted: the product rows point at it and
 * deleting would hide catalogue items. Deactivate it instead.
 */
export const DELETE = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (_request, context) => {
    const user = await requireRole(...roles);
    const { id } = await context.params;
    const existing = await prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });
    if (!existing) throw notFound("Category not found.");
    if (existing._count.products > 0) {
      throw conflict(
        `This category still holds ${existing._count.products} product(s). Move them first.`,
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.category.delete({ where: { id } });
      await tx.auditLog.create({
        data: {
          actorId: user.id,
          action: "category.deleted",
          entityType: "Category",
          entityId: id,
          beforeJson: JSON.stringify({ slug: existing.slug, name: existing.name }),
        },
      });
    });

    return ok({ id, deleted: true });
  },
);
