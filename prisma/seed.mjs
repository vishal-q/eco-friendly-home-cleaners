/**
 * Development seed. Safe to run more than once (upserts only).
 *
 * It creates roles, permissions, categories, one demo product flagged `isDemo`,
 * and integration placeholders in a NOT_CONNECTED state.
 *
 * It does NOT create users, admin accounts, orders, reviews, analytics or
 * certification text. No default credentials exist.
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const roles = [
  ["CUSTOMER", "Own orders, subscriptions, tickets and feedback"],
  ["SUPPORT_AGENT", "Ticket queue, replies and order lookup"],
  ["PRODUCT_CONTENT_MANAGER", "Products, prices, pages and FAQs"],
  ["QA_REGULATORY", "Batch sign-off, safety review and audit read"],
  ["EDITOR", "Website content editor: drafts and previews"],
  ["ADMIN", "Users, roles, refunds, settings and full audit"],
];

const permissions = [
  ["product.read", "Read products"],
  ["product.write", "Create and edit products"],
  ["product.publish", "Publish or unpublish a product"],
  ["content.write", "Edit pages and FAQs"],
  ["batch.write", "Create batch records and instructions"],
  ["batch.approve", "Approve a batch instruction"],
  ["ticket.read", "Read tickets"],
  ["ticket.reply", "Reply to tickets"],
  ["ticket.assign", "Assign tickets"],
  ["ticket.close", "Close tickets"],
  ["safety.signoff", "Sign off a safety report"],
  ["order.read_all", "Read any order"],
  ["refund.issue", "Issue a refund"],
  ["user.manage", "Create, suspend and change users"],
  ["audit.read", "Read the audit log"],
  ["analytics.read", "Read analytics"],
];

const grants = {
  SUPPORT_AGENT: ["ticket.read", "ticket.reply", "ticket.assign", "order.read_all"],
  PRODUCT_CONTENT_MANAGER: ["product.read", "product.write", "product.publish", "content.write", "batch.write"],
  EDITOR: ["product.read", "content.write"],
  QA_REGULATORY: ["product.read", "batch.approve", "safety.signoff", "audit.read", "ticket.read"],
  ADMIN: permissions.map(([key]) => key),
};

async function main() {
  for (const [name, description] of roles) {
    await prisma.role.upsert({
      where: { name },
      update: { description },
      create: { name, description },
    });
  }

  for (const [key, description] of permissions) {
    await prisma.permission.upsert({
      where: { key },
      update: { description },
      create: { key, description },
    });
  }

  for (const [roleName, keys] of Object.entries(grants)) {
    const role = await prisma.role.findUniqueOrThrow({ where: { name: roleName } });
    for (const key of keys) {
      const permission = await prisma.permission.findUniqueOrThrow({ where: { key } });
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId: permission.id } },
        update: {},
        create: { roleId: role.id, permissionId: permission.id },
      });
    }
  }

  const categories = [
    ["starter-kits", "Starter kits", "Glass bottle plus the first refill pods", 1],
    ["refills", "Refills", "Dissolvable refill pods", 2],
    ["bundles", "Bundles", "Sets for more than one room", 3],
  ];

  for (const [slug, name, description, sortOrder] of categories) {
    await prisma.category.upsert({
      where: { slug },
      update: { name, description, sortOrder },
      create: { slug, name, description, sortOrder },
    });
  }

  // One demo product so the API can be checked end to end. It is flagged as
  // demo and carries no ingredient, safety or certification claim.
  const category = await prisma.category.findUniqueOrThrow({
    where: { slug: "starter-kits" },
  });

  // Demo catalogue. Every row is flagged `isDemo`, every price is illustrative,
  // and no ingredient, formulation, certification or environmental claim is made.
  const refillCategory = await prisma.category.findUniqueOrThrow({
    where: { slug: "refills" },
  });
  const bundleCategory = await prisma.category.findUniqueOrThrow({
    where: { slug: "bundles" },
  });

  const demoProducts = [
    {
      slug: "demo-all-purpose-surface-cleaner",
      name: "All-Purpose Surface Cleaner (Demo)",
      tagline: "For sealed hard surfaces",
      shortDescription:
        "Placeholder listing for the all-purpose cleaner. Approved copy will replace this text.",
      fullDescription:
        "This is a development record used to test the catalogue. It carries no approved product description, ingredient list or safety claim.",
      productType: "REFILL",
      categoryId: refillCategory.id,
      variants: [{ sku: "DEMO-AP-12", label: "12 pods (demo)", priceMinor: 900 }],
      pricePerRefillMinor: 75,
      pricePer500mlMinor: 180,
    },
    {
      slug: "demo-glass-cleaner",
      name: "Glass Cleaner (Demo)",
      tagline: "For glass and mirrors",
      shortDescription:
        "Placeholder listing for the glass cleaner. Approved copy will replace this text.",
      fullDescription:
        "Development record. No approved description, formulation or safety text is attached.",
      productType: "REFILL",
      categoryId: refillCategory.id,
      variants: [{ sku: "DEMO-GL-12", label: "12 pods (demo)", priceMinor: 900 }],
      pricePerRefillMinor: 75,
      pricePer500mlMinor: 180,
    },
    {
      slug: "demo-all-purpose-starter-kit",
      name: "All-Purpose Starter Kit (Demo)",
      tagline: "Bottle plus the first pods",
      shortDescription:
        "Placeholder starter kit listing. Contents are illustrative only.",
      fullDescription:
        "Development record for the starter kit layout. Bottle size, pod count and packaging are not approved.",
      productType: "STARTER_KIT",
      categoryId: category.id,
      kitContents: [
        "One refillable glass bottle (size pending approval)",
        "One pack of dissolvable pods (count pending approval)",
        "One printed preparation card with a QR code",
      ],
      variants: [{ sku: "DEMO-KIT-02", label: "Single kit (demo)", priceMinor: 2800 }],
      pricePerRefillMinor: 75,
      pricePer500mlMinor: 180,
    },
    {
      slug: "demo-two-room-bundle",
      name: "Two Room Bundle (Demo)",
      tagline: "Two bottles, two refill packs",
      shortDescription:
        "Placeholder bundle. Saving and contents are illustrative only.",
      fullDescription:
        "Development record for the bundle layout. No discount, saving or contents are approved.",
      productType: "BUNDLE",
      categoryId: bundleCategory.id,
      kitContents: [
        "Two refillable glass bottles (pending approval)",
        "Two refill packs (pending approval)",
      ],
      variants: [{ sku: "DEMO-BUN-01", label: "Two room bundle (demo)", priceMinor: 4900 }],
      pricePerRefillMinor: 75,
      pricePer500mlMinor: 180,
    },
  ];

  for (const item of demoProducts) {
    await prisma.product.upsert({
      where: { slug: item.slug },
      update: {},
      create: {
        slug: item.slug,
        name: item.name,
        tagline: item.tagline,
        shortDescription: item.shortDescription,
        fullDescription: item.fullDescription,
        productType: item.productType,
        status: "ACTIVE",
        isDemo: true,
        categoryId: item.categoryId,
        pricePerRefillMinor: item.pricePerRefillMinor ?? null,
        pricePer500mlMinor: item.pricePer500mlMinor ?? null,
        kitContents: item.kitContents ? JSON.stringify(item.kitContents) : null,
        ingredients:
          "Not published. The ingredient list appears only after the formulation and label are approved.",
        usageInstructions:
          "Placeholder: fill to the marked line, add one pod, wait the time printed on the label.",
        safetyInfo:
          "Placeholder: safety text is pending regulatory approval. Always follow the product label.",
        variants: { create: item.variants },
      },
    });
  }

  const demo = await prisma.product.findUniqueOrThrow({
    where: { slug: "demo-all-purpose-starter-kit" },
  });

  const integrations = [
    ["stripe", "Stripe", "NOT_CONNECTED"],
    ["email", "Resend", "NOT_CONNECTED"],
    ["storage", "Local filesystem", "LOCAL_ONLY"],
  ];

  for (const [key, provider, status] of integrations) {
    await prisma.integrationConfig.upsert({
      where: { key },
      update: { provider, status },
      create: { key, provider, status },
    });
  }

  console.log(
    `Seed done: ${roles.length} roles, ${permissions.length} permissions, 3 categories, demo product ${demo.id} (isDemo=true), ${integrations.length} integration rows. No users created.`,
  );
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
