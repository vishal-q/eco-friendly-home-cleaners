import { z } from "zod";
import { prisma } from "@/db/prisma";
import { withErrorHandling } from "@/lib/http/handler";
import { created } from "@/lib/http/responses";
import { AppError, ErrorCode, badRequest } from "@/lib/http/errors";
import { clientKey, rateLimit } from "@/lib/http/rate-limit";

const MAX_CV_BYTES = 5 * 1024 * 1024;
const CV_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const fieldSchema = z.object({
  jobSlug: z.string().trim().min(2).max(120),
  fullName: z.string().trim().min(2, "Enter your full name.").max(120),
  email: z.string().trim().email("Enter a valid email address.").max(200),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  coverLetter: z.string().trim().max(5000).optional().or(z.literal("")),
  consent: z.literal("true", {
    message: "Please accept the privacy notice to continue.",
  }),
  website: z.string().max(200).optional(),
});

export const POST = withErrorHandling(async (request) => {
  const limit = rateLimit(clientKey(request, "careers-apply"), 5, 60 * 60 * 1000);
  if (!limit.allowed) {
    throw new AppError(
      ErrorCode.RATE_LIMITED,
      429,
      "Too many applications. Try again later.",
    );
  }
  const form = await request.formData().catch(() => null);
  if (!form) throw badRequest("Send the form with a CV file.");

  const raw: Record<string, string> = {};
  for (const key of [
    "jobSlug",
    "fullName",
    "email",
    "phone",
    "coverLetter",
    "consent",
    "website",
  ]) {
    raw[key] = String(form.get(key) ?? "");
  }
  const input = fieldSchema.parse(raw);
  if (input.website) return created({ received: true });

  const job = await prisma.jobOpening.findFirst({
    where: { slug: input.jobSlug, status: "OPEN" },
  });
  if (!job) throw badRequest("This job is no longer open.");
  if (job.applicationDeadline && job.applicationDeadline.getTime() < Date.now()) {
    throw badRequest("The application deadline has passed.");
  }

  const file = form.get("resume");
  if (!(file instanceof File) || file.size === 0) {
    throw badRequest("Upload your CV to apply.", {
      resume: "Attach a PDF or DOCX file.",
    });
  }
  if (file.size > MAX_CV_BYTES) {
    throw badRequest("Your CV is too large. Maximum 5 MB.", {
      resume: "Maximum file size is 5 MB.",
    });
  }
  if (!CV_TYPES.has(file.type)) {
    throw badRequest("Use a PDF or DOCX file for your CV.", {
      resume: "Use a PDF or DOCX file.",
    });
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  if (file.type === "application/pdf" && buffer.subarray(0, 5).toString() !== "%PDF-") {
    throw badRequest("The PDF file is not valid.", { resume: "Choose a valid PDF." });
  }
  const safeName =
    file.name.replace(/[^A-Za-z0-9._-]/g, "_").slice(0, 100) || "cv.pdf";

  const application = await prisma.$transaction(async (tx) => {
    const asset = await tx.mediaAsset.create({
      data: {
        fileName: safeName,
        mimeType: file.type,
        sizeBytes: file.size,
        kind: "RESUME",
        data: buffer,
      },
      select: { id: true },
    });
    const row = await tx.jobApplication.create({
      data: {
        jobId: job.id,
        fullName: input.fullName,
        email: input.email,
        phone: input.phone || null,
        coverLetter: input.coverLetter || null,
        resumeId: asset.id,
        status: "NEW",
      },
      select: { id: true },
    });
    await tx.auditLog.create({
      data: {
        action: "application.submitted",
        entityType: "JobApplication",
        entityId: row.id,
        afterJson: JSON.stringify({ jobId: job.id }),
      },
    });
    return row;
  });

  return created({ received: true, id: application.id });
});
