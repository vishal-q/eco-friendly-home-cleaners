import { prisma } from "@/db/prisma";
import { badRequest, conflict, notFound } from "@/lib/http/errors";
import { priceCart } from "@/lib/services/cart.service";
import { orderNumber } from "@/lib/services/checkout.service";
import type {
  CreateSubscriptionInput,
  UpdateSubscriptionInput,
} from "@/lib/validation/subscription.schema";
import { nextDeliveryFrom } from "@/lib/subscriptions/schedule";

export const MAX_ITEMS = 20;

export type SubscriptionCycleView = {
  id: string;
  scheduledFor: string;
  status: string;
  orderId: string | null;
  note: string | null;
};

export type SubscriptionView = {
  id: string;
  status: string;
  intervalMonths: number;
  intervalDays: number;
  nextDeliveryDate: string | null;
  pausedUntil: string | null;
  cancelledAt: string | null;
  cancellationReason: string | null;
  createdAt: string;
  address: {
    id: string;
    recipient: string;
    line1: string;
    line2: string | null;
    city: string;
    region: string | null;
    postalCode: string;
    country: string;
  } | null;
  items: {
    id: string;
    variantId: string;
    productName: string;
    productSlug: string;
    variantLabel: string;
    sku: string;
    quantity: number;
    unitPriceMinor: number;
    currency: string;
    available: boolean;
  }[];
  estimatedTotalMinor: number;
  currency: string;
  cycles: SubscriptionCycleView[];
  /** True when automatic charging is not configured. It never is, so far. */
  autoBilling: false;
};

function intervalDaysFor(months: number) {
  return months * 30;
}

type SubscriptionRow = NonNullable<
  Awaited<ReturnType<typeof findSubscriptionRow>>
>;

function findSubscriptionRow(userId: string, id: string) {
  return prisma.subscription.findFirst({
    where: { id, userId },
    include: {
      address: true,
      items: {
        include: {
          variant: { include: { product: { include: { images: { take: 1 } } } } },
        },
      },
      cycles: { orderBy: { scheduledFor: "desc" }, take: 12 },
    },
  });
}

function toView(row: SubscriptionRow): SubscriptionView {
  const items = row.items.map((item) => {
    const product = item.variant.product;
    const available =
      item.variant.isActive && product.status === "ACTIVE" && !product.deletedAt;
    return {
      id: item.id,
      variantId: item.variantId,
      productName: product.name,
      productSlug: product.slug,
      variantLabel: item.variant.label,
      sku: item.variant.sku,
      quantity: item.quantity,
      unitPriceMinor: item.variant.priceMinor,
      currency: item.variant.currency,
      available,
    };
  });

  return {
    id: row.id,
    status: row.status,
    intervalMonths: row.intervalMonths,
    intervalDays: row.intervalDays,
    nextDeliveryDate: row.nextDeliveryDate?.toISOString() ?? null,
    pausedUntil: row.pausedUntil?.toISOString() ?? null,
    cancelledAt: row.cancelledAt?.toISOString() ?? null,
    cancellationReason: row.cancellationReason,
    createdAt: row.createdAt.toISOString(),
    address: row.address
      ? {
          id: row.address.id,
          recipient: row.address.recipient,
          line1: row.address.line1,
          line2: row.address.line2,
          city: row.address.city,
          region: row.address.region,
          postalCode: row.address.postalCode,
          country: row.address.country,
        }
      : null,
    items,
    estimatedTotalMinor: items.reduce(
      (sum, item) => sum + item.unitPriceMinor * item.quantity,
      0,
    ),
    currency: items[0]?.currency ?? "GBP",
    cycles: row.cycles.map((cycle) => ({
      id: cycle.id,
      scheduledFor: cycle.scheduledFor.toISOString(),
      status: cycle.status,
      orderId: cycle.orderId,
      note: cycle.note,
    })),
    autoBilling: false,
  };
}

async function requireOwned(userId: string, id: string) {
  const subscription = await findSubscriptionRow(userId, id);
  if (!subscription) throw notFound("Subscription not found.");
  return subscription;
}

async function requireOwnedAddress(userId: string, addressId: string) {
  const address = await prisma.address.findFirst({
    where: { id: addressId, userId },
  });
  if (!address) {
    throw badRequest("Choose a delivery address.", {
      addressId: "That address was not found.",
    });
  }
  return address;
}

export async function listSubscriptions(userId: string) {
  const rows = await prisma.subscription.findMany({
    where: { userId },
    orderBy: [{ status: "asc" }, { nextDeliveryDate: "asc" }],
    include: {
      address: true,
      items: {
        include: { variant: { include: { product: true } } },
      },
      cycles: { orderBy: { scheduledFor: "desc" }, take: 5 },
    },
  });
  return rows.map(toView);
}

export async function getSubscription(userId: string, id: string) {
  return toView(await requireOwned(userId, id));
}

/**
 * Creates a refill plan. Prices are not stored here: a plan always uses the
 * current price when its next order is made. Nothing is charged.
 */
export async function createSubscription(
  userId: string,
  input: CreateSubscriptionInput,
) {
  const address = await requireOwnedAddress(userId, input.addressId);
  void address;

  const merged = new Map<string, number>();
  for (const item of input.items) {
    merged.set(item.variantId, Math.min(MAX_ITEMS, (merged.get(item.variantId) ?? 0) + item.quantity));
  }

  const variants = await prisma.productVariant.findMany({
    where: { id: { in: [...merged.keys()] } },
    include: { product: true },
  });

  if (variants.length !== merged.size) {
    throw badRequest("Some product options were not found.", {
      items: "Remove the unknown product and try again.",
    });
  }

  for (const variant of variants) {
    if (
      !variant.isActive ||
      variant.product.status !== "ACTIVE" ||
      variant.product.deletedAt
    ) {
      throw badRequest("A product in the plan is not available.", {
        items: `${variant.product.name} is no longer available.`,
      });
    }
  }

  const now = new Date();
  const subscription = await prisma.$transaction(async (tx) => {
    const created = await tx.subscription.create({
      data: {
        userId,
        addressId: address.id,
        status: "ACTIVE",
        intervalMonths: input.intervalMonths,
        intervalDays: intervalDaysFor(input.intervalMonths),
        nextDeliveryDate: nextDeliveryFrom(now, input.intervalMonths),
        items: {
          create: [...merged.entries()].map(([variantId, quantity]) => ({
            variantId,
            quantity,
          })),
        },
        cycles: {
          create: {
            scheduledFor: nextDeliveryFrom(now, input.intervalMonths),
            status: "SCHEDULED",
            note: "First planned delivery",
          },
        },
      },
      include: {
        address: true,
        items: { include: { variant: { include: { product: true } } } },
        cycles: true,
      },
    });

    await tx.auditLog.create({
      data: {
        actorId: userId,
        action: "subscription.created",
        entityType: "Subscription",
        entityId: created.id,
        afterJson: JSON.stringify({
          intervalMonths: created.intervalMonths,
          nextDeliveryDate: created.nextDeliveryDate,
        }),
      },
    });

    return created;
  });

  return getSubscription(userId, subscription.id);
}

/** Changes the interval. The current next delivery date is kept. */
export async function updateSubscription(
  userId: string,
  id: string,
  input: UpdateSubscriptionInput,
) {
  const subscription = await requireOwned(userId, id);
  if (subscription.status === "CANCELLED") {
    throw conflict("A cancelled subscription cannot be changed.");
  }

  if (input.addressId) await requireOwnedAddress(userId, input.addressId);

  await prisma.$transaction(async (tx) => {
    await tx.subscription.update({
      where: { id },
      data: {
        ...(input.intervalMonths
          ? {
              intervalMonths: input.intervalMonths,
              intervalDays: intervalDaysFor(input.intervalMonths),
            }
          : {}),
        ...(input.addressId ? { addressId: input.addressId } : {}),
      },
    });

    await tx.auditLog.create({
      data: {
        actorId: userId,
        action: input.addressId
          ? "subscription.address_changed"
          : "subscription.interval_changed",
        entityType: "Subscription",
        entityId: id,
        beforeJson: JSON.stringify({
          intervalMonths: subscription.intervalMonths,
          addressId: subscription.addressId,
        }),
        afterJson: JSON.stringify({
          intervalMonths: input.intervalMonths ?? subscription.intervalMonths,
          addressId: input.addressId ?? subscription.addressId,
        }),
      },
    });
  });

  return getSubscription(userId, id);
}

export async function pauseSubscription(
  userId: string,
  id: string,
  pausedUntil?: Date,
) {
  const subscription = await requireOwned(userId, id);
  if (subscription.status === "CANCELLED") {
    throw conflict("A cancelled subscription cannot be paused.");
  }
  if (subscription.status === "PAUSED") {
    throw conflict("This subscription is already paused.");
  }
  if (pausedUntil && pausedUntil <= new Date()) {
    throw badRequest("Choose a future date to resume.", {
      pausedUntil: "The date must be in the future.",
    });
  }

  await prisma.$transaction(async (tx) => {
    await tx.subscription.update({
      where: { id },
      data: { status: "PAUSED", pausedUntil: pausedUntil ?? null },
    });
    await tx.auditLog.create({
      data: {
        actorId: userId,
        action: "subscription.paused",
        entityType: "Subscription",
        entityId: id,
        afterJson: JSON.stringify({ pausedUntil: pausedUntil ?? null }),
      },
    });
  });

  return getSubscription(userId, id);
}

export async function resumeSubscription(userId: string, id: string) {
  const subscription = await requireOwned(userId, id);
  if (subscription.status !== "PAUSED") {
    throw conflict("Only a paused subscription can be resumed.");
  }

  const now = new Date();
  const next =
    subscription.nextDeliveryDate && subscription.nextDeliveryDate > now
      ? subscription.nextDeliveryDate
      : nextDeliveryFrom(now, subscription.intervalMonths);

  await prisma.$transaction(async (tx) => {
    await tx.subscription.update({
      where: { id },
      data: { status: "ACTIVE", pausedUntil: null, nextDeliveryDate: next },
    });
    await tx.auditLog.create({
      data: {
        actorId: userId,
        action: "subscription.resumed",
        entityType: "Subscription",
        entityId: id,
        afterJson: JSON.stringify({ nextDeliveryDate: next }),
      },
    });
  });

  return getSubscription(userId, id);
}

/**
 * Moves the next delivery by one interval and records the skipped cycle. The
 * unique cycle key means the same date cannot be planned twice.
 */
export async function skipNextDelivery(userId: string, id: string) {
  const subscription = await requireOwned(userId, id);
  if (subscription.status !== "ACTIVE") {
    throw conflict("Only an active subscription can skip a delivery.");
  }

  const now = new Date();
  const current = subscription.nextDeliveryDate ?? now;
  const next = nextDeliveryFrom(current, subscription.intervalMonths);

  await prisma.$transaction(async (tx) => {
    await tx.subscriptionCycle.upsert({
      where: {
        subscriptionId_scheduledFor: { subscriptionId: id, scheduledFor: current },
      },
      create: {
        subscriptionId: id,
        scheduledFor: current,
        status: "SKIPPED",
        note: "Skipped by the customer",
      },
      update: { status: "SKIPPED", note: "Skipped by the customer" },
    });
    await tx.subscription.update({
      where: { id },
      data: { nextDeliveryDate: next },
    });
    await tx.auditLog.create({
      data: {
        actorId: userId,
        action: "subscription.delivery_skipped",
        entityType: "Subscription",
        entityId: id,
        beforeJson: JSON.stringify({ nextDeliveryDate: current }),
        afterJson: JSON.stringify({ nextDeliveryDate: next }),
      },
    });
  });

  return getSubscription(userId, id);
}

export async function cancelSubscription(
  userId: string,
  id: string,
  reason?: string,
) {
  const subscription = await requireOwned(userId, id);
  if (subscription.status === "CANCELLED") {
    throw conflict("This subscription is already cancelled.");
  }

  await prisma.$transaction(async (tx) => {
    await tx.subscription.update({
      where: { id },
      data: {
        status: "CANCELLED",
        cancelledAt: new Date(),
        cancellationReason: reason?.trim() ? reason.trim() : null,
        nextDeliveryDate: null,
        pausedUntil: null,
      },
    });
    await tx.auditLog.create({
      data: {
        actorId: userId,
        action: "subscription.cancelled",
        entityType: "Subscription",
        entityId: id,
        afterJson: JSON.stringify({ reason: reason?.trim() || null }),
      },
    });
  });

  return getSubscription(userId, id);
}

// ------------------------------------------------------------- scheduling

function buildAddressSnapshot(
  address: NonNullable<SubscriptionRow["address"]>,
) {
  return JSON.stringify({
    recipient: address.recipient,
    phone: address.phone,
    line1: address.line1,
    line2: address.line2,
    city: address.city,
    region: address.region,
    postalCode: address.postalCode,
    country: address.country,
  });
}

type DueRow = Awaited<ReturnType<typeof findDueSubscriptions>>[number];

function findDueSubscriptions(now: Date) {
  return prisma.subscription.findMany({
    where: { status: "ACTIVE", nextDeliveryDate: { lte: now } },
    orderBy: { nextDeliveryDate: "asc" },
    take: 50,
    include: {
      address: true,
      items: { include: { variant: { include: { product: true } } } },
    },
  });
}

async function createCycleOrder(
  subscription: DueRow,
  scheduledFor: Date,
  items: { variantId: string; name: string; sku: string; quantity: number; unitPriceMinor: number; currency: string }[],
) {
  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPriceMinor * item.quantity,
    0,
  );
  const currency = items[0]?.currency ?? "GBP";
  const next = nextDeliveryFrom(scheduledFor, subscription.intervalMonths);
  const key = `sub:${subscription.id}:${scheduledFor.toISOString()}`;

  return prisma.$transaction(async (tx) => {
    const order = await tx.order.create({
      data: {
        orderNumber: orderNumber(),
        userId: subscription.userId,
        addressSnapshot: buildAddressSnapshot(subscription.address!),
        status: "PENDING",
        paymentStatus: "UNPAID",
        idempotencyKey: key,
        subtotalMinor: subtotal,
        shippingMinor: 0,
        totalMinor: subtotal,
        currency,
        items: {
          create: items.map((item) => ({
            variantId: item.variantId,
            nameSnapshot: item.name,
            skuSnapshot: item.sku,
            unitPriceMinor: item.unitPriceMinor,
            quantity: item.quantity,
            lineTotalMinor: item.unitPriceMinor * item.quantity,
          })),
        },
      },
    });

    await tx.subscriptionCycle.create({
      data: {
        subscriptionId: subscription.id,
        scheduledFor,
        status: "ORDER_CREATED",
        orderId: order.id,
        note: "Unpaid order created by the schedule. No payment was taken.",
      },
    });

    await tx.subscription.update({
      where: { id: subscription.id },
      data: {
        nextDeliveryDate: next,
        lastProcessedAt: new Date(),
      },
    });

    await tx.auditLog.create({
      data: {
        actorId: subscription.userId,
        action: "subscription.order_created",
        entityType: "Subscription",
        entityId: subscription.id,
        afterJson: JSON.stringify({
          orderId: order.id,
          scheduledFor,
          nextDeliveryDate: next,
        }),
      },
    });

    return order;
  });
}

async function recordBlockedCycle(
  subscription: DueRow,
  scheduledFor: Date,
  note: string,
) {
  const next = nextDeliveryFrom(scheduledFor, subscription.intervalMonths);
  await prisma.$transaction(async (tx) => {
    await tx.subscriptionCycle.upsert({
      where: {
        subscriptionId_scheduledFor: {
          subscriptionId: subscription.id,
          scheduledFor,
        },
      },
      create: {
        subscriptionId: subscription.id,
        scheduledFor,
        status: "BLOCKED",
        note,
      },
      update: { status: "BLOCKED", note },
    });
    await tx.subscription.update({
      where: { id: subscription.id },
      data: { nextDeliveryDate: next, lastProcessedAt: new Date() },
    });
  });
}

/**
 * Creates an UNPAID order for every delivery that is due.
 *
 * It does NOT charge anyone. The approved recurring-payment route (Razorpay
 * Subscriptions with a customer mandate) is not configured, and a charge is
 * never assumed. Each order waits for the customer to pay it on the order page.
 * The cycle unique key and the order idempotency key prevent two orders for one
 * delivery date.
 */
export async function runSubscriptionScheduler(now = new Date()) {
  const due = await findDueSubscriptions(now);
  const summary = {
    checked: due.length,
    created: [] as { subscriptionId: string; orderId: string; orderNumber: string }[],
    blocked: [] as { subscriptionId: string; reason: string }[],
    skipped: [] as { subscriptionId: string; reason: string }[],
  };

  for (const subscription of due) {
    const scheduledFor = subscription.nextDeliveryDate;
    if (!scheduledFor) continue;

    const existing = await prisma.subscriptionCycle.findUnique({
      where: {
        subscriptionId_scheduledFor: {
          subscriptionId: subscription.id,
          scheduledFor,
        },
      },
    });
    if (existing) {
      summary.skipped.push({
        subscriptionId: subscription.id,
        reason: "Cycle already exists",
      });
      continue;
    }

    if (!subscription.address || subscription.address.userId !== subscription.userId) {
      await recordBlockedCycle(subscription, scheduledFor, "No delivery address");
      summary.blocked.push({
        subscriptionId: subscription.id,
        reason: "No delivery address",
      });
      continue;
    }

    const unavailable = subscription.items.filter(
      (item) =>
        !item.variant.isActive ||
        item.variant.product.status !== "ACTIVE" ||
        item.variant.product.deletedAt,
    );
    if (unavailable.length) {
      await recordBlockedCycle(
        subscription,
        scheduledFor,
        `Unavailable: ${unavailable
          .map((item) => item.variant.product.name)
          .join(", ")}`,
      );
      summary.blocked.push({
        subscriptionId: subscription.id,
        reason: "An item is unavailable",
      });
      continue;
    }

    try {
      const order = await createCycleOrder(
        subscription,
        scheduledFor,
        subscription.items.map((item) => ({
          variantId: item.variantId,
          name: item.variant.product.name,
          sku: item.variant.sku,
          quantity: item.quantity,
          unitPriceMinor: item.variant.priceMinor,
          currency: item.variant.currency,
        })),
      );
      summary.created.push({
        subscriptionId: subscription.id,
        orderId: order.id,
        orderNumber: order.orderNumber,
      });
    } catch {
      // A unique constraint means another run already made this cycle.
      summary.skipped.push({
        subscriptionId: subscription.id,
        reason: "Cycle already processed",
      });
    }
  }

  return summary;
}

// ----------------------------------------------------------------- reorder

export type ReorderResult = {
  orderId: string;
  orderNumber: string;
  cart: Awaited<ReturnType<typeof priceCart>>;
  added: { name: string; quantity: number }[];
  unavailable: { name: string; reason: string }[];
};

/**
 * Adds the still-available lines of an old order to the cart at CURRENT prices.
 * Old order prices are never reused. Unavailable lines are reported, not added.
 */
export async function reorderFromOrder(
  userId: string,
  orderId: string,
): Promise<ReorderResult> {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    include: { items: true },
  });
  if (!order) throw notFound("Order not found.");

  const variantIds = order.items
    .map((item) => item.variantId)
    .filter((value): value is string => Boolean(value));

  const variants = await prisma.productVariant.findMany({
    where: { id: { in: variantIds } },
    include: { product: true },
  });
  const byId = new Map(variants.map((variant) => [variant.id, variant]));

  const cart = await prisma.cart.upsert({
    where: { userId },
    create: { userId },
    update: {},
  });

  const added: { name: string; quantity: number }[] = [];
  const unavailable: { name: string; reason: string }[] = [];

  for (const item of order.items) {
    const variant = item.variantId ? byId.get(item.variantId) : undefined;
    if (!variant) {
      unavailable.push({
        name: item.nameSnapshot,
        reason: "This item is no longer sold",
      });
      continue;
    }
    if (
      !variant.isActive ||
      variant.product.status !== "ACTIVE" ||
      variant.product.deletedAt
    ) {
      unavailable.push({
        name: item.nameSnapshot,
        reason: "Out of stock or no longer available",
      });
      continue;
    }

    const existing = await prisma.cartItem.findUnique({
      where: { cartId_variantId: { cartId: cart.id, variantId: variant.id } },
    });
    const quantity = Math.min(MAX_ITEMS, (existing?.quantity ?? 0) + item.quantity);

    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity },
      });
    } else {
      await prisma.cartItem.create({
        data: { cartId: cart.id, variantId: variant.id, quantity },
      });
    }

    added.push({
      name: `${variant.product.name} — ${variant.label}`,
      quantity: item.quantity,
    });
  }

  await prisma.auditLog.create({
    data: {
      actorId: userId,
      action: "order.reordered",
      entityType: "Order",
      entityId: order.id,
      afterJson: JSON.stringify({
        added: added.length,
        unavailable: unavailable.length,
      }),
    },
  });

  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    cart: await priceCart(userId),
    added,
    unavailable,
  };
}
