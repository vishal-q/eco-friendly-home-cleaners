import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireRole } from "@/lib/auth/guards";
import { updateBatchSchema } from "@/lib/validation/batch.schema";
import {
  getBatchForStaff,
  updateBatch,
} from "@/lib/services/batch.service";

const staff = () => requireRole("ADMIN", "PRODUCT_CONTENT_MANAGER");

export const GET = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (_request, context) => {
    await staff();
    const { id } = await context.params;
    return ok(await getBatchForStaff(id));
  },
);

export const PATCH = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (request, context) => {
    const user = await staff();
    const { id } = await context.params;
    const input = updateBatchSchema.parse(await request.json().catch(() => ({})));
    return ok(await updateBatch(id, input, user.id));
  },
);
