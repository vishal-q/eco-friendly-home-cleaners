import { withErrorHandling } from "@/lib/http/handler";
import { notFound } from "@/lib/http/errors";
import { requireCmsReader } from "@/lib/cms/auth";
import { prisma } from "@/db/prisma";

/** Resume files are private. Only CMS staff can download them. */
export const GET = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (_request, context) => {
    await requireCmsReader();
    const { id } = await context.params;
    const application = await prisma.jobApplication.findUnique({
      where: { id },
      include: { resume: true },
    });
    if (!application?.resume) throw notFound("Resume not found.");
    const resume = application.resume;
    return new Response(new Uint8Array(resume.data), {
      status: 200,
      headers: {
        "content-type": resume.mimeType,
        "content-length": String(resume.sizeBytes),
        "content-disposition": `attachment; filename="${resume.fileName.replace(/[^A-Za-z0-9._-]/g, "_")}"`,
        "x-content-type-options": "nosniff",
        "cache-control": "private, no-store",
      },
    });
  },
);
