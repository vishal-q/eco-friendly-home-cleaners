import { withErrorHandling } from "@/lib/http/handler";
import { created, ok } from "@/lib/http/responses";
import { requireRole } from "@/lib/auth/guards";
import { upsertInstructionSchema } from "@/lib/validation/batch.schema";
import { upsertInstruction } from "@/lib/services/batch.service";

export const POST = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (request, context) => {
    const user = await requireRole("ADMIN", "PRODUCT_CONTENT_MANAGER");
    const { id } = await context.params;
    const input = upsertInstructionSchema.parse(
      await request.json().catch(() => ({})),
    );
    const instruction = await upsertInstruction(id, input, user.id);
    return created({
      id: instruction.id,
      locale: instruction.locale,
      version: instruction.version,
      approved: Boolean(instruction.approvedAt),
    });
  },
);
