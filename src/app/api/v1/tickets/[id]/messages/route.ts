import { withErrorHandling } from "@/lib/http/handler";
import { created } from "@/lib/http/responses";
import { requireUser, hasRole } from "@/lib/auth/guards";
import { addMessageSchema } from "@/lib/validation/ticket.schema";
import { addMessage } from "@/lib/services/ticket.service";

export const POST = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (request, context) => {
    const session = await requireUser();
    const { id } = await context.params;
    const isStaff = hasRole(session, "SUPPORT_AGENT", "ADMIN");
    const input = addMessageSchema.parse(await request.json().catch(() => ({})));
    const message = await addMessage(session.id, id, input, isStaff);
    return created(message);
  },
);
