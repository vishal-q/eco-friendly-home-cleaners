# Admin panel

## URLs

- Admin sign in: `/admin/login`
- Admin panel: `/admin`

The panel uses the existing session cookie, roles and Prisma models. There is no separate admin login.

## Access rules

1. The middleware sends a request with no session cookie to `/sign-in`.
2. `src/app/(staff)/admin/(panel)/layout.tsx` reads the session from the database and allows the `ADMIN` role only.
3. The layout also requires two-step sign-in (`mfaEnabled`). Without it the admin is sent to `/account/security?next=/admin`.
4. Every admin API route calls `requireRole(...)` on the server. A client cannot grant itself a role.

## First admin account

There is no public admin registration page. Create the first admin from a trusted terminal:

```bash
ADMIN_EMAIL="you@example.com" \
ADMIN_PASSWORD="a long passphrase 123" \
ADMIN_NAME="Your Name" \
node --env-file=.env scripts/create-admin.mjs
```

Then sign in at `/admin/login`, enrol two-step sign-in at `/account/security`, and open `/admin`.
The script assigns the `ADMIN` role only, ends any open session for that account, and never prints the password.

For production, run it from a trusted shell with `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` set to the production values. The script uses the same libSQL adapter as the app.

## Modules

| Area | Path | Data source |
| --- | --- | --- |
| Dashboard | `/admin` | Prisma aggregates over orders, products, customers, order items |
| Products | `/admin/products` | `/api/v1/admin/products` |
| Categories | `/admin/categories` | `/api/v1/admin/categories` |
| Orders | `/admin/orders`, `/admin/orders/[id]` | order tables, read on the server |
| Customers | `/admin/customers`, `/admin/customers/[id]` | user, address, order tables |
| Inventory | `/admin/inventory` | stock columns plus audit entries |
| Users and roles | `/admin/users` | `/api/v1/admin/users`, `/role`, `/status` |
| Audit log | `/admin/audit` | `audit_logs`, read only |
| Settings | `/admin/store` | environment variables and `integration_configs` |

## Schema changes

One additive migration, no data removal:

- `src/db/migrations/20261214180000_admin_catalog_fields/migration.sql`

New columns: `products.salePriceMinor`, `products.stockQuantity`, `products.lowStockThreshold`, `products.isFeatured`, `categories.imageUrl`.

Local database:

```bash
npx prisma migrate deploy
npx prisma generate
```

Production (Turso, libSQL): Prisma Migrate cannot reach a remote libSQL database, so apply the same SQL file with the Turso CLI:

```bash
turso db shell <your-database> < src/db/migrations/20261214180000_admin_catalog_fields/migration.sql
```

Then run `npm run db:generate`. The Vercel build (`npm run vercel-build`) only runs `prisma generate` and `next build`; it never runs a migration.

## Notes

- Payment status is never changed by the panel. Only the Razorpay webhook marks an order paid.
- Product deletion is a soft archive (`status = ARCHIVED`, `deletedAt`), so order history stays intact.
- Stock and category changes are validated on the server and written to `audit_logs`.
- Settings are environment variables. A database settings table would not change the running storefront, so the settings page shows the real source of each value instead of a form that does nothing.
