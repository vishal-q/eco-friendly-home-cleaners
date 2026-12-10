import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { getProductById } from "@/lib/services/product.service";

export const GET = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (_request, context) => {
    const { id } = await context.params;
    return ok(await getProductById(id));
  },
);
