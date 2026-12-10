import { withErrorHandling } from "@/lib/http/handler";
import { created, ok } from "@/lib/http/responses";
import { requireUser, hasRole } from "@/lib/auth/guards";
import { createTicketSchema } from "@/lib/validation/ticket.schema";
import { createTicket, listTicketsForUser, listTicketsForStaff } from "@/lib/services/ticket.service";

export const GET = withErrorHandling(async (request) => {
  const session = await requireUser();
  const isSupport = hasRole(session, "SUPPORT_AGENT", "ADMIN");

  const url = new URL(request.url);
  const category = url.searchParams.get("category") ?? undefined;
  const status = url.searchParams.get("status") ?? undefined;
  const q = url.searchParams.get("q") ?? undefined;

  if (isSupport) {
    return ok(await listTicketsForStaff({ category, status, q }));
  }
  return ok(await listTicketsForUser(session.id));
});

export const POST = withErrorHandling(async (request) => {
  const user = await requireUser();
  const input = createTicketSchema.parse(await request.json().catch(() => ({})));
  return created(await createTicket(user.id, input));
});
