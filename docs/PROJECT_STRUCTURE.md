# Project Structure — Phase 2, Task 12

The repository is empty, so this is the recommended structure, not a description of existing folders. It is one Next.js application plus documentation and deployment files.

```
.
├─ src/
│  ├─ app/                        routes only (see FRONTEND_ARCHITECTURE.md)
│  │  ├─ (marketing)/
│  │  ├─ (auth)/
│  │  ├─ (customer)/
│  │  ├─ (staff)/
│  │  ├─ p/[publicCode]/          public QR preparation page
│  │  ├─ api/                     route handlers
│  │  ├─ layout.tsx
│  │  ├─ error.tsx
│  │  └─ not-found.tsx
│  ├─ components/
│  │  ├─ ui/                      owned primitives
│  │  ├─ layout/
│  │  ├─ product/
│  │  ├─ cart/
│  │  ├─ forms/
│  │  ├─ support/
│  │  └─ admin/
│  ├─ lib/
│  │  ├─ services/                business rules
│  │  ├─ repositories/            Prisma queries
│  │  ├─ providers/               external adapters
│  │  ├─ auth/                    session, password, mfa, guards
│  │  ├─ validation/              Zod schemas
│  │  ├─ http/                    responses, errors, rate limit
│  │  ├─ audit/
│  │  ├─ format/
│  │  └─ config/                  typed env reader
│  ├─ db/
│  │  ├─ schema.prisma
│  │  ├─ migrations/
│  │  └─ seed.ts
│  └─ styles/
│     └─ globals.css
├─ public/                        static assets (logo, icons, og image)
├─ tests/
│  ├─ unit/                       Vitest
│  ├─ integration/                API and service tests
│  └─ e2e/                        Playwright
├─ docs/                          this documentation set
├─ scripts/                       seed, QR sheet export, backup check
├─ .env.example                   names only
├─ .gitignore
├─ .editorconfig
├─ .nvmrc
├─ next.config.ts
├─ tailwind.config.ts
├─ tsconfig.json
├─ eslint.config.mjs
├─ vitest.config.ts
├─ playwright.config.ts
├─ Dockerfile
├─ docker-compose.yml             app plus Postgres for local and self-host
├─ README.md
├─ CHANGELOG.md
└─ PROJECT_PROGRESS.md
```

## Placement rules

- A route file contains markup and data wiring only. Logic lives in `lib/services`.
- Prisma is imported only under `lib/repositories`, `lib/services` and `src/db`.
- `components/ui` imports nothing from `lib/services`.
- Provider SDKs (Stripe, Resend, S3) are imported only inside `lib/providers`.
- Shared Zod schemas are the single source of truth for both client and server validation.
- Tests mirror the `lib` tree, so a service and its test sit at matching paths.

## Naming

| Item | Convention |
| --- | --- |
| Folders | `kebab-case` |
| React components | `PascalCase.tsx` |
| Services and repositories | `name.service.ts`, `name.repo.ts` |
| Validation | `name.schema.ts` |
| Database tables | `snake_case` via Prisma `@@map` |
| Env variables | `SCREAMING_SNAKE_CASE` |
| API error codes | `SCREAMING_SNAKE_CASE` strings |

## Git and CI

- Branch per phase or feature, short-lived.
- Commit messages: `type(scope): summary`.
- CI steps: install, typecheck, lint, unit tests, build. Playwright runs on the main branch and before a release.
- `main` must always build.
