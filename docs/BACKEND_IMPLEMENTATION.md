# Backend Implementation — Phase 4

Date: 2026-12-09. Stack: Next.js 15 route handlers, Prisma 6, SQLite (dev).

## 1. Storage decision, and the deviation

Phase 2 approved PostgreSQL. This machine has no PostgreSQL server, no `psql` and
no Docker, so no migration could be applied or verified against Postgres.

**Decision:** local development runs on SQLite through Prisma, to prove the schema,
the migration and the endpoints. The schema avoids Postgres-only features (no
native enums, arrays or Json columns), so the move is:

1. Change `provider = "sqlite"` to `"postgresql"` in `src/db/schema.prisma`.
2. Set `DATABASE_URL` to the Postgres URL.
3. Run `npx prisma migrate dev --name init_postgres`.

This deviation needs approval. It is recorded in `PROJECT_PROGRESS.md`.

## 2. Layers

```
route handler   parse, rate limit, auth, validate, call one service
   -> service   business rules, transactions, audit writes
   -> repository Prisma queries only
   -> provider adapters (none connected yet)
```

Implemented files:

| Area | File |
| --- | --- |
| Env config | `src/lib/config/env.ts` — Zod, fails at startup |
| DB client | `src/db/prisma.ts` — singleton, `checkDatabase()` |
| Errors | `src/lib/http/errors.ts` — `AppError`, stable codes |
| Responses | `src/lib/http/responses.ts` — `ok`, `created`, `noContent`, `fail` |
| Handler wrapper | `src/lib/http/handler.ts` — request id, error mapping, logging |
| Rate limit | `src/lib/http/rate-limit.ts` — in-memory fixed window |
| Logging | `src/lib/logging/logger.ts` — JSON lines, secret redaction |
| CORS and headers | `src/middleware.ts` — allowlist, preflight, security headers |
| Validation | `src/lib/validation/*.schema.ts` — Zod |
| Auth | `src/lib/auth/*` — password, session, guards |
| Services | `src/lib/services/auth.service.ts`, `product.service.ts` |
| Repositories | `src/lib/repositories/product.repo.ts` |

## 3. Response format

Success: `{ "data": ..., "meta": { "page", "perPage", "total", "requestId" } }`
Error: `{ "error": { "code", "message", "fields?", "requestId" } }`

Every response carries `x-request-id`.

## 4. Status codes in use

| Code | When |
| --- | --- |
| 200 | Successful read or login |
| 201 | Account created |
| 204 | Logout, no body |
| 400 | Zod validation failure |
| 401 | No session, wrong password, revoked session |
| 403 | Authenticated but role not allowed |
| 404 | Unknown product or batch |
| 409 | Email already registered |
| 429 | Rate limit |
| 500 | Unhandled error, message hidden |
| 503 | Database unreachable on health |

## 5. Security decisions

- Argon2id hashing (`@node-rs/argon2`), 19 MiB, 2 passes.
- Session token is 32 random bytes; only its SHA-256 hash is stored.
- Cookie: `HttpOnly`, `SameSite=Lax`, `Secure` in production, 30-day expiry.
- Login and registration are rate limited per IP.
- Login failure message is identical for unknown email and wrong password.
- No admin account is seeded. Staff sign-up does not exist.
- CORS only returns headers for origins in `CORS_ORIGINS`.
- Logs redact keys that look like secrets.

## 6. Not implemented, by design

Payment, email, storage and shipping are not connected. The QR endpoint returns
404 until a batch with an approved instruction exists. No order, subscription,
ticket or feedback API exists yet; those belong to Phases 8–13.
