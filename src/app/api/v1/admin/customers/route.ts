import { z } from "zod";
import { prisma } from "@/db/prisma";
import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireRole } from "@/lib/auth/guards";
import { parseSearchParams } from "@/lib/validation/common.schema";

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(80).optional(),
});

const roles = ["ADMIN", "SUPPORT_AGENT"] as const;

/** Customer list with real aggregate spend. No password or token field is selected. */
export const GET = withErrorHandling(async (request) => {
  await requireRole(...roles);
  const { page, perPage, q } = parseSearchParams(querySchema, request.url);

  const where = {
    deletedAt: null,
    roles: { some: { role: { name: "CUSTOMER" } } },
    ...(q
      ? { OR: [{ email: { contains: q } }, { name: { contains: q } }] }
      : {}),
  };

  const [rows, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        status: true,
        createdAt: true,
        _count: { select: { orders: true } },
        orders: { select: { totalMinor: true, paymentStatus: true, currency: true } },
      },
    }),
    prisma.user.count({ where }),
  ]);

  return ok(
    rows.map((row) => {
      const paid = row.orders.filter((order) => order.paymentStatus === "PAID");
      return {
        id: row.id,
        name: row.name,
        email: row.email,
        phone: row.phone,
        status: row.status,
        createdAt: row.createdAt.toISOString(),
        orderCount: row._count.orders,
        totalSpendMinor: paid.reduce((sum, order) => sum + order.totalMinor, 0),
        currency: paid[0]?.currency ?? row.orders[0]?.currency ?? "GBP",
      };
    }),
    { page, perPage, total },
  );
});
