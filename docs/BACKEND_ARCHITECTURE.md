# Backend Architecture — Phase 2, Task 7

Stack: Next.js Route Handlers and Server Actions, Prisma, PostgreSQL.

## 1. Layers

```
Request
  -> Route Handler / Server Action   (parse, authenticate, authorize, validate)
  -> Service                         (business rules, transactions, audit)
  -> Repository                      (Prisma queries, no business rules)
  -> Database
```

Rules:

- A route handler contains no business logic. It parses input, calls one service, and shapes the response.
- A service may call several repositories and provider adapters. It owns transactions.
- A repository never checks permissions.
- Adapters wrap external services. They never write to the database themselves.

## 2. Folder structure (backend part)

```
src/
  app/api/
    auth/[...nextauth]/route.ts
    products/route.ts
    products/[slug]/route.ts
    categories/route.ts
    cart/route.ts
    checkout/route.ts
    orders/route.ts
    orders/[id]/route.ts
    subscriptions/route.ts
    subscriptions/[id]/route.ts
    tickets/route.ts
    tickets/[id]/route.ts
    tickets/[id]/messages/route.ts
    feedback/route.ts
    qr/[publicCode]/route.ts
    analytics/events/route.ts
    admin/users/route.ts
    admin/audit/route.ts
    webhooks/stripe/route.ts
  lib/
    services/
      product.service.ts
      order.service.ts
      cart.service.ts
      checkout.service.ts
      subscription.service.ts
      ticket.service.ts
      feedback.service.ts
      batch.service.ts
      user.service.ts
      analytics.service.ts
      audit.service.ts
    repositories/
      product.repo.ts
      order.repo.ts
      subscription.repo.ts
      ticket.repo.ts
      user.repo.ts
    providers/
      commerce/            stripe implementation + interface
      email/               resend + console implementations
      storage/             local + s3 implementations
      analytics/
    auth/
      session.ts           getSession, requireUser, requireRole
      password.ts          argon2id hash and verify
      mfa.ts               TOTP enrol, verify, recovery codes
    http/
      responses.ts         ok(), created(), fail(), paginated()
      errors.ts            AppError classes and codes
      rate-limit.ts        in-memory for local, Redis or DB-backed in production
    audit/
      audit.ts             writeAuditEntry()
  db/
    schema.prisma
    migrations/
    seed.ts
```

## 3. API response standard

Success:

```json
{ "data": { }, "meta": { "page": 1, "perPage": 20, "total": 42 } }
```

Failure:

```json
{ "error": { "code": "VALIDATION_FAILED", "message": "Check the highlighted fields.", "fields": { "email": "Enter a valid email address." } } }
```

Codes are stable strings in one enum. The UI maps codes to text; it never shows raw messages from the database or a provider.

## 4. Validation

- Zod schema per endpoint, in `lib/validation`.
- Unknown keys are stripped.
- The body size limit is set per route. File uploads use a separate signed-upload flow.
- Query parameters are parsed and coerced, never trusted.

## 5. Authentication and authorization

`requireUser()` returns the session or throws `UNAUTHENTICATED`.
`requireRole(...roles)` throws `FORBIDDEN` when the role is not allowed.
`requireOwnership(resourceUserId)` throws `NOT_FOUND` rather than `FORBIDDEN` for other users' records, so the API does not reveal that a record exists.

Staff actions also require:

- an active MFA enrolment,
- a recent authentication (step-up) for sensitive changes such as role edits and refunds.

## 6. Error handling

```ts
class AppError extends Error { code: ErrorCode; status: number; fields?: Record<string,string> }
```

A single `withErrorHandling` wrapper:

1. Catches `AppError` and returns its status and code.
2. Catches Zod errors and returns `VALIDATION_FAILED` with field messages.
3. Logs unknown errors with a request id.
4. Returns `INTERNAL_ERROR` with the same request id and nothing else.

## 7. Logging

- Structured JSON logs: timestamp, level, request id, user id (hashed), route, duration, outcome.
- Never log passwords, tokens, full email bodies, card data or full addresses.
- Personal data in logs is minimised and redacted.

## 8. Transactions and consistency

- Order creation, stock decrement and payment confirmation are separate steps joined by webhooks, not one long transaction.
- Webhook handlers are idempotent: the Stripe event id is stored and duplicates return 200 without a second write.
- Subscription changes are written locally only after the provider confirms them.

## 9. Scheduled jobs

Protected endpoints called by a platform cron job:

| Job | Purpose |
| --- | --- |
| `expire-pending-orders` | Release stock for unpaid orders |
| `subscription-sync` | Reconcile local subscriptions with the provider |
| `digest-email` | Daily support summary for agents |
| `retention-cleanup` | Delete expired tokens and old exports |

Each job requires a shared secret header and is idempotent.

## 10. File uploads

1. The client asks for a signed upload target.
2. The server checks role, file type and size, then signs.
3. The file is stored with a random key; the original name is kept as metadata only.
4. Downloads go through an authorised route with `Content-Disposition: attachment`.
5. Images are re-encoded on upload to remove embedded scripts.

## 11. Testing hooks

Services accept dependencies through parameters, so tests can inject an in-memory repository and a fake provider. No test hits Stripe, email or the network.
