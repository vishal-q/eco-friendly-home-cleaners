import { z } from "zod";

export const ticketCategorySchema = z.enum([
  "order",
  "product",
  "safety",
  "account",
  "other",
]);

export const ticketStatusSchema = z.enum([
  "OPEN",
  "PENDING_CUSTOMER",
  "RESOLVED",
  "CLOSED",
]);

export const createTicketSchema = z.object({
  subject: z.string().trim().min(3, "Enter a subject.").max(160),
  category: ticketCategorySchema,
  description: z.string().trim().min(10, "Describe the issue.").max(4000),
  productId: z.string().trim().min(3).optional().or(z.literal("")),
  batchCode: z.string().trim().max(60).optional().or(z.literal("")),
  orderId: z.string().trim().min(3).optional().or(z.literal("")),
});

export const addMessageSchema = z.object({
  body: z.string().trim().min(1, "Write a message.").max(4000),
  isInternal: z.boolean().optional(),
});

export const updateTicketSchema = z.object({
  status: ticketStatusSchema.optional(),
  priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT"]).optional(),
  assignedToId: z.string().trim().min(3).optional().or(z.literal("")),
  replacementDecision: z.string().trim().max(500).optional().or(z.literal("")),
  acknowledged: z.boolean().optional(),
  escalated: z.boolean().optional(),
});

export type CreateTicketInput = z.infer<typeof createTicketSchema>;
export type AddMessageInput = z.infer<typeof addMessageSchema>;
export type UpdateTicketInput = z.infer<typeof updateTicketSchema>;
