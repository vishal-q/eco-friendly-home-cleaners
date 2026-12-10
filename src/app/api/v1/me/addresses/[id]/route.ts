import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireUser } from "@/lib/auth/guards";
import { addressSchema } from "@/lib/validation/address.schema";
import { deleteAddress, updateAddress } from "@/lib/services/address.service";

export const PATCH = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (request, context) => {
    const session = await requireUser();
    const { id } = await context.params;
    const input = addressSchema.parse(await request.json().catch(() => ({})));
    return ok(await updateAddress(session.id, id, input));
  },
);

export const DELETE = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (_request, context) => {
    const session = await requireUser();
    const { id } = await context.params;
    return ok(await deleteAddress(session.id, id));
  },
);
