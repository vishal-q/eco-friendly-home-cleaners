import { z } from "zod";

/** Only these intervals are approved. 1, 2 or 3 months. */
export const subscriptionIntervalSchema = z.coerce
  .number()
  .int("Use a whole number of months.")
  .refine((value) => [1, 2, 3].includes(value), "Choose 1, 2 or 3 months.");

export const subscriptionItemSchema = z.object({
  variantId: z.string().trim().min(3, "Choose a product option."),
  quantity: z.coerce
    .number()
    .int("Use a whole number.")
    .min(1, "Add at least one.")
    .max(20, "Maximum 20 per option."),
});

export const createSubscriptionSchema = z.object({
  items: z
    .array(subscriptionItemSchema)
    .min(1, "Add at least one product.")
    .max(20, "A plan can hold up to 20 lines."),
  intervalMonths: subscriptionIntervalSchema,
  addressId: z.string().trim().min(3, "Choose a delivery address."),
});

export const updateSubscriptionSchema = z
  .object({
    intervalMonths: subscriptionIntervalSchema.optional(),
    addressId: z.string().trim().min(3, "Choose a delivery address.").optional(),
  })
  .refine(
    (value) => value.intervalMonths !== undefined || value.addressId !== undefined,
    "Send an interval or an address.",
  );

export const pauseSubscriptionSchema = z.object({
  pausedUntil: z.coerce.date().optional(),
});

export const cancelSubscriptionSchema = z.object({
  reason: z.string().trim().max(300).optional().or(z.literal("")),
});

export type CreateSubscriptionInput = z.infer<typeof createSubscriptionSchema>;
export type UpdateSubscriptionInput = z.infer<typeof updateSubscriptionSchema>;
