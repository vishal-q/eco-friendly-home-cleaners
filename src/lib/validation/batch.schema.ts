import { z } from "zod";

export const batchLocaleSchema = z.enum(["en-GB", "hi-IN"]);

export const batchStepSchema = z.object({
  title: z.string().trim().min(1, "Enter a step title.").max(120),
  body: z.string().trim().min(1, "Enter step text.").max(1000),
});

export const createBatchSchema = z.object({
  variantId: z.string().trim().min(3, "Choose a product option."),
  code: z.string().trim().min(3).max(60).optional(),
  publicCode: z.string().trim().min(4).max(32).optional(),
  producedOn: z.coerce.date().optional(),
  bestBefore: z.coerce.date().optional(),
  isActive: z.boolean().optional(),
});

export const updateBatchSchema = z.object({
  variantId: z.string().trim().min(3).optional(),
  code: z.string().trim().min(3).max(60).optional(),
  publicCode: z.string().trim().min(4).max(32).optional(),
  producedOn: z.coerce.date().optional().nullable(),
  bestBefore: z.coerce.date().optional().nullable(),
  isActive: z.boolean().optional(),
});

export const upsertInstructionSchema = z.object({
  locale: batchLocaleSchema,
  version: z.coerce.number().int().min(1).optional(),
  steps: z.array(batchStepSchema).min(1, "Add at least one step."),
  safetyNotice: z.string().trim().max(1000).optional().or(z.literal("")),
  approved: z.boolean().optional(),
});

export type CreateBatchInput = z.infer<typeof createBatchSchema>;
export type UpdateBatchInput = z.infer<typeof updateBatchSchema>;
export type UpsertInstructionInput = z.infer<typeof upsertInstructionSchema>;
