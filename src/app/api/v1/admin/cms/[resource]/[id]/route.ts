import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { notFound } from "@/lib/http/errors";
import {
  requireCmsEditor,
  requireCmsPublisher,
  requireCmsReader,
} from "@/lib/cms/auth";
import {
  CMS_RESOURCES,
  deleteResource,
  getResourceItem,
  updateResource,
  type CmsResource,
} from "@/lib/cms/admin";

function parseResource(value: string): CmsResource {
  if (!CMS_RESOURCES.includes(value as CmsResource)) {
    throw notFound("CMS module not found.");
  }
  return value as CmsResource;
}

export const GET = withErrorHandling<{
  params: Promise<{ resource: string; id: string }>;
}>(async (_request, context) => {
  await requireCmsReader();
  const { resource: raw, id } = await context.params;
  const item = await getResourceItem(parseResource(raw), id);
  return ok(item);
});

export const PATCH = withErrorHandling<{
  params: Promise<{ resource: string; id: string }>;
}>(async (request, context) => {
  const user = await requireCmsEditor();
  const { resource: raw, id } = await context.params;
  const body = await request.json().catch(() => ({}));
  const row = await updateResource(parseResource(raw), id, body, user);
  return ok(row);
});

export const DELETE = withErrorHandling<{
  params: Promise<{ resource: string; id: string }>;
}>(async (_request, context) => {
  const user = await requireCmsPublisher();
  const { resource: raw, id } = await context.params;
  const result = await deleteResource(parseResource(raw), id, user);
  return ok(result);
});
