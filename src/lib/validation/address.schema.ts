import { z } from "zod";

export const addressSchema = z.object({
  label: z.string().trim().max(40).optional().or(z.literal("")),
  recipient: z.string().trim().min(2, "Enter the recipient name.").max(120),
  phone: z
    .string()
    .trim()
    .min(7, "Enter a contact phone number.")
    .max(32)
    .regex(/^[0-9 +()-]+$/, "Use digits, spaces, +, - or brackets only."),
  line1: z.string().trim().min(3, "Enter the first address line.").max(160),
  line2: z.string().trim().max(160).optional().or(z.literal("")),
  city: z.string().trim().min(2, "Enter the city or town.").max(80),
  region: z.string().trim().max(80).optional().or(z.literal("")),
  postalCode: z
    .string()
    .trim()
    .min(3, "Enter the postal code.")
    .max(16, "That postal code is too long."),
  country: z.string().trim().min(2, "Enter the country.").max(80),
  isDefault: z.boolean().optional(),
});

export type AddressInput = z.infer<typeof addressSchema>;
