import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { prisma } from "@/db/prisma";
import { listFeedbackForProduct } from "@/lib/services/feedback.service";

export const GET = withErrorHandling<{ params: Promise<{ slug: string }> }>(
  async (_request, context) => {
    const { slug } = await context.params;
    const product = await prisma.product.findUnique({
      where: { slug },
      select: { id: true },
    });
    if (!product) {
      return ok([]);
    }
    return ok(await listFeedbackForProduct(product.id));
  },
);
