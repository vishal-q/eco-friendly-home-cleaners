import { z } from "zod";
import { prisma } from "@/db/prisma";
import { withErrorHandling } from "@/lib/http/handler";
import { created, ok } from "@/lib/http/responses";
import { AppError, ErrorCode } from "@/lib/http/errors";
import { clientKey, rateLimit } from "@/lib/http/rate-limit";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(120),
  email: z.string().trim().email("Enter a valid email address.").max(200),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  subject: z.string().trim().min(3, "Enter a subject.").max(160),
  message: z
    .string()
    .trim()
    .min(20, "Add a little more detail (at least 20 characters).")
    .max(5000),
  consent: z.literal(true, {
    message: "Please accept the privacy notice to continue.",
  }),
  website: z.string().max(200).optional(),
});

export const POST = withErrorHandling(async (request) => {
  const limit = rateLimit(clientKey(request, "contact"), 5, 10 * 60 * 1000);
  if (!limit.allowed) {
    throw new AppError(
      ErrorCode.RATE_LIMITED,
      429,
      "Too many messages. Try again later.",
    );
  }
  const input = schema.parse(await request.json().catch(() => ({})));
  // Honeypot field filled: pretend success, store nothing.
  if (input.website) return ok({ received: true });

  const enquiry = await prisma.contactEnquiry.create({
    data: {
      name: input.name,
      email: input.email,
      phone: input.phone || null,
      subject: input.subject,
      message: input.message,
      status: "NEW",
    },
    select: { id: true },
  });
  return created({ received: true, id: enquiry.id });
});
