import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireUser } from "@/lib/auth/guards";

export const GET = withErrorHandling(async () => {
  const user = await requireUser();
  return ok({
    id: user.id,
    email: user.email,
    name: user.name,
    roles: user.roles,
    permissions: user.permissions,
    mfaEnabled: user.mfaEnabled,
  });
});
