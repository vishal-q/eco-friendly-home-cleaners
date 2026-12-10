import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { getCategories } from "@/lib/services/product.service";

export const GET = withErrorHandling(async () => {
  const categories = await getCategories();
  return ok(categories);
});
