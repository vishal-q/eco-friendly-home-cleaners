import { z } from "zod";

/**
 * Typed environment reader. Missing values fail at startup, not at request time.
 * Secrets are never logged.
 */
const schema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  DATABASE_URL: z.string().min(1),
  AUTH_SECRET: z.string().min(32, "AUTH_SECRET must be at least 32 characters"),
  APP_URL: z.string().url().default("http://127.0.0.1:3000"),
  CORS_ORIGINS: z.string().default(""),
  SESSION_COOKIE_NAME: z.string().default("eco_session"),
  SESSION_TTL_HOURS: z.coerce.number().int().positive().default(720),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
  RAZORPAY_KEY_ID: z.string().optional(),
  RAZORPAY_KEY_SECRET: z.string().optional(),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional(),
  NEXT_PUBLIC_RAZORPAY_KEY_ID: z.string().optional(),
  EMAIL_PROVIDER: z.enum(["console", "resend", "zoho"]).default("console"),
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().default("no-reply@example.com"),
  ZOHO_SMTP_HOST: z.string().default("smtp.zoho.in"),
  ZOHO_SMTP_PORT: z.coerce.number().int().default(465),
  ZOHO_SMTP_USER: z.string().optional(),
  ZOHO_SMTP_PASS: z.string().optional(),
  ZOHO_SMTP_FROM: z.string().optional(),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const names = parsed.error.issues.map((issue) => issue.path.join("."));
  throw new Error(
    `Invalid environment configuration. Check these variables: ${names.join(", ")}`,
  );
}

export const env = parsed.data;

export const isProduction = env.NODE_ENV === "production";

export const corsOrigins = env.CORS_ORIGINS.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
