# Database Relationships — Phase 4

## 1. Relationship list

| From | To | Cardinality | Why it exists |
| --- | --- | --- | --- |
| `User` | `Role` | M:N via `user_roles` | A person holds exactly one role today; the join table lets the rules change without a migration |
| `Role` | `Permission` | M:N via `role_permissions` | Role checks and permission checks use the same data |
| `User` | `Session` | 1:N | Several devices, and a single revoke path per device or per user |
| `User` | `Address` | 1:N | Delivery and billing addresses |
| `Category` | `Product` | 1:N | One category per product |
| `Product` | `ProductVariant` | 1:N | Size and kit options |
| `Product` | `ProductImage` | 1:N | Gallery with `sortOrder` |
| `ProductVariant` | `Batch` | 1:N | Production runs per variant |
| `Batch` | `PreparationInstruction` | 1:N | Versions, and one version per locale |
| `User` | `Order` | 1:N | Purchase history |
| `Order` | `OrderItem` | 1:N | Lines with a price snapshot |
| `Order` | `PaymentEvent` | 1:N | Webhook log for idempotency |
| `User` | `Subscription` | 1:N | Multiple plans per customer |
| `Subscription` | `SubscriptionItem` | 1:N | Products in the plan |
| `Address` | `Subscription` | 1:N, optional | Delivery address for the plan |
| `User` | `Ticket` | 1:N | Ticket author |
| `User` | `Ticket` | 1:N, optional | Assignee |
| `Ticket` | `TicketMessage` | 1:N | Thread |
| `TicketMessage` | `TicketAttachment` | 1:N | Evidence files |
| `Order` | `Ticket` | 1:N, optional | Links a complaint to the order |
| `Batch` | `Ticket` | 1:N, optional | Links a complaint to the batch, which feeds trends |
| `User` | `Feedback` | 1:N | Reviewer |
| `Product` | `Feedback` | 1:N | Reviewed product |
| `Order` | `Feedback` | 1:N, optional | Proof of purchase |
| `User` | `AuditLog` | 1:N, optional | Actor |
| `User` | `ConsentRecord` | 1:N, optional | Consent history |
| `User` | `AnalyticsEvent` | 1:N, optional | Only when signed in and consent is given |

## 2. Four relationships that matter most

**Order item snapshots.** `order_items` copies the name, SKU and unit price. It
still points at the variant, but with `onDelete: SetNull`, so a catalog cleanup
cannot rewrite history or break an old order.

**Batch to instruction.** The QR URL uses `batches.publicCode`. The instruction
row holds the steps for one locale and version. Only rows with `approvedAt` set
are served, so a draft can never reach a customer.

**Ticket to batch.** A support ticket can point at a batch. Complaint trends need
that link to group reports by production run without asking the customer twice.

**Feedback to order.** A review requires an order row, and the unique key stops
duplicate reviews. This is how fake reviews are prevented.

## 3. Delete rules

| Deleted row | Effect |
| --- | --- |
| User | Sessions, addresses, role links cascade. Orders stay, because tax records must survive |
| Product | Variants and images cascade. Order items keep their snapshot |
| Variant | Order items keep the snapshot and lose the pointer |
| Order | Line items and payment events cascade. This is not allowed by the app; orders are cancelled, not deleted |
| Ticket | Messages and attachments cascade |
| Batch | Instructions cascade. Tickets keep the batch link null |

## 4. Referential checks in the app

Foreign keys stop orphan rows. They do not stop a Support Agent reading another
customer's ticket, so every customer-scoped query also filters on `userId` in the
same query. That rule is enforced in the service layer, not in the UI.

## 5. Gaps recorded for later phases

1. `Order` has no `shippingMethod` field. Delivery pricing arrives with the
   shipping decision.
2. `Subscription` has no delivery history table. Each paid renewal will create an
   `Order`, so history comes from orders.
3. `AnalyticsEvent` has no retention job yet. Planned for Phase 16.
