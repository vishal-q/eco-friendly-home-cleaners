import { randomBytes } from "node:crypto";
import QRCode from "qrcode";
import { prisma } from "@/db/prisma";
import { badRequest, conflict, forbidden, notFound } from "@/lib/http/errors";
import { env } from "@/lib/config/env";
import type {
  CreateBatchInput,
  UpdateBatchInput,
  UpsertInstructionInput,
} from "@/lib/validation/batch.schema";

export const APPROVED_LOCALES = ["en-GB", "hi-IN"] as const;

function publicUrl(publicCode: string) {
  const base = env.APP_URL.replace(/\/$/, "");
  return `${base}/p/${publicCode}`;
}

function randomCode(prefix: string, length = 10) {
  return `${prefix}-${randomBytes(length).toString("base64url").slice(0, length).toUpperCase()}`;
}

type BatchRow = NonNullable<Awaited<ReturnType<typeof findBatch>>>;

function findBatch(id: string) {
  return prisma.batch.findUnique({
    where: { id },
    include: {
      variant: { include: { product: true } },
      instructions: { orderBy: [{ locale: "asc" }, { version: "desc" }] },
    },
  });
}

function toStaffView(batch: BatchRow) {
  return {
    id: batch.id,
    code: batch.code,
    publicCode: batch.publicCode,
    isActive: batch.isActive,
    producedOn: batch.producedOn?.toISOString() ?? null,
    bestBefore: batch.bestBefore?.toISOString() ?? null,
    createdAt: batch.createdAt.toISOString(),
    variant: {
      id: batch.variant.id,
      sku: batch.variant.sku,
      label: batch.variant.label,
      productId: batch.variant.product.id,
      productName: batch.variant.product.name,
      productSlug: batch.variant.product.slug,
    },
    instructions: batch.instructions.map((instruction) => ({
      id: instruction.id,
      locale: instruction.locale,
      version: instruction.version,
      steps: JSON.parse(instruction.stepsJson) as { title: string; body: string }[],
      safetyNotice: instruction.safetyNotice,
      approved: Boolean(instruction.approvedAt),
      approvedAt: instruction.approvedAt?.toISOString() ?? null,
    })),
    qrUrl: publicUrl(batch.publicCode),
  };
}

export async function listBatchesForStaff() {
  const batches = await prisma.batch.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      variant: { include: { product: true } },
      instructions: { orderBy: [{ locale: "asc" }, { version: "desc" }] },
    },
  });
  return batches.map(toStaffView);
}

export async function getBatchForStaff(id: string) {
  const batch = await findBatch(id);
  if (!batch) throw notFound("Batch not found.");
  return toStaffView(batch);
}

export async function createBatch(input: CreateBatchInput, actorId: string) {
  const variant = await prisma.productVariant.findUnique({
    where: { id: input.variantId },
    include: { product: true },
  });
  if (!variant) throw notFound("Product option not found.");
  if (variant.product.status !== "ACTIVE" || variant.product.deletedAt) {
    throw badRequest("Choose an active product.", {
      variantId: "That product is not available.",
    });
  }

  const code = input.code?.trim() || randomCode("BATCH");
  const publicCode = input.publicCode?.trim() || randomCode("P", 12).replace(/-/g, "").toLowerCase();

  const existingCode = await prisma.batch.findUnique({ where: { code } });
  if (existingCode) throw conflict("That batch code is already in use.");
  const existingPublic = await prisma.batch.findUnique({ where: { publicCode } });
  if (existingPublic) throw conflict("That public code is already in use.");

  const batch = await prisma.$transaction(async (tx) => {
    const created = await tx.batch.create({
      data: {
        variantId: input.variantId,
        code,
        publicCode,
        isActive: input.isActive ?? true,
        producedOn: input.producedOn ?? null,
        bestBefore: input.bestBefore ?? null,
      },
      include: {
        variant: { include: { product: true } },
        instructions: true,
      },
    });

    await tx.auditLog.create({
      data: {
        actorId,
        action: "batch.created",
        entityType: "Batch",
        entityId: created.id,
        afterJson: JSON.stringify({ code, publicCode, variantId: input.variantId }),
      },
    });

    return created;
  });

  const full = await findBatch(batch.id);
  return toStaffView(full!);
}

export async function updateBatch(id: string, input: UpdateBatchInput, actorId: string) {
  const batch = await findBatch(id);
  if (!batch) throw notFound("Batch not found.");

  if (input.code && input.code !== batch.code) {
    const duplicate = await prisma.batch.findUnique({ where: { code: input.code } });
    if (duplicate) throw conflict("That batch code is already in use.");
  }
  if (input.publicCode && input.publicCode !== batch.publicCode) {
    const duplicate = await prisma.batch.findUnique({ where: { publicCode: input.publicCode } });
    if (duplicate) throw conflict("That public code is already in use.");
  }

  if (input.variantId && input.variantId !== batch.variantId) {
    const variant = await prisma.productVariant.findUnique({
      where: { id: input.variantId },
      include: { product: true },
    });
    if (!variant) throw notFound("Product option not found.");
  }

  await prisma.$transaction(async (tx) => {
    await tx.batch.update({
      where: { id },
      data: {
        ...(input.variantId ? { variantId: input.variantId } : {}),
        ...(input.code ? { code: input.code } : {}),
        ...(input.publicCode ? { publicCode: input.publicCode } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        ...(input.producedOn !== undefined ? { producedOn: input.producedOn } : {}),
        ...(input.bestBefore !== undefined ? { bestBefore: input.bestBefore } : {}),
      },
    });

    await tx.auditLog.create({
      data: {
        actorId,
        action: "batch.updated",
        entityType: "Batch",
        entityId: id,
        beforeJson: JSON.stringify({ code: batch.code, publicCode: batch.publicCode, isActive: batch.isActive }),
        afterJson: JSON.stringify({
          code: input.code ?? batch.code,
          publicCode: input.publicCode ?? batch.publicCode,
          isActive: input.isActive ?? batch.isActive,
        }),
      },
    });
  });

  return getBatchForStaff(id);
}

export async function setActiveBatch(id: string, isActive: boolean, actorId: string) {
  const batch = await findBatch(id);
  if (!batch) throw notFound("Batch not found.");

  await prisma.$transaction(async (tx) => {
    await tx.batch.update({ where: { id }, data: { isActive } });
    await tx.auditLog.create({
      data: {
        actorId,
        action: isActive ? "batch.activated" : "batch.deactivated",
        entityType: "Batch",
        entityId: id,
        afterJson: JSON.stringify({ isActive }),
      },
    });
  });

  return getBatchForStaff(id);
}

export async function upsertInstruction(
  batchId: string,
  input: UpsertInstructionInput,
  actorId: string,
) {
  const batch = await findBatch(batchId);
  if (!batch) throw notFound("Batch not found.");

  const existing = await prisma.preparationInstruction.findFirst({
    where: { batchId, locale: input.locale },
    orderBy: { version: "desc" },
  });

  const nextVersion = input.version ?? (existing ? existing.version + 1 : 1);
  const duplicate = await prisma.preparationInstruction.findUnique({
    where: {
      batchId_locale_version: { batchId, locale: input.locale, version: nextVersion },
    },
  });
  if (duplicate && duplicate.id !== existing?.id) {
    throw conflict("That version already exists.");
  }

  const approvedAt = input.approved ? new Date() : existing?.approvedAt ?? null;
  const approvedById = input.approved ? actorId : existing?.approvedById ?? null;

  const stepsJson = JSON.stringify(input.steps);

  const result = await prisma.$transaction(async (tx) => {
    let instruction;
    if (existing && nextVersion === existing.version) {
      instruction = await tx.preparationInstruction.update({
        where: { id: existing.id },
        data: {
          stepsJson,
          safetyNotice: input.safetyNotice?.trim() ? input.safetyNotice.trim() : null,
          approvedAt,
          approvedById,
        },
      });
    } else {
      instruction = await tx.preparationInstruction.create({
        data: {
          batchId,
          locale: input.locale,
          version: nextVersion,
          stepsJson,
          safetyNotice: input.safetyNotice?.trim() ? input.safetyNotice.trim() : null,
          approvedAt,
          approvedById,
        },
      });
    }

    await tx.auditLog.create({
      data: {
        actorId,
        action: "batch.instruction_updated",
        entityType: "Batch",
        entityId: batchId,
        afterJson: JSON.stringify({
          locale: input.locale,
          version: nextVersion,
          approved: Boolean(approvedAt),
        }),
      },
    });

    return instruction;
  });

  return result;
}

export async function getPublicPreparation(publicCode: string, locale: string) {
  const batch = await prisma.batch.findUnique({
    where: { publicCode },
    include: {
      variant: { include: { product: { include: { images: { take: 1 } } } } },
      instructions: {
        where: { approvedAt: { not: null } },
        orderBy: { version: "desc" },
      },
    },
  });

  if (!batch || !batch.isActive) throw notFound("Batch not found.");

  const instruction = batch.instructions.find((item) => item.locale === locale);
  if (!instruction) throw notFound("Preparation instructions are not available yet.");

  return {
    batchCode: batch.code,
    publicCode: batch.publicCode,
    productName: batch.variant.product.name,
    variantLabel: batch.variant.label,
    sku: batch.variant.sku,
    productImage: batch.variant.product.images[0]?.url ?? null,
    bestBefore: batch.bestBefore,
    producedOn: batch.producedOn,
    locale: instruction.locale,
    version: instruction.version,
    steps: JSON.parse(instruction.stepsJson) as { title: string; body: string }[],
    safetyNotice: instruction.safetyNotice,
  };
}

export async function generateQr(publicCode: string) {
  const url = publicUrl(publicCode);
  const svg = await QRCode.toString(url, { type: "svg", margin: 2, width: 256 });
  const dataUrl = await QRCode.toDataURL(url, { margin: 2, width: 256 });
  return { url, svg, dataUrl };
}
