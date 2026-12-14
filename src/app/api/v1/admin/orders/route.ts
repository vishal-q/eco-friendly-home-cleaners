import { z } from "zod";
import { prisma } from "@/db/prisma";
import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireRole } from "@/lib/auth/guards";
import { parseSearchParams } from "@/lib/validation/common.schema";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/admin/constants";

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(80).optional(),
  status: z.enum(ORDER_STATUSES).optional(),
  paymentStatus: z.enum(PAYMENT_STATUSES).optional(),
});

const roles = ["ADMIN", "SUPPORT_AGENT"] as const;

export const GET = withErrorHandling(async (request) => {
  await requireRole(...roles);
  const { page, perPage, q, status, paymentStatus } = parseSearchParams(
    querySchema,
    request.url,
  );

  const where = {
    ...(status ? { status } : {}),
    ...(paymentStatus ? { paymentStatus } : {}),
    ...(q
      ? {
          OR: [
            { orderNumber: { contains: q } },
            { user: { email: { contains: q } } },
            { user: { name: { contains: q } } },
          ],
        }
      : {}),
  };

  const [rows, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
      include: {
        user: { select: { id: true, name: true, email: true } },
        _count: { select: { items: true } },
      },
    }),
    prisma.order.count({ where }),
  ]);

  return ok(
    rows.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      paymentStatus: order.paymentStatus,
      totalMinor: order.totalMinor,
      currency: order.currency,
      itemCount: order._count.items,
      createdAt: order.createdAt.toISOString(),
      customer: order.user,
    })),
    { page, perPage, total },
  );
});
