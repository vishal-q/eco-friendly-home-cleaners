import { z } from "zod";

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(120).optional(),
  phone: z
    .string()
    .trim()
    .max(32)
    .regex(/^[0-9 +()-]*$/, "Use digits, spaces, +, - or brackets only.")
    .optional()
    .or(z.literal("")),
  marketingConsent: z.boolean().optional(),
});
