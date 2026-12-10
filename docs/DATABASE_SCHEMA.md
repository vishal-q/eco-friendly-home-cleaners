# Database Schema — Phase 4

Schema: `src/db/schema.prisma`. Migration: `src/db/migrations/2026..._init/`.
Engine: SQLite for local development (see the deviation note in
`BACKEND_IMPLEMENTATION.md`).

## 1. Conventions

- Primary keys: `String @id @default(cuid())`.
- Money: integer minor units plus an ISO currency code.
- Enums: `String` columns with allowed values in a comment. Postgres enums are
  avoided so the schema moves between engines without a rewrite.
- Timestamps: `createdAt` on every table, `updatedAt` where edits are allowed.
- Join tables: composite primary key, cascade delete.
- Naming: Prisma models in PascalCase, tables mapped to `snake_case`.
- JSON-shaped data that must be portable is stored as text (`stepsJson`,
  `addressSnapshot`, `payloadJson`) and parsed in the service layer.

## 2. Tables

| Table | Purpose | Key fields |
| --- | --- | --- |
| `users` | Every person, customer or staff | `email` unique, `passwordHash`, `status`, `mfaEnabled`, `mfaSecretEncrypted` |
| `roles` | Five fixed roles | `name` unique |
| `permissions` | Fine-grained keys | `key` unique |
| `user_roles` | One role per user in practice | PK (`userId`,`roleId`) |
| `role_permissions` | Role to permission | PK (`roleId`,`permissionId`) |
| `sessions` | Database sessions | `tokenHash` unique, `expiresAt`, `revokedAt` |
| `addresses` | Saved delivery addresses | owner `userId`, `isDefault` |
| `categories` | Catalog grouping | `slug` unique |
| `products` | Listing | `slug` unique, `status`, `isDemo`, `categoryId` |
| `product_variants` | Size and price | `sku` unique, `priceMinor` |
| `product_images` | Media | `productId`, `sortOrder` |
| `batches` | Printed batch codes | `code` and `publicCode` unique, `variantId` |
| `preparation_instructions` | Versioned, per locale | unique (`batchId`,`locale`,`version`), `approvedById`, `approvedAt` |
| `orders` | Purchase | `orderNumber` unique, `status`, totals, `providerSessionId` |
| `order_items` | Line with price snapshot | `nameSnapshot`, `skuSnapshot`, `unitPriceMinor` |
| `payment_events` | Webhook log, idempotency | `providerEventId` unique |
| `subscriptions` | Recurring plan | `status`, `intervalDays`, `nextDeliveryDate` |
| `subscription_items` | Plan lines | unique (`subscriptionId`,`variantId`) |
| `tickets` | Support request | `ticketNumber` unique, `safetyFlag`, `priority`, `status` |
| `ticket_messages` | Thread | `isInternal` flag |
| `ticket_attachments` | Evidence file metadata | `storageKey`, `mimeType`, `sizeBytes` |
| `feedback` | Verified product review | `rating`, `status`, unique per user/product/order |
| `content_pages` | Editable pages | unique (`slug`,`locale`) |
| `faqs` | Questions | `locale`, `sortOrder`, `isPublished` |
| `analytics_events` | First-party events | `name`, `createdAt`, no IP stored |
| `audit_logs` | Who changed what | `action`, `entityType`, `beforeJson`, `afterJson` |
| `consent_records` | Cookie consent | `essential`, `analytics`, `marketing` |
| `integration_configs` | Integration state, no secrets | `key` unique, `status` |

Total: 28 tables.

## 3. Mandatory vs future

| Status | Tables |
| --- | --- |
| **Mandatory for the MVP** | users, roles, permissions, user_roles, role_permissions, sessions, addresses, categories, products, product_variants, product_images, batches, preparation_instructions, orders, order_items, subscriptions, subscription_items, tickets, ticket_messages, ticket_attachments, feedback, audit_logs, consent_records |
| **Should** | payment_events, analytics_events, content_pages, faqs |
| **Future** | integration_configs (read now, write later), complaint trend aggregation (computed from tickets, not a new table) |

## 4. Indexes

- `users(status)`, `products(categoryId,status)`, `product_variants(productId,isActive)`
- `orders(userId,createdAt)`, `orders(status)`
- `subscriptions(userId,status)`
- `tickets(status,priority)`, `tickets(assignedToId)`, `tickets(userId,createdAt)`
- `feedback(productId,status)`
- `analytics_events(name,createdAt)`, `audit_logs(entityType,entityId)`, `audit_logs(createdAt)`
- `sessions(userId,expiresAt)`, `addresses(userId)`

## 5. Constraints that prevent bad data

- Unique: email, role name, permission key, product slug, variant sku, batch code,
  batch public code, order number, ticket number, provider event id, provider
  subscription id.
- `preparation_instructions` unique on (`batchId`,`locale`,`version`) so a batch
  cannot carry two versions with the same locale.
- `feedback` unique on (`userId`,`productId`,`orderId`) so one order cannot be
  reviewed twice by the same person.
- `subscription_items` unique on (`subscriptionId`,`variantId`).
- Cascades: deleting a user removes sessions and addresses. Order rows and audit
  rows are never cascaded away.

## 6. Migrations

```bash
npx prisma migrate dev --name <name>   # development, creates and applies
npx prisma migrate deploy              # production, applies committed files
npx prisma db seed                     # roles, permissions, categories, demo row
```

The initial migration was created and applied successfully. `prisma migrate
status` reports no drift after the seed.

## 7. Seed data

Safe, idempotent, and labelled: 5 roles, 16 permissions, role grants, 3
categories, 1 demo product (`isDemo = true`, price 100 minor units) and 3
integration rows in `NOT_CONNECTED` / `LOCAL_ONLY`. No users, orders, reviews,
analytics or certifications.

## 8. Postgres migration notes

SQLite has no native `ALTER` for many changes, so later schema edits may need a
table rebuild. Postgres does not. When the project moves to Postgres, regenerate
the client and create a fresh baseline migration rather than replaying SQLite
migration files.
