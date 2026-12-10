import { prisma } from "@/db/prisma";
import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireRole } from "@/lib/auth/guards";
import { parseSearchParams, paginationSchema } from "@/lib/validation/common.schema";

export const GET = withErrorHandling(async (request) => {
  await requireRole("ADMIN");
  const { page, perPage } = parseSearchParams(paginationSchema, request.url);

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
      select: {
        id: true,
        email: true,
        name: true,
        status: true,
        createdAt: true,
        roles: { select: { role: { select: { name: true } } } },
      },
    }),
    prisma.user.count(),
  ]);

  return ok(
    users.map((user) => ({
      id: user.id,
      email: user.email,
      name: user.name,
      status: user.status,
      roles: user.roles.map((entry) => entry.role.name),
      createdAt: user.createdAt,
    })),
    { page, perPage, total },
  );
});
