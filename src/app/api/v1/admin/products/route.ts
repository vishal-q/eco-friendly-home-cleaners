import { withErrorHandling } from "@/lib/http/handler";
import { created, ok } from "@/lib/http/responses";
import { requireRole } from "@/lib/auth/guards";
import {
  parseSearchParams,
  productQuerySchema,
} from "@/lib/validation/common.schema";
import { productInputSchema } from "@/lib/validation/product.schema";
import {
  createProduct,
  listProductsForStaff,
} from "@/lib/services/product.service";

/** Content managers and admins only. Drafts and archived rows are included. */
export const GET = withErrorHandling(async (request) => {
  await requireRole("PRODUCT_CONTENT_MANAGER", "ADMIN");
  const query = parseSearchParams(productQuerySchema, request.url);
  const result = await listProductsForStaff(query);
  return ok(result.items, result.meta);
});

export const POST = withErrorHandling(async (request) => {
  const user = await requireRole("PRODUCT_CONTENT_MANAGER", "ADMIN");
  const input = productInputSchema.parse(await request.json().catch(() => ({})));
  const product = await createProduct(input, user.id);
  return created(product);
});
