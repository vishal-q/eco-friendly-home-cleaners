import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { getProductBySlug } from "@/lib/services/product.service";

export const GET = withErrorHandling<{ params: Promise<{ slug: string }> }>(
  async (_request, context) => {
    const { slug } = await context.params;
    const product = await getProductBySlug(slug);
    return ok(product);
  },
);
