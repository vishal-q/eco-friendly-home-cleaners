import { prisma } from "@/db/prisma";
import { badRequest, forbidden, notFound } from "@/lib/http/errors";
import type {
  CreateTicketInput,
  AddMessageInput,
  UpdateTicketInput,
} from "@/lib/validation/ticket.schema";

function ticketNumber() {
  const now = new Date();
  const date = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(
    now.getDate(),
  ).padStart(2, "0")}`;
  const random = Math.floor(Math.random() * 9000 + 1000);
  return `TK-${date}-${random}`;
}

const SAFETY_PRIORITY = "URGENT";

function isSafety(input: CreateTicketInput) {
  return input.category === "safety";
}

export async function createTicket(userId: string, input: CreateTicketInput) {
  if (isSafety(input) && !input.batchCode?.trim()) {
    throw badRequest("Safety complaints need a batch code.", {
      batchCode: "Enter the batch code from the label.",
    });
  }

  const safety = isSafety(input);

  return prisma.$transaction(async (tx) => {
    const ticket = await tx.ticket.create({
      data: {
        ticketNumber: ticketNumber(),
        userId,
        subject: input.subject,
        category: input.category,
        priority: safety ? SAFETY_PRIORITY : "NORMAL",
        status: "OPEN",
        safetyFlag: safety,
        escalatedAt: safety ? new Date() : null,
      },
    });

    await tx.ticketMessage.create({
      data: {
        ticketId: ticket.id,
        authorId: userId,
        body: input.description,
        isInternal: false,
      },
    });

    if (input.orderId) {
      const order = await tx.order.findFirst({
        where: { id: input.orderId, userId },
      });
      if (order) {
        await tx.ticket.update({
          where: { id: ticket.id },
          data: { orderId: input.orderId },
        });
      }
    }

    await tx.auditLog.create({
      data: {
        actorId: userId,
        action: safety ? "ticket.safety_created" : "ticket.created",
        entityType: "Ticket",
        entityId: ticket.id,
        afterJson: JSON.stringify({
          category: input.category,
          safetyFlag: safety,
          batchCode: input.batchCode || null,
        }),
      },
    });

    return ticket;
  });
}

export async function listTicketsForUser(userId: string) {
  return prisma.ticket.findMany({
    where: { userId },
    orderBy: [{ safetyFlag: "desc" }, { updatedAt: "desc" }],
    take: 50,
    include: { _count: { select: { messages: true } } },
  });
}

export async function listTicketsForStaff(filters: {
  category?: string;
  status?: string;
  q?: string;
}) {
  const where: Record<string, unknown> = {};
  if (filters.category) where.category = filters.category;
  if (filters.status) where.status = filters.status;
  if (filters.q) {
    where.OR = [
      { subject: { contains: filters.q } },
      { ticketNumber: { contains: filters.q } },
      { batchCode: undefined },
    ];
  }
  return prisma.ticket.findMany({
    where,
    orderBy: [{ safetyFlag: "desc" }, { updatedAt: "desc" }],
    take: 100,
    include: {
      user: { select: { id: true, name: true, email: true } },
      _count: { select: { messages: true } },
    },
  });
}

export async function getTicket(userId: string, id: string, isStaff: boolean) {
  const ticket = await prisma.ticket.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, email: true } },
      messages: {
        orderBy: { createdAt: "asc" },
        include: {
          author: { select: { id: true, name: true } },
          attachments: true,
        },
      },
    },
  });
  if (!ticket) throw notFound("Ticket not found.");
  if (!isStaff && ticket.userId !== userId) throw notFound("Ticket not found.");
  // Customers never see internal notes.
  if (!isStaff) {
    ticket.messages = ticket.messages.filter((message) => !message.isInternal);
  }
  return ticket;
}

export async function addMessage(
  userId: string,
  ticketId: string,
  input: AddMessageInput,
  isStaff: boolean,
) {
  const ticket = await prisma.ticket.findUnique({ where: { id: ticketId } });
  if (!ticket) throw notFound("Ticket not found.");
  if (!isStaff && ticket.userId !== userId) throw notFound("Ticket not found.");

  const isInternal = Boolean(input.isInternal) && isStaff;

  const message = await prisma.$transaction(async (tx) => {
    const created = await tx.ticketMessage.create({
      data: {
        ticketId,
        authorId: userId,
        body: input.body,
        isInternal,
      },
    });

    await tx.ticket.update({
      where: { id: ticketId },
      data: {
        updatedAt: new Date(),
        status: isStaff ? "PENDING_CUSTOMER" : "OPEN",
      },
    });

    return created;
  });

  return message;
}

export async function updateTicket(
  actorId: string,
  id: string,
  input: UpdateTicketInput,
) {
  const ticket = await prisma.ticket.findUnique({ where: { id } });
  if (!ticket) throw notFound("Ticket not found.");

  const data: Record<string, unknown> = {};
  if (input.status) data.status = input.status;
  if (input.priority) data.priority = input.priority;
  if (input.assignedToId !== undefined) {
    data.assignedToId = input.assignedToId ? input.assignedToId : null;
  }
  if (input.replacementDecision !== undefined) {
    data.cancellationReason = null;
  }
  if (input.acknowledged) data.acknowledgedAt = new Date();
  if (input.escalated) data.escalatedAt = new Date();

  await prisma.$transaction(async (tx) => {
    await tx.ticket.update({ where: { id }, data });

    if (input.replacementDecision?.trim()) {
      await tx.ticketMessage.create({
        data: {
          ticketId: id,
          authorId: actorId,
          body: `Replacement decision: ${input.replacementDecision.trim()}`,
          isInternal: true,
        },
      });
    }

    await tx.auditLog.create({
      data: {
        actorId,
        action: "ticket.updated",
        entityType: "Ticket",
        entityId: id,
        afterJson: JSON.stringify(input),
      },
    });
  });

  return prisma.ticket.findUnique({ where: { id } });
}

export async function acknowledgeTicket(actorId: string, id: string) {
  return updateTicket(actorId, id, { acknowledged: true });
}

export async function escalateTicket(actorId: string, id: string) {
  return updateTicket(actorId, id, {
    escalated: true,
    priority: "URGENT",
  });
}
