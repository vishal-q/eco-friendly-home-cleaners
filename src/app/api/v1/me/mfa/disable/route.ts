import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireUser } from "@/lib/auth/guards";
import { prisma } from "@/db/prisma";
import { verifyTotp } from "@/lib/auth/mfa";
import { badRequest } from "@/lib/http/errors";

export const POST = withErrorHandling(async (request) => {
  const user = await requireUser();
  const body = await request.json().catch(() => ({}));
  const token = String(body?.token ?? "").trim();
  const record = await prisma.user.findUnique({
    where: { id: user.id },
    select: { mfaSecretEncrypted: true, mfaEnabled: true },
  });
  if (!record?.mfaEnabled || !record.mfaSecretEncrypted) {
    throw badRequest("MFA is not enabled.");
  }
  if (!verifyTotp(record.mfaSecretEncrypted, token)) {
    throw badRequest("That code is not valid. Try again.", { token: "Invalid code." });
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { mfaEnabled: false, mfaSecretEncrypted: null },
  });
  return ok({ mfaEnabled: false });
});
