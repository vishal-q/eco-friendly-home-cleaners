import { withErrorHandling } from "@/lib/http/handler";
import { notFound } from "@/lib/http/errors";
import { prisma } from "@/db/prisma";

const PUBLIC_IMAGE_KINDS = new Set(["IMAGE", "LOGO", "TEAM", "BLOG", "PRODUCT"]);

/** Public read of uploaded images. Resume and document files are never served here. */
export const GET = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (_request, context) => {
    const { id } = await context.params;
    const asset = await prisma.mediaAsset.findUnique({
      where: { id },
      select: {
        mimeType: true,
        sizeBytes: true,
        kind: true,
        data: true,
      },
    });
    if (
      !asset ||
      !PUBLIC_IMAGE_KINDS.has(asset.kind) ||
      !asset.mimeType.startsWith("image/")
    ) {
      throw notFound("Media file not found.");
    }
    return new Response(new Uint8Array(asset.data), {
      status: 200,
      headers: {
        "content-type": asset.mimeType,
        "content-length": String(asset.sizeBytes),
        "x-content-type-options": "nosniff",
        "cache-control": "public, max-age=3600, stale-while-revalidate=86400",
      },
    });
  },
);
