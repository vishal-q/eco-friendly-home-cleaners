-- CreateTable
CREATE TABLE "subscription_cycles" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "subscriptionId" TEXT NOT NULL,
    "scheduledFor" DATETIME NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'SCHEDULED',
    "orderId" TEXT,
    "note" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "subscription_cycles_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "subscriptions" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "subscription_cycles_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "orders" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_subscriptions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "addressId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "intervalMonths" INTEGER NOT NULL DEFAULT 1,
    "intervalDays" INTEGER NOT NULL DEFAULT 30,
    "nextDeliveryDate" DATETIME,
    "pausedUntil" DATETIME,
    "cancelledAt" DATETIME,
    "cancellationReason" TEXT,
    "lastProcessedAt" DATETIME,
    "providerSubscriptionId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "subscriptions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "subscriptions_addressId_fkey" FOREIGN KEY ("addressId") REFERENCES "addresses" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_subscriptions" ("addressId", "cancellationReason", "cancelledAt", "createdAt", "id", "intervalDays", "nextDeliveryDate", "pausedUntil", "providerSubscriptionId", "status", "updatedAt", "userId") SELECT "addressId", "cancellationReason", "cancelledAt", "createdAt", "id", "intervalDays", "nextDeliveryDate", "pausedUntil", "providerSubscriptionId", "status", "updatedAt", "userId" FROM "subscriptions";
DROP TABLE "subscriptions";
ALTER TABLE "new_subscriptions" RENAME TO "subscriptions";
CREATE UNIQUE INDEX "subscriptions_providerSubscriptionId_key" ON "subscriptions"("providerSubscriptionId");
CREATE INDEX "subscriptions_userId_status_idx" ON "subscriptions"("userId", "status");
CREATE INDEX "subscriptions_status_nextDeliveryDate_idx" ON "subscriptions"("status", "nextDeliveryDate");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "subscription_cycles_orderId_key" ON "subscription_cycles"("orderId");

-- CreateIndex
CREATE INDEX "subscription_cycles_subscriptionId_createdAt_idx" ON "subscription_cycles"("subscriptionId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "subscription_cycles_subscriptionId_scheduledFor_key" ON "subscription_cycles"("subscriptionId", "scheduledFor");
