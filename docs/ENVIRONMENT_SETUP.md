# Environment Setup — Phase 4

## 1. Requirements

- Node.js 20 or newer (tested on 24.14.0)
- npm 11 (tested)
- A database: SQLite file for development, PostgreSQL for production

## 2. Variables

Copy `.env.example` to `.env` and fill the values. Names only are documented here.

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | `file:./dev.db` for SQLite (relative to the schema folder), or a Postgres URL |
| `AUTH_SECRET` | yes | 32+ random characters. Used to sign server-side operations |
| `APP_URL` | yes | Public origin, used in links |
| `CORS_ORIGINS` | yes | Comma-separated list of allowed browser origins |
| `SESSION_COOKIE_NAME` | no | Defaults to `eco_session` |
| `SESSION_TTL_HOURS` | no | Defaults to 720 |
| `LOG_LEVEL` | no | `debug`, `info`, `warn`, `error` |
| `NODE_ENV` | yes | `development` or `production` |

Payment, email and storage keys are listed in `.env.example` but are **not used
yet**. No integration is connected.

Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

## 3. First run

```bash
npm install
npx prisma migrate dev      # creates src/db/dev.db and applies the migration
npx prisma db seed          # roles, permissions, categories, one demo product
npm run dev                 # http://127.0.0.1:3000
```

## 4. Useful commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Run the build |
| `npm run typecheck` | TypeScript check |
| `npm run db:migrate` | New migration in development |
| `npm run db:deploy` | Apply committed migrations |
| `npm run db:seed` | Seed roles and demo data |
| `npm run db:studio` | Prisma Studio |
| `npm run test:api` | 29 API checks against a running server |

## 5. Database location

The schema is at `src/db/schema.prisma`, set in `package.json` under
`prisma.schema`. With `DATABASE_URL="file:./dev.db"`, the file is
`src/db/dev.db`. It is git-ignored. Delete it and re-run the migration to start
clean.

## 6. Moving to PostgreSQL

1. Create a database and a user with only the rights it needs.
2. Set `DATABASE_URL` to the Postgres URL.
3. Change `provider = "sqlite"` to `"postgresql"` in the schema.
4. Run `npx prisma migrate dev --name init_postgres`.
5. Run `npx prisma db seed`.

Commit the generated migration. Do not copy the SQLite migration.

## 7. Production notes

- Set `NODE_ENV=production`, so the session cookie becomes `Secure`.
- Set `CORS_ORIGINS` to the real site origin only.
- Keep secrets in the host secret store, never in the repository.
- Run `npx prisma migrate deploy` as a release step, not at request time.
- The rate limiter is per process. Use a shared store before running more than one
  instance.
