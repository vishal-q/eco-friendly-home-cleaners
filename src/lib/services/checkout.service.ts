import { prisma } from "@/db/prisma";
import { badRequest, conflict } from "@/lib/http/errors";
import { priceCart } from "@/lib/services/cart.service";
import type { CheckoutInput } from "@/lib/validation/cart.schema";

export function orderNumber() {
  const now = new Date();
  const date = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(
    now.getDate(),
  ).padStart(2, "0")}`;
  const random = Math.floor(Math.random() * 9000 + 1000);
  return `VC-${date}-${random}`;
}

/**
 * Creates a PENDING, UNPAID order from the cart.
 *
 * - Prices are recalculated from the database; the client sends no prices.
 * - The address must belong to the signed-in customer.
 * - Repeated calls with the same idempotency key return the same order.
 * - Nothing is marked as paid. Payment is a separate status and a later phase.
 * - The cart is cleared only after the order row exists.
 */
export async function createPendingOrder(userId: string, input: CheckoutInput) {
  const existing = await prisma.order.findUnique({
    where: { idempotencyKey: input.idempotencyKey },
  });
  if (existing) {
    if (existing.userId !== userId) throw conflict("That request key is already used.");
    return {
      order: existing,
      repeated: true,
    };
  }

  const cart = await priceCart(userId);
  const items = cart.items ?? [];

  if (items.length === 0) {
    throw badRequest("Your cart is empty.", { cart: "Add a product before checkout." });
  }
  if (cart.unavailable.length > 0) {
    throw badRequest("Some items are no longer available.", {
      cart: "Remove the unavailable items and try again.",
    });
  }

  const address = await prisma.address.findFirst({
    where: { id: input.addressId, userId },
  });
  if (!address) {
    throw badRequest("Choose a delivery address.", {
      addressId: "That address was not found.",
    });
  }

  const snapshot = {
    recipient: address.recipient,
    line1: address.line1,
    line2: address.line2,
    city: address.city,
    region: address.region,
    postalCode: address.postalCode,
    country: address.country,
  };

  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        orderNumber: orderNumber(),
        userId,
        addressSnapshot: JSON.stringify(snapshot),
        status: "PENDING",
        paymentStatus: "UNPAID",
        idempotencyKey: input.idempotencyKey,
        subtotalMinor: cart.subtotalMinor,
        shippingMinor: cart.shippingMinor,
        totalMinor: cart.totalMinor,
        currency: cart.currency,
        items: {
          create: items.map((line) => ({
            variantId: line.variantId,
            nameSnapshot: line.name,
            skuSnapshot: line.sku,
            unitPriceMinor: line.unitPriceMinor,
            quantity: line.quantity,
            lineTotalMinor: line.lineTotalMinor,
          })),
        },
      },
    });

    await tx.cartItem.deleteMany({ where: { cart: { userId } } });

    await tx.auditLog.create({
      data: {
        actorId: userId,
        action: "order.pending_created",
        entityType: "Order",
        entityId: created.id,
        afterJson: JSON.stringify({
          orderNumber: created.orderNumber,
          totalMinor: created.totalMinor,
          status: created.status,
        }),
      },
    });

    return created;
  });

  return { order, repeated: false };
}

export async function getOrderForUser(userId: string, id: string) {
  return prisma.order.findFirst({
    where: { id, userId },
    include: { items: true },
  });
}
