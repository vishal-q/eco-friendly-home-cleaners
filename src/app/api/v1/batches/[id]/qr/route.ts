import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireRole } from "@/lib/auth/guards";
import { getBatchForStaff, generateQr } from "@/lib/services/batch.service";

export const GET = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (_request, context) => {
    await requireRole("ADMIN", "PRODUCT_CONTENT_MANAGER");
    const { id } = await context.params;
    const batch = await getBatchForStaff(id);
    const qr = await generateQr(batch.publicCode);
    return ok({ ...qr, batch });
  },
);
