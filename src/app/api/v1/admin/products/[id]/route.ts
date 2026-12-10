import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireRole } from "@/lib/auth/guards";
import { productUpdateSchema } from "@/lib/validation/product.schema";
import {
  deactivateProduct,
  getProductForStaff,
  updateProduct,
} from "@/lib/services/product.service";

const roles = ["PRODUCT_CONTENT_MANAGER", "ADMIN"] as const;

export const GET = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (_request, context) => {
    await requireRole(...roles);
    const { id } = await context.params;
    return ok(await getProductForStaff(id));
  },
);

export const PATCH = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (request, context) => {
    const user = await requireRole(...roles);
    const { id } = await context.params;
    const input = productUpdateSchema.parse(await request.json().catch(() => ({})));
    return ok(await updateProduct(id, input, user.id));
  },
);

/** Soft delete: status becomes ARCHIVED and the row leaves the public catalog. */
export const DELETE = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (_request, context) => {
    const user = await requireRole(...roles);
    const { id } = await context.params;
    return ok(await deactivateProduct(id, user.id));
  },
);
