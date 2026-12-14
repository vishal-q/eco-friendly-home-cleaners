import { z } from "zod";
import { prisma } from "@/db/prisma";
import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireRole } from "@/lib/auth/guards";
import { badRequest, notFound } from "@/lib/http/errors";
import { parseSearchParams } from "@/lib/validation/common.schema";

const querySchema = z.object({
  q: z.string().trim().max(80).optional(),
  filter: z.enum(["all", "low", "out"]).default("all"),
});

const adjustSchema = z.object({
  productId: z.string().min(1, "Choose a product."),
  quantity: z.number().int("Use a whole number.").min(0).max(1_000_000),
  reason: z.string().trim().max(200).optional().or(z.literal("")),
});

const roles = ["PRODUCT_CONTENT_MANAGER", "ADMIN"] as const;

export const GET = withErrorHandling(async (request) => {
  await requireRole(...roles);
  const { q, filter } = parseSearchParams(querySchema, request.url);

  const rows = await prisma.product.findMany({
    where: {
      deletedAt: null,
      ...(q ? { name: { contains: q } } : {}),
    },
    orderBy: { stockQuantity: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      stockQuantity: true,
      lowStockThreshold: true,
      status: true,
      variants: { select: { sku: true } },
    },
  });

  const items = rows
    .filter((row) =>
      filter === "out"
        ? row.stockQuantity <= 0
        : filter === "low"
          ? row.stockQuantity > 0 && row.stockQuantity <= row.lowStockThreshold
          : true,
    )
    .map((row) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      sku: row.variants[0]?.sku ?? null,
      stockQuantity: row.stockQuantity,
      lowStockThreshold: row.lowStockThreshold,
      status: row.status,
      state:
        row.stockQuantity <= 0
          ? "OUT"
          : row.stockQuantity <= row.lowStockThreshold
            ? "LOW"
            : "OK",
    }));

  return ok(items, { total: items.length });
});

/** Server-side validation and an audit row for every change. */
export const PATCH = withErrorHandling(async (request) => {
  const user = await requireRole(...roles);
  const input = adjustSchema.parse(await request.json().catch(() => ({})));

  const product = await prisma.product.findFirst({
    where: { id: input.productId, deletedAt: null },
    select: { id: true, name: true, stockQuantity: true },
  });
  if (!product) throw notFound("Product not found.");
  if (product.stockQuantity === input.quantity) {
    throw badRequest("The stock already has that value.");
  }

  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.product.update({
      where: { id: product.id },
      data: { stockQuantity: input.quantity },
      select: { id: true, stockQuantity: true },
    });
    await tx.auditLog.create({
      data: {
        actorId: user.id,
        action: "inventory.adjusted",
        entityType: "Product",
        entityId: product.id,
        beforeJson: JSON.stringify({ stockQuantity: product.stockQuantity }),
        afterJson: JSON.stringify({
          stockQuantity: input.quantity,
          reason: input.reason || null,
        }),
      },
    });
    return row;
  });

  return ok(updated);
});
