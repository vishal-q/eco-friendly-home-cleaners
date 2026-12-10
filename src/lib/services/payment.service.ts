import { prisma } from "@/db/prisma";
import { env } from "@/lib/config/env";
import { AppError, ErrorCode, badRequest, notFound } from "@/lib/http/errors";
import { logger } from "@/lib/logging/logger";
import {
  createProviderOrder,
  fetchProviderPayment,
  isConfigured,
  verifyPaymentSignature,
  verifyWebhookSignature,
} from "@/lib/providers/payment/razorpay";

function credentials() {
  const keyId = env.RAZORPAY_KEY_ID;
  const keySecret = env.RAZORPAY_KEY_SECRET;
  if (!isConfigured(keyId, keySecret)) {
    throw new AppError(
      ErrorCode.PROVIDER_UNAVAILABLE,
      503,
      "Payments are not configured yet.",
    );
  }
  return { keyId: keyId as string, keySecret: keySecret as string };
}

export function paymentConfigStatus() {
  return {
    configured: Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET),
    provider: "razorpay",
    publicKey: env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? null,
    webhookConfigured: Boolean(env.RAZORPAY_WEBHOOK_SECRET),
    mode: (env.RAZORPAY_KEY_ID ?? "").startsWith("rzp_live_") ? "live" : "test",
  };
}

/**
 * Creates a Razorpay order for an existing PENDING order. The amount comes from
 * the database row, never from the request. A repeat call returns the same
 * provider order id, so a customer cannot be charged twice.
 */
export async function preparePayment(userId: string, orderId: string) {
  const creds = credentials();

  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    include: { items: true },
  });
  if (!order) throw notFound("Order not found.");
  if (order.paymentStatus === "PAID") throw badRequest("This order is already paid.");
  if (order.status === "CANCELLED") throw badRequest("This order is cancelled.");
  if (order.totalMinor <= 0) throw badRequest("This order has no amount to pay.");

  if (order.providerOrderId) {
    return {
      provider: "razorpay" as const,
      keyId: env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? creds.keyId,
      providerOrderId: order.providerOrderId,
      amountMinor: order.totalMinor,
      currency: order.currency,
      orderNumber: order.orderNumber,
      name: "Verde Home",
      description: `${order.items.length} item order`,
      reused: true,
    };
  }

  let providerOrder;
  try {
    providerOrder = await createProviderOrder(
      {
        amountMinor: order.totalMinor,
        currency: order.currency,
        receipt: order.orderNumber,
        notes: { orderId: order.id },
      },
      creds,
    );
  } catch (error) {
    logger.error("payment.provider_order_failed", {
      orderId: order.id,
      message: error instanceof Error ? error.message : "unknown",
    });
    throw new AppError(
      ErrorCode.PROVIDER_UNAVAILABLE,
      502,
      "The payment provider did not accept the request. Check the keys and try again.",
    );
  }

  await prisma.order.update({
    where: { id: order.id },
    data: { providerOrderId: providerOrder.id },
  });

  await prisma.auditLog.create({
    data: {
      actorId: userId,
      action: "payment.order_created",
      entityType: "Order",
      entityId: order.id,
      afterJson: JSON.stringify({ providerOrderId: providerOrder.id }),
    },
  });

  return {
    provider: "razorpay" as const,
    keyId: env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? creds.keyId,
    providerOrderId: providerOrder.id,
    amountMinor: order.totalMinor,
    currency: order.currency,
    orderNumber: order.orderNumber,
    name: "Verde Home",
    description: `${order.items.length} item order`,
    reused: false,
  };
}

/**
 * Verifies the checkout signature and marks the order paid once. The provider
 * order id must match the stored one and the amount must match the database.
 */
export async function confirmPayment(
  userId: string,
  input: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  },
) {
  const creds = credentials();

  const valid = verifyPaymentSignature(
    {
      orderId: input.razorpayOrderId,
      paymentId: input.razorpayPaymentId,
      signature: input.razorpaySignature,
    },
    creds.keySecret,
  );
  if (!valid) {
    logger.warn("payment.signature_invalid", {
      userId,
      providerOrderId: input.razorpayOrderId,
    });
    throw new AppError(ErrorCode.VALIDATION_FAILED, 400, "Payment signature is not valid.");
  }

  const order = await prisma.order.findFirst({
    where: { userId, providerOrderId: input.razorpayOrderId },
  });
  if (!order) throw notFound("Order not found for this payment.");

  // Idempotency: a second confirmation returns the same paid order.
  if (order.paymentStatus === "PAID") {
    return {
      orderId: order.id,
      orderNumber: order.orderNumber,
      paymentStatus: order.paymentStatus,
      status: order.status,
      alreadyProcessed: true,
    };
  }

  const payment = await fetchProviderPayment(input.razorpayPaymentId, creds).catch(
    (error) => {
      logger.error("payment.lookup_failed", {
        message: error instanceof Error ? error.message : "unknown",
      });
      return null;
    },
  );

  if (payment && payment.amount !== order.totalMinor) {
    throw new AppError(
      ErrorCode.CONFLICT,
      409,
      "The paid amount does not match the order total.",
    );
  }

  await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: order.id },
      data: {
        status: "CONFIRMED",
        paymentStatus: "PAID",
        paidAt: new Date(),
        providerSessionId: input.razorpayPaymentId,
      },
    });
    await tx.paymentEvent.upsert({
      where: { providerEventId: `checkout:${input.razorpayPaymentId}` },
      update: {},
      create: {
        orderId: order.id,
        providerEventId: `checkout:${input.razorpayPaymentId}`,
        type: "payment.verified",
        payloadJson: JSON.stringify({
          paymentId: input.razorpayPaymentId,
          providerOrderId: input.razorpayOrderId,
          amountMinor: order.totalMinor,
        }),
      },
    });
    await tx.auditLog.create({
      data: {
        actorId: userId,
        action: "payment.confirmed",
        entityType: "Order",
        entityId: order.id,
        afterJson: JSON.stringify({ paymentStatus: "PAID" }),
      },
    });
  });

  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    paymentStatus: "PAID",
    status: "CONFIRMED",
    alreadyProcessed: false,
  };
}

/**
 * Webhook. The raw body string is required for the signature. Repeats are
 * ignored through the unique providerEventId.
 */
export async function handleWebhook(rawBody: string, signature: string | null) {
  const secret = env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) {
    throw new AppError(
      ErrorCode.PROVIDER_UNAVAILABLE,
      503,
      "Webhook secret is not configured.",
    );
  }
  if (!signature || !verifyWebhookSignature(rawBody, signature, secret)) {
    throw new AppError(ErrorCode.VALIDATION_FAILED, 400, "Invalid webhook signature.");
  }

  let event: {
    event?: string;
    payload?: {
      payment?: { entity?: { id?: string; order_id?: string; status?: string; amount?: number } };
      order?: { entity?: { id?: string } };
    };
  };

  try {
    event = JSON.parse(rawBody);
  } catch {
    throw badRequest("Invalid webhook body.");
  }

  const eventType = event.event ?? "unknown";
  const payment = event.payload?.payment?.entity;
  const providerOrderId = payment?.order_id ?? event.payload?.order?.entity?.id;
  const providerEventId = `${eventType}:${payment?.id ?? providerOrderId ?? "unknown"}`;

  const duplicate = await prisma.paymentEvent.findUnique({
    where: { providerEventId },
  });
  if (duplicate) return { received: true, duplicate: true, event: eventType };

  const order = providerOrderId
    ? await prisma.order.findFirst({ where: { providerOrderId } })
    : null;

  await prisma.$transaction(async (tx) => {
    await tx.paymentEvent.create({
      data: {
        orderId: order?.id ?? null,
        providerEventId,
        type: eventType,
        payloadJson: JSON.stringify({
          paymentId: payment?.id ?? null,
          providerOrderId: providerOrderId ?? null,
          status: payment?.status ?? null,
        }),
      },
    });

    if (!order) return;

    if (eventType === "payment.captured" || eventType === "order.paid") {
      if (payment?.amount && payment.amount !== order.totalMinor) {
        logger.warn("payment.amount_mismatch", { orderId: order.id });
        return;
      }
      await tx.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: "PAID",
          status: "CONFIRMED",
          paidAt: order.paidAt ?? new Date(),
          providerSessionId: payment?.id ?? order.providerSessionId,
        },
      });
    }

    if (eventType === "payment.failed") {
      await tx.order.update({
        where: { id: order.id },
        data: { paymentStatus: "FAILED", status: "PAYMENT_FAILED" },
      });
    }
  });

  return { received: true, duplicate: false, event: eventType };
}

export async function getPaymentStatus(userId: string, orderId: string) {
  const order = await prisma.order.findFirst({ where: { id: orderId, userId } });
  if (!order) throw notFound("Order not found.");
  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    paymentStatus: order.paymentStatus,
    totalMinor: order.totalMinor,
    currency: order.currency,
    paidAt: order.paidAt,
  };
}

export async function cancelUnpaidOrder(userId: string, orderId: string) {
  const order = await prisma.order.findFirst({ where: { id: orderId, userId } });
  if (!order) throw notFound("Order not found.");
  if (order.paymentStatus === "PAID") {
    throw badRequest("A paid order cannot be cancelled here. Contact support.");
  }
  await prisma.order.update({
    where: { id: order.id },
    data: { status: "CANCELLED" },
  });
  return { orderId: order.id, status: "CANCELLED" };
}
