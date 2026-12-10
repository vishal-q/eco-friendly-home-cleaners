-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_products" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "tagline" TEXT,
    "description" TEXT,
    "shortDescription" TEXT,
    "fullDescription" TEXT,
    "ingredients" TEXT,
    "usageInstructions" TEXT,
    "safetyInfo" TEXT,
    "kitContents" TEXT,
    "productType" TEXT NOT NULL DEFAULT 'REFILL',
    "pricePerRefillMinor" INTEGER,
    "pricePer500mlMinor" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "isDemo" BOOLEAN NOT NULL DEFAULT false,
    "categoryId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "deletedAt" DATETIME,
    CONSTRAINT "products_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_products" ("categoryId", "createdAt", "deletedAt", "description", "id", "isDemo", "name", "slug", "status", "tagline", "updatedAt") SELECT "categoryId", "createdAt", "deletedAt", "description", "id", "isDemo", "name", "slug", "status", "tagline", "updatedAt" FROM "products";
DROP TABLE "products";
ALTER TABLE "new_products" RENAME TO "products";
CREATE UNIQUE INDEX "products_slug_key" ON "products"("slug");
CREATE INDEX "products_categoryId_status_idx" ON "products"("categoryId", "status");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
