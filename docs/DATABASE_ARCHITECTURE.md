# Database Architecture — Phase 2, Task 8

Engine: PostgreSQL 16. ORM: Prisma. Detailed schema and migrations are Phase 4 work.

## 1. Design principles

- One database, no duplicate entities. A "customer" is a `User` with the `CUSTOMER` role, not a separate table.
- Money is stored as integer minor units plus a currency code. No floats.
- Every table that supports staff action has `createdAt`, `updatedAt`, and links to `AuditLog`.
- Soft delete (`deletedAt`) is used only where history matters: products, users, tickets. Orders are never deleted.
- Personal data is kept in as few places as possible: `User`, `Address`, `Order`, `SupportTicket`.

## 2. Entity list

| Entity | Purpose | Key relations |
| --- | --- | --- |
| `User` | All people: customers and staff | 1—N `Address`, `Order`, `Subscription`, `SupportTicket`; N—M `Role` |
| `Role` | Named role | 1—N `UserRole`, `RolePermission` |
| `Permission` | Fine-grained action key | 1—N `RolePermission` |
| `RolePermission` | Join table | — |
| `UserRole` | Join table, one role per user is enforced in the app | — |
| `Account`, `Session`, `VerificationToken` | Auth.js tables | Belong to `User` |
| `MfaSecret`, `RecoveryCode` | Staff and optional customer MFA | Belong to `User` |
| `Category` | Catalog grouping | 1—N `Product` |
| `Product` | A refillable cleaner or kit | 1—N `ProductVariant`, `ContentBlock` |
| `ProductVariant` | Size or kit configuration; carries price and SKU | 1—N `BatchCode`, `OrderItem`, `CartItem` |
| `ProductImage` | Product media | Belongs to `Product` |
| `BatchCode` | Printed batch identifier on a label | 1—1 `PreparationInstruction`; N—1 `ProductVariant` |
| `PreparationInstruction` | Versioned preparation content for QR pages | Belongs to `BatchCode` and `ProductVariant` |
| `Cart`, `CartItem` | Guest and customer baskets | Belongs to `User` or an anonymous cart token |
| `Order` | Purchase record | 1—N `OrderItem`; N—1 `User`, `Address` snapshot |
| `OrderItem` | Line with price snapshot | N—1 `ProductVariant` |
| `PaymentEvent` | Raw webhook log for idempotency | N—1 `Order` |
| `Address` | Saved customer address | Belongs to `User` |
| `Subscription` | Recurring refill plan | 1—N `SubscriptionItem`; N—1 `User`, `Address` |
| `SubscriptionItem` | Products in a plan | N—1 `ProductVariant` |
| `SupportTicket` | Customer request, with safety flag | 1—N `TicketMessage`, `TicketAttachment` |
| `TicketMessage` | Thread message, internal note flag | Belongs to `SupportTicket` |
| `TicketAttachment` | Uploaded file metadata | Belongs to `TicketMessage` |
| `Feedback` | Product review or rating, moderation state | N—1 `User`, `Product`, `Order` |
| `ContentPage` | Editable pages such as policies | — |
| `Faq` | Question and answer entries | — |
| `AnalyticsEvent` | First-party event stream | Optional link to `User` (pseudonymous id) |
| `AuditLog` | Who changed what, when | N—1 `User` |
| `ConsentRecord` | Cookie and marketing consent | N—1 `User` |

Explicitly not created: separate `Customer` table, separate `Staff` table, `TicketStatus` lookup table (a Prisma enum is enough), `ProductReviewSummary` (computed on read).

## 3. ER diagram

```mermaid
erDiagram
  USER ||--o{ USER_ROLE : has
  ROLE ||--o{ USER_ROLE : granted_to
  ROLE ||--o{ ROLE_PERMISSION : includes
  PERMISSION ||--o{ ROLE_PERMISSION : in
  USER ||--o{ ADDRESS : saves
  USER ||--o{ ORDER : places
  USER ||--o{ SUBSCRIPTION : owns
  USER ||--o{ SUPPORT_TICKET : opens
  USER ||--o{ FEEDBACK : writes
  USER ||--o{ AUDIT_LOG : acts_in
  USER ||--o{ CONSENT_RECORD : gives
  USER ||--o{ SESSION : has
  USER ||--o{ MFA_SECRET : secures
  USER ||--o{ RECOVERY_CODE : owns

  CATEGORY ||--o{ PRODUCT : groups
  PRODUCT ||--o{ PRODUCT_VARIANT : offers
  PRODUCT ||--o{ PRODUCT_IMAGE : shows
  PRODUCT ||--o{ FEEDBACK : receives
  PRODUCT_VARIANT ||--o{ BATCH_CODE : printed_on
  PRODUCT_VARIANT ||--o{ ORDER_ITEM : sold_as
  PRODUCT_VARIANT ||--o{ SUBSCRIPTION_ITEM : planned_as
  BATCH_CODE ||--|| PREPARATION_INSTRUCTION : explains

  CART ||--o{ CART_ITEM : holds
  CART_ITEM }o--|| PRODUCT_VARIANT : refers_to

  ORDER ||--o{ ORDER_ITEM : contains
  ORDER ||--o{ PAYMENT_EVENT : logs
  ORDER_ITEM }o--|| PRODUCT_VARIANT : snapshots
  ORDER }o--|| ADDRESS : ships_to

  SUBSCRIPTION ||--o{ SUBSCRIPTION_ITEM : includes
  SUBSCRIPTION_ITEM }o--|| PRODUCT_VARIANT : selects
  SUBSCRIPTION }o--|| ADDRESS : delivers_to

  SUPPORT_TICKET ||--o{ TICKET_MESSAGE : contains
  TICKET_MESSAGE ||--o{ TICKET_ATTACHMENT : attaches
  FEEDBACK }o--|| ORDER : verified_by

  USER {
    uuid id PK
    string email UK
    string passwordHash
    string name
    enum status
    boolean emailVerified
    datetime createdAt
  }
  ORDER {
    uuid id PK
    string orderNumber UK
    enum status
    int subtotalMinor
    int shippingMinor
    int totalMinor
    string currency
    string providerSessionId
    datetime paidAt
  }
  SUBSCRIPTION {
    uuid id PK
    enum status
    string providerSubscriptionId
    date nextDeliveryDate
    datetime pausedUntil
    datetime cancelledAt
  }
  BATCH_CODE {
    uuid id PK
    string code UK
    string publicCode UK
    string variantId FK
    date producedOn
    date bestBefore
  }
```

## 4. Indexes and constraints (planned)

- Unique: `User.email`, `Order.orderNumber`, `BatchCode.code`, `BatchCode.publicCode`, `PaymentEvent.providerEventId`, `Role.name`, `Permission.key`.
- Index: `Order(userId, createdAt)`, `Subscription(userId, status)`, `SupportTicket(status, priority)`, `AnalyticsEvent(name, createdAt)`, `AuditLog(entityType, entityId)`.
- Check constraints: `totalMinor >= 0`, `rating BETWEEN 1 AND 5`.
- Cascade: deleting a `Cart` deletes its items. `Order` and `AuditLog` rows are never cascaded away.
- Snapshot rule: `OrderItem` copies name, SKU and unit price at purchase time, so later catalog edits never change history.

## 5. Data retention

| Data | Retention |
| --- | --- |
| Orders and invoices | Per tax law in the trading country (`PRD-DEPENDENT`) |
| Support tickets | 24 months after closure |
| Analytics events (pseudonymous) | 13 months |
| Audit logs | 12 months minimum |
| Expired sessions and tokens | Purged nightly |

## 6. Open questions

1. Which country's tax rules apply? This sets invoice fields and retention.
2. Are batch codes supplied by the factory in a fixed format? This decides `code` validation.
3. Does the PRD require multi-currency? If not, one currency is stored as a constant.
