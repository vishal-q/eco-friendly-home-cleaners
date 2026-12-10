import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireUser } from "@/lib/auth/guards";
import { setDefaultAddress } from "@/lib/services/address.service";

export const POST = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (_request, context) => {
    const session = await requireUser();
    const { id } = await context.params;
    return ok(await setDefaultAddress(session.id, id));
  },
);
