# Concentrated Eco-Friendly Home Cleaners

Digital MVP for refillable glass spray bottles and dissolvable cleaning pods:
public website, catalog, checkout, customer accounts, QR preparation
instructions, reordering, subscriptions, support, staff dashboards and feedback.

> Status: **Phases 1-17 complete in code.** Adds support tickets, staff dashboards,
> feedback, analytics, MFA setup and final validation. Live payments still need
> real test-mode keys. Automatic card charging is off.
> The 58-page PRD was never supplied, so product content stays as marked
> placeholders. See `docs/REPOSITORY_AUDIT.md`.

## Documentation

| File | Content |
| --- | --- |
| `docs/REPOSITORY_AUDIT.md` | Repository inspection result and missing inputs |
| `docs/TECHNOLOGY_DECISIONS.md` | Stack decisions with reasons |
| `docs/TECHNICAL_ARCHITECTURE.md` | System design and Mermaid diagrams |
| `docs/FRONTEND_ARCHITECTURE.md` | Routes, components, state, forms |
| `docs/BACKEND_ARCHITECTURE.md` | Layers, services, errors, jobs |
| `docs/DATABASE_ARCHITECTURE.md` | Entities and ER diagram |
| `docs/API_DESIGN.md` | Endpoint catalogue |
| `docs/SECURITY_ARCHITECTURE.md` | Auth, RBAC, privacy, hardening |
| `docs/INTEGRATION_ARCHITECTURE.md` | External services and status |
| `docs/PROJECT_STRUCTURE.md` | Folder layout |
| `docs/DEVELOPMENT_ROADMAP.md` | Phases 3 to 17 |

## Planned stack

Next.js 15 (App Router, TypeScript), Tailwind CSS v4, PostgreSQL 16 with Prisma,
Auth.js v5 with Argon2id and TOTP MFA, Zod, Stripe hosted checkout and billing,
Resend email, Vitest and Playwright.

## Local setup

```bash
npm install
npx prisma migrate dev      # creates src/db/dev.db
npx prisma db seed          # roles, permissions, categories, one demo product
npm run dev                 # http://127.0.0.1:3000
npm run test:api            # 29 API checks, server must be running
npm run test:rbac           # 34 role and permission checks
npm run test:products       # 35 catalogue checks
npm run test:cart           # 35 cart, address and checkout checks
npm run test:payments       # 40 payment checks (needs test keys, port 3001)
npm run test:subscriptions  # 79 subscription and reordering checks
npm run test:qr             # 33 QR and preparation checks
```

Full details: `docs/ENVIRONMENT_SETUP.md`. Variable names: `.env.example`. Real
values must never be committed.

**Database note:** the approved engine is PostgreSQL. This machine has no
PostgreSQL server and no Docker, so local development uses SQLite through Prisma.
The schema avoids engine-specific features; the switch is documented in
`docs/BACKEND_IMPLEMENTATION.md`.

## Backend

| Area | Where |
| --- | --- |
| Schema | `src/db/schema.prisma` (28 tables) |
| Migration | `src/db/migrations/` |
| Seed | `prisma/seed.mjs` |
| API | `src/app/api/v1/*` (9 endpoints) |
| Layers | `src/lib/{services,repositories,http,auth,validation,logging,config}` |
| API checks | `scripts/verify-api.mjs` |

## Principles

- Working features only. No dummy buttons.
- No invented ingredients, safety claims, certifications or approvals.
- No custom card processing.
- Least-privilege access for every role.
