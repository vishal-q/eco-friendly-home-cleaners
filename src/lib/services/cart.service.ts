import { prisma } from "@/db/prisma";
import { badRequest, notFound } from "@/lib/http/errors";

export type CartLine = {
  itemId: string;
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  variantLabel: string;
  sku: string;
  image: string | null;
  unitPriceMinor: number;
  quantity: number;
  lineTotalMinor: number;
  currency: string;
};

export type CartView = {
  items: CartLine[];
  itemCount: number;
  subtotalMinor: number;
  shippingMinor: number;
  discountMinor: number;
  totalMinor: number;
  currency: string;
  shippingConfigured: boolean;
};

/** One active cart per customer. Created on first write. */
async function getOrCreateCart(userId: string) {
  const existing = await prisma.cart.findUnique({ where: { userId } });
  if (existing) return existing;
  return prisma.cart.create({ data: { userId } });
}

/**
 * Prices always come from the database. A price sent by the browser is ignored.
 * Lines whose product or variant is no longer available stay visible but are
 * excluded from the total and flagged.
 */
export async function priceCart(userId: string) {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        orderBy: { createdAt: "asc" },
        include: {
          variant: {
            include: {
              product: { include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } } },
            },
          },
        },
      },
    },
  });

  if (!cart) {
    return {
      items: [],
      itemCount: 0,
      subtotalMinor: 0,
      shippingMinor: 0,
      discountMinor: 0,
      totalMinor: 0,
      currency: "GBP",
      shippingConfigured: false,
      unavailable: [],
    };
  }

  const lines: CartLine[] = [];
  const unavailable: { itemId: string; name: string; reason: string }[] = [];

  for (const item of cart.items) {
    const { variant } = item;
    const product = variant.product;
    const available =
      variant.isActive && product.status === "ACTIVE" && !product.deletedAt;

    if (!available) {
      unavailable.push({
        itemId: item.id,
        name: product.name,
        reason: "No longer available",
      });
      continue;
    }

    const quantity = Math.max(1, Math.min(item.quantity, 20));
    lines.push({
      itemId: item.id,
      variantId: variant.id,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      variantLabel: variant.label,
      sku: variant.sku,
      image: product.images[0]?.url ?? null,
      unitPriceMinor: variant.priceMinor,
      quantity,
      lineTotalMinor: variant.priceMinor * quantity,
      currency: variant.currency,
    });
  }

  const subtotalMinor = lines.reduce((sum, line) => sum + line.lineTotalMinor, 0);
  const discountMinor = 0; // no discount rules are configured yet
  const shippingMinor = 0; // shipping is not configured yet
  const currency = lines[0]?.currency ?? "GBP";

  return {
    items: lines,
    itemCount: lines.reduce((sum, line) => sum + line.quantity, 0),
    subtotalMinor,
    shippingMinor,
    discountMinor,
    totalMinor: subtotalMinor - discountMinor + shippingMinor,
    currency,
    shippingConfigured: false,
    unavailable,
    cartId: cart.id,
  };
}

export async function addItem(userId: string, variantId: string, quantity: number) {
  const variant = await prisma.productVariant.findUnique({
    where: { id: variantId },
    include: { product: true },
  });
  if (!variant) throw notFound("That product option does not exist.");
  if (!variant.isActive || variant.product.status !== "ACTIVE" || variant.product.deletedAt) {
    throw badRequest("That product is not available.", {
      variantId: "This option is no longer available.",
    });
  }

  const cart = await getOrCreateCart(userId);
  const existing = await prisma.cartItem.findUnique({
    where: { cartId_variantId: { cartId: cart.id, variantId } },
  });

  const total = (existing?.quantity ?? 0) + quantity;
  if (total > 20) {
    throw badRequest("You can order up to 20 of one option.", {
      quantity: "Maximum 20 per option.",
    });
  }

  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: total },
    });
  } else {
    await prisma.cartItem.create({
      data: { cartId: cart.id, variantId, quantity },
    });
  }

  return priceCart(userId);
}

export async function updateQuantity(
  userId: string,
  variantId: string,
  quantity: number,
) {
  if (quantity < 1) return removeItem(userId, variantId);
  if (quantity > 20) {
    throw badRequest("You can order up to 20 of one option.", {
      quantity: "Maximum 20 per option.",
    });
  }

  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) throw notFound("Your cart is empty.");

  const item = await prisma.cartItem.findUnique({
    where: { cartId_variantId: { cartId: cart.id, variantId } },
  });
  if (!item) throw notFound("That item is not in your cart.");

  await prisma.cartItem.update({ where: { id: item.id }, data: { quantity } });
  return priceCart(userId);
}

export async function removeItem(userId: string, variantId: string) {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) throw notFound("Your cart is empty.");

  await prisma.cartItem.deleteMany({ where: { cartId: cart.id, variantId } });
  return priceCart(userId);
}

export async function clearCart(userId: string) {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (cart) await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  return priceCart(userId);
}
