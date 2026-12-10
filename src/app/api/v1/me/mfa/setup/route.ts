import { withErrorHandling } from "@/lib/http/handler";
import { created, ok } from "@/lib/http/responses";
import { requireUser } from "@/lib/auth/guards";
import { prisma } from "@/db/prisma";
import { generateMfaSecret, otpauthUri } from "@/lib/auth/mfa";

export const POST = withErrorHandling(async () => {
  const user = await requireUser();
  const secret = generateMfaSecret();
  await prisma.user.update({
    where: { id: user.id },
    data: { mfaSecretEncrypted: secret, mfaEnabled: false },
  });
  return created({ secret, otpauthUri: otpauthUri(secret, user.email) });
});
