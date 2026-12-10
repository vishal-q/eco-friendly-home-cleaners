import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireRole } from "@/lib/auth/guards";
import { z } from "zod";
import { setActiveBatch } from "@/lib/services/batch.service";

const bodySchema = z.object({ isActive: z.boolean() });

export const POST = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (request, context) => {
    const user = await requireRole("ADMIN", "PRODUCT_CONTENT_MANAGER");
    const { id } = await context.params;
    const input = bodySchema.parse(await request.json().catch(() => ({})));
    return ok(await setActiveBatch(id, input.isActive, user.id));
  },
);
