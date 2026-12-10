-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_batches" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "variantId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "publicCode" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "producedOn" DATETIME,
    "bestBefore" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "batches_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "product_variants" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_batches" ("bestBefore", "code", "createdAt", "id", "producedOn", "publicCode", "updatedAt", "variantId") SELECT "bestBefore", "code", "createdAt", "id", "producedOn", "publicCode", "updatedAt", "variantId" FROM "batches";
DROP TABLE "batches";
ALTER TABLE "new_batches" RENAME TO "batches";
CREATE UNIQUE INDEX "batches_code_key" ON "batches"("code");
CREATE UNIQUE INDEX "batches_publicCode_key" ON "batches"("publicCode");
CREATE INDEX "batches_variantId_idx" ON "batches"("variantId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
