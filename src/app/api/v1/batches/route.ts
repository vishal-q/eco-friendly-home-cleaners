import { withErrorHandling } from "@/lib/http/handler";
import { created, ok } from "@/lib/http/responses";
import { requireRole } from "@/lib/auth/guards";
import { createBatchSchema } from "@/lib/validation/batch.schema";
import { createBatch, listBatchesForStaff } from "@/lib/services/batch.service";

const staff = () => requireRole("ADMIN", "PRODUCT_CONTENT_MANAGER");

export const GET = withErrorHandling(async () => {
  await staff();
  return ok(await listBatchesForStaff());
});

export const POST = withErrorHandling(async (request) => {
  const user = await staff();
  const input = createBatchSchema.parse(await request.json().catch(() => ({})));
  return created(await createBatch(input, user.id));
});
