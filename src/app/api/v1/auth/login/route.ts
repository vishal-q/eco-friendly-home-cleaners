import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { loginSchema } from "@/lib/validation/auth.schema";
import { loginUser } from "@/lib/services/auth.service";
import { createSession } from "@/lib/auth/session";
import { clientKey, rateLimit } from "@/lib/http/rate-limit";
import { AppError, ErrorCode } from "@/lib/http/errors";
import { prisma } from "@/db/prisma";

export const POST = withErrorHandling(async (request) => {
  const limit = rateLimit(clientKey(request, "login"), 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    throw new AppError(
      ErrorCode.RATE_LIMITED,
      429,
      "Too many attempts. Try again later.",
    );
  }

  const body = await request.json().catch(() => ({}));
  const input = loginSchema.parse(body);
  const user = await loginUser(input);

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  await createSession({
    userId: user.id,
    ip,
    userAgent: request.headers.get("user-agent") ?? undefined,
  });

  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      action: "user.signed_in",
      entityType: "User",
      entityId: user.id,
      ip,
    },
  });

  const roles = await prisma.userRole.findMany({
    where: { userId: user.id },
    select: { role: { select: { name: true } } },
  });

  return ok({
    id: user.id,
    email: user.email,
    name: user.name,
    roles: roles.map((entry) => entry.role.name),
  });
});
