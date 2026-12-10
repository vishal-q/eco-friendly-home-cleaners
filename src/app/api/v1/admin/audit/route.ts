import { prisma } from "@/db/prisma";
import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireRole } from "@/lib/auth/guards";

/**
 * Read-only for ADMIN and QA_REGULATORY. There is no write route for the audit
 * log anywhere in the application.
 */
export const GET = withErrorHandling(async (request) => {
  await requireRole("ADMIN", "QA_REGULATORY");
  const limit = Math.min(
    Number(new URL(request.url).searchParams.get("limit") ?? 50) || 50,
    200,
  );

  const rows = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      id: true,
      action: true,
      entityType: true,
      entityId: true,
      createdAt: true,
      actor: { select: { email: true } },
    },
  });

  return ok(rows);
});
