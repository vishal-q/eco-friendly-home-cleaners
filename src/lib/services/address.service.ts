import { prisma } from "@/db/prisma";
import { notFound } from "@/lib/http/errors";
import type { AddressInput } from "@/lib/validation/address.schema";

export function listAddresses(userId: string) {
  return prisma.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
}

/**
 * Every mutation filters on both id and userId, so a customer cannot change
 * another customer's address even with a valid id.
 */
export async function updateAddress(
  userId: string,
  id: string,
  input: AddressInput & { isDefault?: boolean },
) {
  const result = await prisma.address.updateMany({
    where: { id, userId },
    data: {
      label: input.label || null,
      recipient: input.recipient,
      phone: input.phone,
      line1: input.line1,
      line2: input.line2 || null,
      city: input.city,
      region: input.region || null,
      postalCode: input.postalCode,
      country: input.country,
    },
  });
  if (result.count === 0) throw notFound("Address not found.");

  if (input.isDefault) {
    await prisma.$transaction([
      prisma.address.updateMany({ where: { userId }, data: { isDefault: false } }),
      prisma.address.updateMany({ where: { id, userId }, data: { isDefault: true } }),
    ]);
  }

  return prisma.address.findFirstOrThrow({ where: { id, userId } });
}

export async function createAddress(
  userId: string,
  input: AddressInput & { isDefault?: boolean },
) {
  const count = await prisma.address.count({ where: { userId } });
  const isDefault = input.isDefault ?? count === 0;

  return prisma.$transaction(async (tx) => {
    if (isDefault) {
      await tx.address.updateMany({ where: { userId }, data: { isDefault: false } });
    }
    return tx.address.create({
      data: {
        userId,
        label: input.label || null,
        recipient: input.recipient,
        phone: input.phone,
        line1: input.line1,
        line2: input.line2 || null,
        city: input.city,
        region: input.region || null,
        postalCode: input.postalCode,
        country: input.country,
        isDefault: count === 0 ? true : isDefault,
      },
    });
  });
}

export async function deleteAddress(userId: string, id: string) {
  const result = await prisma.address.deleteMany({ where: { id, userId } });
  if (result.count === 0) throw notFound("Address not found.");

  const remaining = await prisma.address.findFirst({
    where: { userId },
    orderBy: { createdAt: "asc" },
  });
  const hasDefault = await prisma.address.count({ where: { userId, isDefault: true } });
  if (remaining && hasDefault === 0) {
    await prisma.address.update({ where: { id: remaining.id }, data: { isDefault: true } });
  }
  return { id, deleted: true };
}

export async function setDefaultAddress(userId: string, id: string) {
  const exists = await prisma.address.findFirst({ where: { id, userId } });
  if (!exists) throw notFound("Address not found.");

  await prisma.$transaction([
    prisma.address.updateMany({ where: { userId }, data: { isDefault: false } }),
    prisma.address.updateMany({ where: { id, userId }, data: { isDefault: true } }),
  ]);
  return { id, isDefault: true };
}
