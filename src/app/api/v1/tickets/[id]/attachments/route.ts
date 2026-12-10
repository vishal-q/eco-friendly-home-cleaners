import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { withErrorHandling } from "@/lib/http/handler";
import { created } from "@/lib/http/responses";
import { requireUser, hasRole } from "@/lib/auth/guards";
import { badRequest } from "@/lib/http/errors";
import { prisma } from "@/db/prisma";
import { addMessage } from "@/lib/services/ticket.service";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
]);

export const POST = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (request, context) => {
    const session = await requireUser();
    const { id } = await context.params;
    const isStaff = hasRole(session, "SUPPORT_AGENT", "ADMIN");

    const ticket = await prisma.ticket.findUnique({ where: { id } });
    if (!ticket) throw (await import("@/lib/http/errors")).notFound("Ticket not found.");
    if (!isStaff && ticket.userId !== session.id) {
      throw (await import("@/lib/http/errors")).notFound("Ticket not found.");
    }

    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) throw badRequest("Choose a file to upload.");
    if (file.size === 0) throw badRequest("The file is empty.");
    if (file.size > MAX_BYTES) throw badRequest("File is too large. Maximum 5 MB.");
    if (!ALLOWED.has(file.type)) {
      throw badRequest("That file type is not allowed.", { file: "Use an image or PDF." });
    }

    const body = String(form.get("body") ?? "").trim() || "Attachment";
    const isInternal = form.get("internal") === "true" && isStaff;

    const message = await addMessage(
      session.id,
      id,
      { body, isInternal },
      isStaff,
    );

    const safeName = file.name.replace(/[^A-Za-z0-9._-]/g, "_").slice(0, 80);
    const storageDir = path.join(process.cwd(), "storage", "tickets", message.id);
    await mkdir(storageDir, { recursive: true });
    const storageKey = path.join("tickets", message.id, safeName);
    const fullPath = path.join(process.cwd(), "storage", storageKey);
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(fullPath, buffer);

    const attachment = await prisma.ticketAttachment.create({
      data: {
        messageId: message.id,
        fileName: safeName,
        mimeType: file.type,
        sizeBytes: file.size,
        storageKey,
      },
    });

    return created(attachment);
  },
);
