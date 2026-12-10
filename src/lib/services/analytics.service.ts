import { prisma } from "@/db/prisma";
import type { TrackEventInput } from "@/lib/validation/analytics.schema";

export async function trackEvent(input: TrackEventInput, userId?: string) {
  return prisma.analyticsEvent.create({
    data: {
      name: input.name,
      path: input.path || null,
      userId: userId ?? null,
      sessionHash: input.anonymousId || null,
    },
  });
}

export async function analyticsSummary() {
  const total = await prisma.analyticsEvent.count();
  const byName = await prisma.analyticsEvent.groupBy({
    by: ["name"],
    _count: { _all: true },
    orderBy: { _count: { name: "desc" } },
    take: 20,
  });
  const purchases = await prisma.analyticsEvent.count({ where: { name: "purchase" } });
  const reorders = await prisma.analyticsEvent.count({ where: { name: "reorder" } });
  const qrScans = await prisma.analyticsEvent.count({ where: { name: "qr_scan" } });
  const supportContacts = await prisma.analyticsEvent.count({ where: { name: "support_contact" } });
  const productViews = await prisma.analyticsEvent.count({ where: { name: "product_view" } });
  return {
    total,
    purchases,
    reorders,
    qrScans,
    supportContacts,
    productViews,
    byName: byName.map((row) => ({ name: row.name, count: row._count._all })),
  };
}
