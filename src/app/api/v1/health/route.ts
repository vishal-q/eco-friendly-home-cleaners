import { checkDatabase } from "@/db/prisma";
import { withErrorHandling } from "@/lib/http/handler";
import { ok, fail } from "@/lib/http/responses";

/**
 * Liveness and readiness in one call. It reports whether the database answers,
 * the API version and the environment. No host, user, path or key is exposed.
 */
export const GET = withErrorHandling(async (_request, { requestId }) => {
  const started = Date.now();
  const database = await checkDatabase();

  if (!database) {
    return fail(503, "DATABASE_UNAVAILABLE", "Database is not reachable.", {
      requestId,
    });
  }

  return ok(
    {
      status: "ok",
      database: "up",
      version: "v1",
      environment: process.env.NODE_ENV ?? "development",
      checkedAt: new Date().toISOString(),
      latencyMs: Date.now() - started,
    },
    { requestId },
  );
});
