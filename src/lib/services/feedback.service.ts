import { prisma } from "@/db/prisma";
import { badRequest, conflict, notFound } from "@/lib/http/errors";
import type { CreateFeedbackInput, UpdateFeedbackStatusInput } from "@/lib/validation/feedback.schema";

export async function createFeedback(userId: string, input: CreateFeedbackInput) {
  const product = await prisma.product.findUnique({ where: { id: input.productId } });
  if (!product || product.deletedAt) throw notFound("Product not found.");

  try {
    return await prisma.feedback.create({
      data: {
        userId,
        productId: input.productId,
        orderId: input.orderId || null,
        rating: input.rating,
        title: input.title || null,
        body: input.body || null,
        status: "PENDING",
      },
    });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      throw conflict("You already reviewed this product for that order.");
    }
    throw error;
  }
}

export async function listFeedbackForProduct(productId: string, approvedOnly = true) {
  return prisma.feedback.findMany({
    where: { productId, ...(approvedOnly ? { status: "APPROVED" } : {}) },
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { user: { select: { name: true } } },
  });
}

export async function listAllFeedback() {
  return prisma.feedback.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      user: { select: { id: true, name: true, email: true } },
      product: { select: { id: true, name: true, slug: true } },
    },
  });
}

export async function listFeedbackForUser(userId: string) {
  return prisma.feedback.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { product: { select: { id: true, name: true, slug: true } } },
  });
}

export async function updateFeedbackStatus(id: string, input: UpdateFeedbackStatusInput) {
  const record = await prisma.feedback.findUnique({ where: { id } });
  if (!record) throw notFound("Feedback not found.");
  return prisma.feedback.update({
    where: { id },
    data: { status: input.status },
  });
}

export async function feedbackSummary() {
  const total = await prisma.feedback.count();
  const approved = await prisma.feedback.count({ where: { status: "APPROVED" } });
  const avg = await prisma.feedback.aggregate({ _avg: { rating: true } });
  return { total, approved, averageRating: avg._avg.rating ?? 0 };
}
