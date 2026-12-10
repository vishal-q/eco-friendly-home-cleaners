import { z } from "zod";

export const trackEventSchema = z.object({
  name: z.string().trim().min(1).max(80),
  path: z.string().trim().max(240).optional().or(z.literal("")),
  anonymousId: z.string().trim().max(80).optional().or(z.literal("")),
});

export type TrackEventInput = z.infer<typeof trackEventSchema>;
