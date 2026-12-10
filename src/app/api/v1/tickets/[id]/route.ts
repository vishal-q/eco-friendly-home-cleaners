import { withErrorHandling } from "@/lib/http/handler";
import { ok } from "@/lib/http/responses";
import { requireUser, hasRole } from "@/lib/auth/guards";
import { updateTicketSchema } from "@/lib/validation/ticket.schema";
import { getTicket, updateTicket } from "@/lib/services/ticket.service";

export const GET = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (_request, context) => {
    const session = await requireUser();
    const { id } = await context.params;
    const isStaff = hasRole(session, "SUPPORT_AGENT", "ADMIN");
    return ok(await getTicket(session.id, id, isStaff));
  },
);

export const PATCH = withErrorHandling<{ params: Promise<{ id: string }> }>(
  async (request, context) => {
    const session = await requireUser();
    const { id } = await context.params;
    const isStaff = hasRole(session, "SUPPORT_AGENT", "ADMIN");
    if (!isStaff) {
      throw (await import("@/lib/http/errors")).forbidden();
    }
    const input = updateTicketSchema.parse(await request.json().catch(() => ({})));
    return ok(await updateTicket(session.id, id, input));
  },
);
