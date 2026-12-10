import { readFile } from "node:fs/promises";
import path from "node:path";
import { withErrorHandling } from "@/lib/http/handler";
import { requireUser, hasRole } from "@/lib/auth/guards";
import { notFound } from "@/lib/http/errors";
import { prisma } from "@/db/prisma";

export const GET = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (_request, context) => {
    const session = await requireUser();
    const { id } = await context.params;
    const isStaff = hasRole(session, "SUPPORT_AGENT", "ADMIN");

    const attachment = await prisma.ticketAttachment.findUnique({
      where: { id },
      include: { message: { include: { ticket: true } } },
    });
    if (!attachment) throw notFound("Attachment not found.");

    const ticket = attachment.message.ticket;
    if (!isStaff && ticket.userId !== session.id) throw notFound("Attachment not found.");

    const fullPath = path.join(process.cwd(), "storage", attachment.storageKey);
    const data = await readFile(fullPath);

    return new Response(data, {
      status: 200,
      headers: {
        "content-type": attachment.mimeType,
        "content-length": String(attachment.sizeBytes),
        "content-disposition": `inline; filename="${attachment.fileName}"`,
      },
    });
  },
);
