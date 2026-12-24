import { withErrorHandling } from "@/lib/http/handler";
import { created, ok } from "@/lib/http/responses";
import { notFound } from "@/lib/http/errors";
import {
  requireCmsEditor,
  requireCmsReader,
  requireCmsUploader,
} from "@/lib/cms/auth";
import {
  CMS_RESOURCES,
  createResource,
  listResource,
  uploadMedia,
  type CmsResource,
} from "@/lib/cms/admin";

function parseResource(value: string): CmsResource {
  if (!CMS_RESOURCES.includes(value as CmsResource)) {
    throw notFound("CMS module not found.");
  }
  return value as CmsResource;
}

export const GET = withErrorHandling<{
  params: Promise<{ resource: string }>;
}>(async (_request, context) => {
  await requireCmsReader();
  const { resource: raw } = await context.params;
  const resource = parseResource(raw);
  const rows = await listResource(resource);
  return ok(rows);
});

export const POST = withErrorHandling<{
  params: Promise<{ resource: string }>;
}>(async (request, context) => {
  const { resource: raw } = await context.params;
  const resource = parseResource(raw);
  if (resource === "media") {
    const user = await requireCmsUploader();
    const asset = await uploadMedia(request, user);
    return created(asset);
  }
  const user = await requireCmsEditor();
  const body = await request.json().catch(() => ({}));
  const row = await createResource(resource, body, user);
  return created(row);
});
