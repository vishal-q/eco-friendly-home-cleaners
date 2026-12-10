import { withErrorHandling } from "@/lib/http/handler";
import { created, ok } from "@/lib/http/responses";
import { requireUser } from "@/lib/auth/guards";
import { addressSchema } from "@/lib/validation/address.schema";
import { createAddress, listAddresses } from "@/lib/services/address.service";

export const GET = withErrorHandling(async () => {
  const session = await requireUser();
  return ok(await listAddresses(session.id));
});

export const POST = withErrorHandling(async (request) => {
  const session = await requireUser();
  const input = addressSchema.parse(await request.json().catch(() => ({})));
  return created(await createAddress(session.id, input));
});
