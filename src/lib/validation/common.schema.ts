import { z } from "zod";

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(20),
});

export const productQuerySchema = paginationSchema.extend({
  category: z.string().trim().max(80).optional(),
  q: z.string().trim().max(80).optional(),
  productType: z
    .enum(["STARTER_KIT", "REFILL", "BUNDLE"])
    .optional(),
});

export function parseSearchParams<T extends z.ZodTypeAny>(
  schema: T,
  url: string,
): z.infer<T> {
  const params = new URL(url).searchParams;
  const raw: Record<string, string> = {};
  params.forEach((value, key) => {
    if (value !== "") raw[key] = value;
  });
  return schema.parse(raw);
}
