import { z } from "zod";
import { prisma } from "@/db/prisma";
import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireRole } from "@/lib/auth/guards";
import { parseSearchParams } from "@/lib/validation/common.schema";

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(50),
  action: z.string().trim().max(60).optional(),
  q: z.string().trim().max(80).optional(),
});

/**
 * Read-only for ADMIN and QA_REGULATORY. There is no write route for the audit
 * log anywhere in the application. No secret is ever written to these rows.
 */
export const GET = withErrorHandling(async (request) => {
  await requireRole("ADMIN", "QA_REGULATORY");
  const { page, perPage, action, q } = parseSearchParams(querySchema, request.url);

  const where = {
    ...(action ? { action } : {}),
    ...(q
      ? {
          OR: [
            { entityType: { contains: q } },
            { entityId: { contains: q } },
            { actor: { email: { contains: q } } },
          ],
        }
      : {}),
  };

  const [rows, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
      select: {
        id: true,
        action: true,
        entityType: true,
        entityId: true,
        beforeJson: true,
        afterJson: true,
        createdAt: true,
        actor: { select: { email: true, name: true } },
      },
    }),
    prisma.auditLog.count({ where }),
  ]);

  return ok(
    rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() })),
    { page, perPage, total },
  );
});
