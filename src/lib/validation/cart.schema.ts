import { z } from "zod";

export const addItemSchema = z.object({
  variantId: z.string().trim().min(3, "Choose a product option."),
  quantity: z.coerce
    .number()
    .int("Use a whole number.")
    .min(1, "Add at least one.")
    .max(20, "Maximum 20 per option.")
    .default(1),
});

export const updateQuantitySchema = z.object({
  quantity: z.coerce.number().int("Use a whole number.").min(0).max(20),
});

export const checkoutSchema = z.object({
  addressId: z.string().trim().min(3, "Choose a delivery address."),
  acceptTerms: z
    .boolean()
    .refine((value) => value === true, "Accept the terms and privacy notice."),
  idempotencyKey: z.string().trim().min(8, "Missing request key.").max(80),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
