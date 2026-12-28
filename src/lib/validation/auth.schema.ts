import { z } from "zod";

const email = z
  .string()
  .trim()
  .toLowerCase()
  .email("Enter a valid email address.")
  .max(254);

const password = z
  .string()
  .min(12, "Use at least 12 characters.")
  .max(200, "That password is too long.");

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(120),
  email,
  password,
  acceptPrivacy: z
    .boolean()
    .refine((value) => value === true, "Accept the privacy notice to continue."),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password."),
});

export const forgotPasswordSchema = z.object({
  email,
});

export const resetPasswordSchema = z.object({
  token: z
    .string()
    .min(20, "This reset link is invalid.")
    .max(200, "This reset link is invalid."),
  password,
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
