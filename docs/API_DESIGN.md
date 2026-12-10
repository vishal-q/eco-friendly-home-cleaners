# API Design — Phase 2, Task 9

Base path: `/api`. JSON in, JSON out. All responses use the envelope defined in `BACKEND_ARCHITECTURE.md`.
Auth column: `—` public, `U` any signed-in user, `S` staff role(s).

## 1. Authentication

| Method | Path | Auth | Purpose | Request | Response |
| --- | --- | --- | --- | --- | --- |
| POST | `/api/auth/sign-up` | — | Create customer account | `{name,email,password,consent}` | `201` user summary |
| POST | `/api/auth/sign-in` | — | Credential sign-in | `{email,password}` | session cookie |
| POST | `/api/auth/sign-out` | U | End session | — | `204` |
| POST | `/api/auth/verify-email` | — | Confirm email token | `{token}` | `204` |
| POST | `/api/auth/reset-request` | — | Send reset link | `{email}` | `202`, always generic |
| POST | `/api/auth/reset-confirm` | — | Set new password | `{token,password}` | `204` |
| POST | `/api/auth/mfa/enrol` | U | Start TOTP enrolment | — | `{secret,otpauthUrl,recoveryCodes}` |
| POST | `/api/auth/mfa/verify` | U | Confirm TOTP code | `{code}` | `204` |

Notes: rate limit 5 attempts per 15 minutes per IP and per account. Sign-in errors are generic. `reset-request` always returns `202` so it cannot be used to test which emails exist.

## 2. Users and account

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/me` | U | Profile, roles, MFA state |
| PATCH | `/api/me` | U | Update name, phone, marketing consent |
| POST | `/api/me/password` | U | Change password, revokes other sessions |
| GET | `/api/me/consents` | U | Consent history |
| DELETE | `/api/me` | U | Request account deletion (queued, audited) |

## 3. Catalog

| Method | Path | Auth | Purpose | Notes |
| --- | --- | --- | --- | --- |
| GET | `/api/products` | — | List products | `?category=&search=&page=&perPage=`, only `ACTIVE` |
| GET | `/api/products/[slug]` | — | One product with variants | `404` for draft products |
| GET | `/api/categories` | — | Category list | Cached 10 minutes |
| GET | `/api/products/[slug]/feedback` | — | Approved feedback only | — |

## 4. Cart and checkout

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/cart` | — | Read cart (guest cart by signed cookie) |
| POST | `/api/cart/items` | — | Add variant `{variantId,quantity}` |
| PATCH | `/api/cart/items/[variantId]` | — | Change quantity |
| DELETE | `/api/cart/items/[variantId]` | — | Remove line |
| POST | `/api/checkout` | U | Create order and return hosted checkout URL |

`POST /api/checkout` re-prices every line on the server. It rejects a client price, a discontinued variant and a stock shortfall. It never accepts card data.

## 5. Orders

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/orders` | U | Own orders, paginated |
| GET | `/api/orders/[id]` | U | Own order detail; staff version separate |
| POST | `/api/orders/[id]/reorder` | U | Copy items to cart after checks |
| GET | `/api/orders/[id]/invoice` | U | PDF invoice, owner only |
| GET | `/api/admin/orders` | S: Support Agent, Admin | Filter by status, date, email |
| PATCH | `/api/admin/orders/[id]` | S: Admin | Update fulfilment status; audited |

## 6. Addresses

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/me/addresses` | U | List |
| POST | `/api/me/addresses` | U | Create |
| PATCH | `/api/me/addresses/[id]` | U | Update, owner only |
| DELETE | `/api/me/addresses/[id]` | U | Delete if no open order uses it |

## 7. Subscriptions

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/subscriptions` | U | Own subscriptions |
| POST | `/api/subscriptions` | U | Create plan `{items,interval,addressId,paymentMethodRef}` |
| PATCH | `/api/subscriptions/[id]` | U | Change items, interval or address |
| POST | `/api/subscriptions/[id]/pause` | U | Pause until a date |
| POST | `/api/subscriptions/[id]/resume` | U | Resume |
| POST | `/api/subscriptions/[id]/skip` | U | Skip the next delivery |
| POST | `/api/subscriptions/[id]/cancel` | U | Cancel, reason recorded |
| GET | `/api/admin/subscriptions` | S: Support Agent, Admin | Read-only list for support |

Every state change calls the payment provider first, then writes locally. A provider failure returns `PROVIDER_UNAVAILABLE` and changes nothing.

## 8. QR preparation

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/qr/[publicCode]` | — | Preparation content for a batch |
| POST | `/api/admin/batches` | S: Product/Content Manager, QA/Regulatory | Create batch and instruction |
| PATCH | `/api/admin/batches/[id]` | S: Product/Content Manager, QA/Regulatory | New content version |
| GET | `/api/admin/batches/[id]/qr.svg` | S: Content Manager, Admin | Generate printable QR |

`GET /api/qr/[publicCode]` returns only: product name, variant size, preparation steps, dilution ratio (if in the approved content), safety notice, batch code, best-before date. No customer data, ever. Rate limit: 60 requests per minute per IP. Unknown code returns a friendly `404` page, not a JSON dump.

## 9. Support tickets

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/tickets` | U | Own tickets; staff see the queue by role |
| POST | `/api/tickets` | U | Create ticket `{subject,category,orderId?,message,safetyFlag}` |
| GET | `/api/tickets/[id]` | U owner / S | Thread, internal notes hidden from customers |
| POST | `/api/tickets/[id]/messages` | U owner / S | Reply, with optional attachment refs |
| PATCH | `/api/admin/tickets/[id]` | S: Support Agent, Admin | Status, priority, assignee |
| POST | `/api/admin/tickets/[id]/assign` | S: Support Agent, Admin | Assign to self or another agent |

A ticket with `safetyFlag = true` cannot be closed by a Support Agent. It needs QA/Regulatory sign-off, which is checked on the server.

## 10. Feedback

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| POST | `/api/feedback` | U with a paid order for that product | Submit rating and text |
| PATCH | `/api/admin/feedback/[id]` | S: Content Manager, Admin | Approve, reject, reply |

Only feedback tied to a paid order is accepted. This stops fake reviews and unsupported claims.

## 11. Analytics

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| POST | `/api/analytics/events` | — | Record consent-gated event, no personal data |
| GET | `/api/admin/analytics/summary` | S: Admin, Content Manager | Totals by day, product, funnel step |

## 12. Admin operations

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/admin/users` | S: Admin | List and filter users |
| PATCH | `/api/admin/users/[id]/role` | S: Admin with step-up | Change role; audited |
| POST | `/api/admin/users/[id]/suspend` | S: Admin with step-up | Suspend account |
| GET | `/api/admin/audit` | S: Admin, QA/Regulatory | Audit log, read-only, filterable |
| GET/POST/PATCH | `/api/admin/content/pages` | S: Content Manager, Admin | Policy and marketing pages |
| GET/POST/PATCH | `/api/admin/content/faqs` | S: Content Manager, Admin | FAQ entries |
| POST | `/api/admin/products` | S: Content Manager, Admin | Create product |
| PATCH | `/api/admin/products/[id]` | S: Content Manager, Admin | Edit product, publish or unpublish |

Only Admin may change roles. Only Admin may issue refunds. QA/Regulatory has read access plus the batch and safety sign-off actions.

## 13. Webhooks

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| POST | `/api/webhooks/stripe` | Signature header | Payment and subscription events |

Rules: verify the signature with the raw body, store the event id, return `200` on duplicates, return `400` on a bad signature, and never trust the event body without verification.

## 14. Cross-cutting rules

- Pagination: `page` starts at 1, `perPage` default 20, maximum 100.
- Filtering and sorting accept only allow-listed fields.
- All writes that staff perform create an `AuditLog` row in the same transaction.
- Every error uses a stable code from `ErrorCode`.
