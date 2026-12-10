# API Foundation — Phase 4

Base path: `/api/v1`. JSON only.

## 1. Implemented endpoints

| Method | Path | Auth | Status | Purpose |
| --- | --- | --- | --- | --- |
| GET | `/api/v1/health` | public | 200 / 503 | Liveness plus database check |
| POST | `/api/v1/auth/register` | public, 5 per 15 min | 201 | Create a CUSTOMER account |
| POST | `/api/v1/auth/login` | public, 10 per 15 min | 200 | Create a session cookie |
| POST | `/api/v1/auth/logout` | cookie | 204 | Revoke the current session |
| GET | `/api/v1/auth/me` | cookie | 200 | Current user, roles, permissions |
| GET | `/api/v1/products` | public | 200 | Active products, `page`, `perPage`, `category`, `q` |
| GET | `/api/v1/products/[slug]` | public | 200 / 404 | One active product |
| GET | `/api/v1/categories` | public | 200 | Active categories |
| GET | `/api/v1/qr/[publicCode]` | public, 60 per min | 200 / 404 | Approved preparation steps for a batch |

## 2. Envelope

```json
{ "data": { "status": "ok" }, "meta": { "requestId": "..." } }
{ "error": { "code": "VALIDATION_FAILED", "message": "Check the highlighted fields.",
             "fields": { "email": "Enter a valid email address." }, "requestId": "..." } }
```

## 3. Errors

| Code | Status | Meaning |
| --- | --- | --- |
| `VALIDATION_FAILED` | 400 | Zod or business validation |
| `UNAUTHENTICATED` | 401 | No or expired session |
| `FORBIDDEN` | 403 | Role not allowed |
| `NOT_FOUND` | 404 | Unknown record |
| `CONFLICT` | 409 | Duplicate email |
| `RATE_LIMITED` | 429 | Too many attempts |
| `INTERNAL_ERROR` | 500 | Unexpected failure |
| `PROVIDER_UNAVAILABLE` | 502 | External service failed (reserved) |

## 4. Health example

```json
{ "data": { "status": "ok", "database": "up", "version": "v1",
            "environment": "development", "checkedAt": "...", "latencyMs": 3 } }
```

It never returns the host, the user, the file path or a key. When the database
does not answer it returns 503 with `DATABASE_UNAVAILABLE`.

## 5. CORS

`src/middleware.ts` reads `CORS_ORIGINS` (comma separated). A listed origin gets
`access-control-allow-origin` and `allow-credentials`. An unlisted origin gets no
CORS header, so the browser blocks the read. Preflight `OPTIONS` returns 204.
Security headers (`nosniff`, `referrer-policy`, `x-frame-options`) are set on every
API response.

## 6. Pagination

`page` starts at 1, `perPage` defaults to 20 and is capped at 100. The meta object
returns `page`, `perPage` and `total`.

## 7. Verification

`npm run test:api` runs 29 assertions against a live server. Last run: **29 passed,
0 failed**. It covers health, categories, products, 404 shape, validation, register,
duplicate, session cookie flags, login, wrong password, `me`, logout revocation,
unknown batch and CORS.

## 7a. Catalogue endpoints (Phase 6)

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/v1/products?category=&productType=&q=&page=` | public | Active products only |
| GET | `/api/v1/products/[slug]` | public | Active product detail |
| GET | `/api/v1/products/id/[id]` | public | Active product by id |
| GET | `/api/v1/admin/products` | Content Manager, Admin | All rows, drafts included |
| POST | `/api/v1/admin/products` | Content Manager, Admin | Create as DRAFT |
| GET | `/api/v1/admin/products/[id]` | Content Manager, Admin | Admin detail |
| PATCH | `/api/v1/admin/products/[id]` | Content Manager, Admin | Update fields, variants, images, status |
| DELETE | `/api/v1/admin/products/[id]` | Content Manager, Admin | Soft deactivate to ARCHIVED |

Product fields include `productType`, `shortDescription`, `fullDescription`,
`ingredients`, `usageInstructions`, `safetyInfo`, `kitContents`,
`pricePerRefillMinor` and `pricePer500mlMinor`. Duplicate slug returns 409.
`npm run test:products` covers 35 cases.

## 7b. Cart, address and checkout endpoints (Phase 7)

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/v1/cart` | cookie | Own cart with server-calculated totals |
| DELETE | `/api/v1/cart` | cookie | Clear own cart |
| POST | `/api/v1/cart/items` | cookie | Add `{variantId, quantity}` |
| PATCH | `/api/v1/cart/items/[variantId]` | cookie | Set quantity (1–20) |
| DELETE | `/api/v1/cart/items/[variantId]` | cookie | Remove a line |
| GET/POST | `/api/v1/me/addresses` | cookie | List or create own addresses |
| PATCH/DELETE | `/api/v1/me/addresses/[id]` | cookie | Edit or delete own address |
| POST | `/api/v1/me/addresses/[id]/default` | cookie | Set default address |
| POST | `/api/v1/checkout` | cookie | Create PENDING, UNPAID order |

Prices are always recalculated from the database. `POST /checkout` takes
`addressId`, `acceptTerms` and `idempotencyKey`; the same key returns the same
order with `repeated: true`. `npm run test:cart` covers 35 cases.

## 7c. Payment endpoints (Phase 8, Razorpay)

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/v1/payments/config` | public | Publishable key, mode, configured flags |
| POST | `/api/v1/orders/[id]/pay` | cookie | Create or reuse provider order |
| GET | `/api/v1/orders/[id]/payment-status` | cookie | Order and payment status |
| POST | `/api/v1/orders/[id]/cancel` | cookie | Cancel an unpaid order |
| POST | `/api/v1/payments/verify` | cookie | Check checkout signature, mark paid |
| POST | `/api/v1/webhooks/razorpay` | signature | Provider webhook |

Env: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`,
`NEXT_PUBLIC_RAZORPAY_KEY_ID`. The amount always comes from the order row.
Signatures are HMAC-SHA256, compared in constant time. Repeats are ignored via
`PaymentEvent.providerEventId` (unique). `npm run test:payments` covers 40 cases.

## 8. Scaffolded but not implemented

The module folders for orders, subscriptions, tickets, feedback, admin and
analytics are defined in the architecture. No route exists for them yet, and no
endpoint returns a fake record. They are built with their feature phases.
