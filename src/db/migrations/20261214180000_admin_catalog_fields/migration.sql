-- Additive only. No existing row is dropped or reset.
ALTER TABLE "products" ADD COLUMN "salePriceMinor" INTEGER;
ALTER TABLE "products" ADD COLUMN "stockQuantity" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "products" ADD COLUMN "lowStockThreshold" INTEGER NOT NULL DEFAULT 5;
ALTER TABLE "products" ADD COLUMN "isFeatured" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "categories" ADD COLUMN "imageUrl" TEXT;
