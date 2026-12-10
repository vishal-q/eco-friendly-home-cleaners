# Changelog

All notable changes to this project are documented in this file.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Versions follow [Semantic Versioning](https://semver.org/).

## [0.17.0] — 2026-12-09 — Phases 11-17: support, admin, feedback, analytics, security, testing, deployment, handover

### Added
- Customer support tickets with categories, products, batch codes, replies, attachments and status updates.
- Safety complaint tagging with batch code requirement and escalation.
- Support agent queue with filters, search and internal notes.
- MFA setup, verify and disable endpoints and a security page (TOTP, no new dependency).
- Customer feedback submission, product feedback listing and moderation.
- Analytics event tracking and an analytics dashboard.
- Attachment download route with ownership checks.

### Changed
- Support pages now use the live ticket API.
- Navigation adds QR, feedback and analytics entries.

### Security
- File uploads are limited to 5 MB and an allow-list of types.
- Ticket and attachment access is scoped to the owner or staff.

## [0.10.0] — 2026-12-09 — Phase 10: QR codes and preparation instructions

### Added
- Batch `isActive` flag and migration `qr_batch_active`.
- Batch APIs for staff: list, create, get, update, activate and deactivate.
- Instruction API to create or update versioned English and Hindi content, with an
  approved flag.
- QR API that returns SVG and PNG for a batch's public code.
- Public preparation API `/api/v1/qr/[publicCode]` with a locale query.
- Public page `/p/[publicCode]` with a language switch, steps, safety notice,
  product details and troubleshooting section.
- Admin page `/content-studio/qr` to manage batches, instructions and QR codes.
- `scripts/verify-qr.mjs`, 33 checks.

### Security
- Batch management needs ADMIN or PRODUCT_CONTENT_MANAGER.
- Customers see only approved instructions. Inactive batches are hidden.
- QR codes contain only a public URL, no customer data.

## [0.9.0] — 2026-12-09 — Phase 9: subscriptions and reordering

### Added
- `Subscription.intervalMonths` (1, 2 or 3) and `SubscriptionCycle` with a unique
  subscription + date key, which prevents duplicate scheduled orders.
- Subscription APIs: list, create, detail, update interval, pause, resume, skip,
  cancel, change address. Ownership is enforced on every route.
- Scheduler `runSubscriptionScheduler()` that creates one PENDING/UNPAID order per
  due cycle, with a cron route guarded by `CRON_SECRET`.
- Reorder API `POST /api/v1/orders/[id]/reorder`: adds available lines to the
  cart at current prices, reports unavailable lines, never reuses old prices.
- Customer pages: `/account/subscriptions`, `/account/subscriptions/[id]`, with a
  create-plan modal and pause, resume, skip, interval, address and cancel dialogs.
- Reorder buttons on the account dashboard, order list, order detail and order
  confirmation pages.
- `scripts/verify-subscriptions.mjs`, 79 checks.

### Changed
- Account dashboard now shows real open-order, subscription and ticket counts.
- Order history and order detail pages now show real orders.

### Security
- Subscription mutations are scoped to the signed-in customer.
- Automatic charging is off. No recurring payment is assumed or recorded.
- Reorder prices are read from the database, never from the order snapshot.

## [0.8.0] — 2026-12-09 — Phase 8: Razorpay payments

### Added
- Razorpay provider adapter (raw REST, no SDK dependency).
- `Order.providerOrderId`; statuses `PENDING`, `CONFIRMED`, `PAYMENT_FAILED`,
  `CANCELLED`; payment statuses `UNPAID`, `PAID`, `FAILED`.
- `POST /api/v1/orders/[id]/pay` — provider order, amount read from the database.
- `GET /api/v1/orders/[id]/payment-status`, `POST /api/v1/orders/[id]/cancel`.
- `POST /api/v1/payments/verify` — HMAC check, idempotent, amount check.
- `POST /api/v1/webhooks/razorpay` — raw-body signature check, duplicate-safe.
- `GET /api/v1/payments/config` — publishable key and mode only.
- Order status page `/order/[id]` with Pay now, cancel, paid state.
- `scripts/verify-payments.mjs`, 40 checks.

### Security
- No card data is stored. The provider collects it on its own page.
- Secret key never leaves the server. Signatures compared in constant time.
- Amount is always taken from the order row, never from the request.

## [0.7.0] — 2026-12-09 — Phase 7: cart, addresses and checkout preparation

### Added
- `Cart` and `CartItem` tables, one cart per customer, with a unique variant line.
- `Order.paymentStatus` and `Order.idempotencyKey`, so payment state is separate
  from order state and a repeated request cannot create a second order.
- `Address.phone`, with validation.
- Cart APIs: read, add, update quantity, remove, clear.
- Address APIs: list, create, update, delete, set default, all ownership scoped.
- `POST /api/v1/checkout`: validates the cart and address, recalculates every
  price from the database, creates a PENDING/UNPAID order with price snapshots,
  clears the cart and writes an audit row.
- `/cart` page with quantity controls, remove, summary and checkout link.
- `/checkout` page with address selection, inline new address form, terms
  acknowledgement, order review and order confirmation.
- Account address book with add, edit, delete and default.
- Real add-to-cart on the product page; signed-out users go to sign-in.
- Order history page reads real orders for the signed-in customer.
- `scripts/verify-cart.mjs`, 35 checks.

### Changed
- Header bag icon is a link to `/cart`. The unused cart drawer was removed.
- Demo products can be ordered in development; prices stay placeholders.

### Security
- Client prices are ignored. Totals are computed from database rows.
- Unavailable products and variants are excluded and flagged.
- No card data is collected. Nothing is marked paid.

## [0.6.0] — 2026-12-09 — Phase 6: product catalogue and management

### Added
- Product fields: `shortDescription`, `fullDescription`, `ingredients`,
  `usageInstructions`, `safetyInfo`, `kitContents`, `productType`
  (`STARTER_KIT` | `REFILL` | `BUNDLE`), `pricePerRefillMinor`,
  `pricePer500mlMinor`. Migration `product_catalog_fields`.
- Public APIs: product list with category, type and search filters; product by
  slug; product by id.
- Staff APIs: list (including drafts), create, update, soft deactivate.
- Guarded by PRODUCT_CONTENT_MANAGER or ADMIN. Customers and QA are refused.
- Admin product screen in the content studio: search, create, edit, price and
  variant update, image URL, activate and deactivate, with toasts and field errors.
- Catalogue pages now read the database instead of the static file.
- Five demo products, all marked `isDemo`, with placeholder copy and prices.
- `scripts/verify-products.mjs`, 35 checks.

### Changed
- `ProductCard`, `ProductListing`, `PurchasePanel` use the shared `ProductDto`.
- Home page, category pages and detail page read the catalogue service.
- Every product change writes an audit row.

### Note
- Cart and checkout are still not built. The purchase panel says so.

## [0.5.0] — 2026-12-09 — Phase 5: authentication and RBAC

### Added
- Sign-in and sign-up pages in `(auth)` with real API calls, loading states,
  field errors and role-based redirect after login.
- Sign-out in the customer header and staff profile menu.
- Server role checks in all four staff layouts and the customer layout.
- Middleware protection for `/account`, `/admin`, `/support-desk`,
  `/content-studio`, `/qa` with `next` redirect.
- Endpoints: `GET/PATCH /me`, `GET /me/addresses`, `GET /orders`,
  `GET /tickets`, `GET /admin/users`, `PATCH /admin/users/[id]/role`,
  `GET /admin/audit`.
- `scripts/verify-rbac.mjs` with 34 checks and cleanup.
- Profile page now shows the signed-in user's real name and email.

### Changed
- Role `CONTENT_MANAGER` renamed to `PRODUCT_CONTENT_MANAGER` in the seed and the
  database to match the PRD role list.
- Login response includes the user's roles.

### Security
- Ownership checks on orders and addresses use the session id only.
- Admin cannot change their own role; unknown role names are rejected.
- A role change revokes all sessions for that user and writes an audit row.

## [0.4.0] — 2026-12-09 — Phase 4: database and backend foundation

### Added
- Prisma 6 schema with 28 tables: users, roles, permissions, join tables, sessions,
  addresses, categories, products, variants, images, batches, preparation
  instructions (per locale), orders, order items, payment events, subscriptions,
  subscription items, tickets, ticket messages, ticket attachments, feedback,
  content pages, FAQs, analytics events, audit logs, consent records, integration
  configs.
- Initial migration in `src/db/migrations/` and an idempotent seed in
  `prisma/seed.mjs` (5 roles, 16 permissions, 3 categories, one demo product,
  3 integration rows, no users).
- Backend layers: `src/lib/config`, `http`, `logging`, `auth`, `validation`,
  `services`, `repositories`, plus `src/db/prisma.ts`.
- Standard response envelope, 8 error codes, request ids, JSON logging with
  secret redaction, in-memory rate limiting, CORS allowlist and security headers.
- Argon2id password hashing, database sessions with hashed tokens, HttpOnly
  cookie, logout and revocation, role and permission guards, staff MFA gate.
- 9 API endpoints under `/api/v1`: health, register, login, logout, me,
  products, product by slug, categories, QR batch.
- `scripts/verify-api.mjs` with 29 assertions; `npm run test:api`.
- Documentation: `BACKEND_IMPLEMENTATION.md`, `DATABASE_SCHEMA.md`,
  `DATABASE_RELATIONSHIPS.md`, `API_FOUNDATION.md`, `AUTHENTICATION_FOUNDATION.md`,
  `ENVIRONMENT_SETUP.md`.

### Changed
- `.env.example` now documents `DATABASE_URL`, session and CORS variables.
- `README.md` has real setup and database commands.
- `.gitignore` excludes SQLite files.

### Note
- Local development uses SQLite because this machine has no PostgreSQL server or
  Docker. The approved engine remains PostgreSQL and the switch is documented.

## [0.3.0] — 2026-12-09 — Phase 3: design system and frontend foundation

### Added
- Next.js 15, React 19, TypeScript strict, Tailwind CSS v4 project scaffold with
  `package.json`, `tsconfig.json`, `next.config.ts` and PostCSS config.
- Design tokens in `src/app/globals.css`: brand green ramp, warm sand and ink
  neutrals, semantic colours, display type scale, radii, shadows, motion.
- UI primitives: Button, IconButton, Field, Input, Textarea, Select, Checkbox,
  Radio, FieldError, Badge, Alert, Card, Skeleton, EmptyState, ErrorState,
  Breadcrumb, Pagination, Tabs, Accordion, Modal, Toast, Rating, Table.
- Product components: ProductCard, ProductGallery, QuantitySelector,
  PurchasePanel, ProductListing.
- Layout components: Logo, SiteHeader, CartDrawer, SiteFooter, CustomerShell,
  StaffShell, PageHeader.
- Section components: SectionHeading, PlaceholderNote, LegalPage.
- Admin StatCard and a validated ContactForm.
- 16 public routes, 9 customer routes, 13 staff routes and a global 404.
- Four layout shells, with distinct navigation for Admin, Support Agent,
  Content Manager and QA/Regulatory.
- Placeholder catalog with six products, three preparation steps and explicit
  notices that no ingredient, safety or certification claim is approved.
- Four generated placeholder photographs in `public/images`.
- Documentation: `DESIGN_SYSTEM.md`, `UI_COMPONENT_LIBRARY.md`, `PAGE_STRUCTURE.md`,
  `RESPONSIVE_DESIGN.md`, and an updated `FRONTEND_ARCHITECTURE.md`.

### Fixed
- Account navigation widened the page at 390px. Added `min-w-0` and width
  constraints to the nav and list. Re-measured at 375 scroll width.

### Changed
- `PROJECT_PROGRESS.md` rewritten for Phase 3.

### Not included
- No backend, no API, no database, no authentication.
- No live cart, checkout, payment, order or subscription behaviour.
- No QR preparation page; it needs approved batch content (Phase 9).
