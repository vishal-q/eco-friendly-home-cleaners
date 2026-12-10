import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import {
  parseSearchParams,
  productQuerySchema,
} from "@/lib/validation/common.schema";
import { listProducts } from "@/lib/services/product.service";

export const GET = withErrorHandling(async (request) => {
  const query = parseSearchParams(productQuerySchema, request.url);
  const result = await listProducts(query);
  return ok(result.items, result.meta);
});
