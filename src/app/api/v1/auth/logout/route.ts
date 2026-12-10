import { withErrorHandling } from "@/lib/http/handler";
import { noContent } from "@/lib/http/responses";
import { destroyCurrentSession } from "@/lib/auth/session";

export const POST = withErrorHandling(async () => {
  await destroyCurrentSession();
  return noContent();
});
