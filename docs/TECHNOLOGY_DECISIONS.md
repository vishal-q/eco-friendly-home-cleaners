# Technology Decisions — Phase 2, Task 4

Date: 2026-12-09
Status: proposed. No code exists, so nothing is retained and nothing is migrated.

## 0. Context that drives the decisions

1. The repository is empty. A stack must be chosen.
2. The MVP is a content-led storefront with accounts, recurring orders, support and an internal admin. It is **not** a high-scale marketplace.
3. Payments must use a standard platform. No custom card handling.
4. One developer must ship it and keep it running.
5. Roles, audit trails, safety complaints and QR/batch traceability are first-class needs. That pushes the design toward one owned database, not a patchwork of SaaS records.

## 1. Decisions at a glance

| # | Area | Decision | Essential for MVP |
| --- | --- | --- | --- |
| D-01 | Commerce model | Own catalog and orders in our database; hosted checkout and billing by Stripe. Adapter layer allows a hosted platform later. | Yes |
| D-02 | Frontend | Next.js 15, App Router, React 19, TypeScript strict | Yes |
| D-03 | Styling and UI | Tailwind CSS v4 with an owned component library (shadcn/ui pattern) | Yes |
| D-04 | Backend | Next.js Route Handlers and Server Actions in the same repo | Yes |
| D-05 | Database | PostgreSQL 16, Prisma ORM | Yes |
| D-06 | Authentication | Auth.js v5, database sessions, Argon2id password hashing | Yes |
| D-07 | Staff MFA | TOTP (RFC 6238) via `otplib`, mandatory for staff and admin | Yes |
| D-08 | Validation | Zod schemas shared by client and server | Yes |
| D-09 | State management | Server Components plus a small client store; no global state library by default | Yes |
| D-10 | Payments | Stripe Checkout and Stripe Billing, hosted pages, webhooks | Yes |
| D-11 | Email | Resend behind an `EmailProvider` interface | Yes |
| D-12 | File storage | Local disk in development, S3-compatible bucket in production | Should |
| D-13 | QR codes | `qrcode` package, generated server-side as SVG and PNG | Yes |
| D-14 | Analytics | First-party events table plus optional Plausible; no ad-tech pixels | Yes |
| D-15 | Testing | Vitest, Testing Library, Playwright | Yes |
| D-16 | Deployment | Vercel plus managed Postgres (Neon), or Docker Compose for self-hosting | Yes |

## 2. Reasoning per decision

### D-01 Commerce model — own catalog with hosted checkout
The PRD says "standard-platform e-commerce" and forbids a custom card system. Two ways satisfy that:

- **A. Hosted commerce platform (for example Shopify) as the system of record.** Good for operations, tax and fulfilment. Weak for our custom roles, QR traceability, support tickets and audit logs, which would live outside the platform and need syncing.
- **B. Own catalog plus Stripe hosted checkout.** One database holds users, orders, subscriptions, batches, tickets and audit logs. Card data never touches our servers. All logic is testable locally.

**Recommendation: B for the MVP**, because the MVP's hard parts are role-based workflows and traceability, not storefront scale. This stays "standard platform" for payments: Stripe hosts the payment page and the card form.

This is **PRD-DEPENDENT**. If the PRD names a specific commerce platform as mandatory, switch the `CommerceProvider` adapter to that platform and keep the domain model.

Why it is required: we need orders joined to subscriptions, batch codes and support tickets.
Advantages: one source of truth, full control of the UX, easy local tests, no per-order platform fee beyond Stripe.
Disadvantages: tax calculation and fulfilment integrations are ours to add later.
Compatibility: Stripe has first-class Node and Next.js support.
Impact: less integration work now, more commerce work later if scale grows.

### D-02/D-04 Frontend and backend in one Next.js app
Required: one deployable unit, server-side rendering for the public site, and authenticated areas in the same codebase.
Advantages: one language, one build, shared types, built-in route protection at the server, simple deployment.
Disadvantages: serverless limits (execution time, cold starts) and the need to keep heavy jobs out of request handlers.
Compatibility: Node 24 is installed; Next.js 15 supports it.
Impact: fastest path for one developer. A separate API service would double the deployment work for no MVP gain.

### D-03 Tailwind with an owned component library
Required: a consistent, premium eco look across public, customer and admin screens, plus accessibility control.
Advantages: no vendor lock-in, full control of markup and ARIA attributes, small CSS output.
Disadvantages: we maintain the components ourselves; more code than a full UI kit.
Compatibility: works with React Server Components.
Impact: modest extra setup in Phase 3, lower long-term risk.

### D-05 PostgreSQL with Prisma
Required: relational data with strong integrity across orders, subscriptions, batches and audit logs.
Advantages: mature, excellent on managed hosts, JSON columns where needed, row-level constraints.
Disadvantages: needs a migration discipline; Prisma adds a build step.
Compatibility: works with Vercel, Docker and any managed Postgres.
Impact: migrations are versioned and reviewable.

SQLite was rejected: weak fit for concurrency, JSON querying and production hosting. A document store was rejected: order and subscription integrity needs foreign keys.

### D-06/D-07 Authentication and MFA
Auth.js gives database-backed sessions, which lets an admin revoke a session at once — needed for support and security work.
Argon2id is the current recommended password hash (OWASP). TOTP is chosen over SMS because SMS is phishable and costs money per message.
MFA is **mandatory** for Support Agent, Content Manager, QA/Regulatory and Admin. Customers may enable it optionally.
**PRD-DEPENDENT:** if the PRD names an identity provider, keep Auth.js as the session layer and add the provider as an OAuth connection.

### D-08 Zod
One schema validates the form in the browser and the payload on the server. This removes a whole class of "client validation only" bugs.

### D-09 State management
Server Components hold most state. A tiny client store handles the cart, toasts and modals. Redux and similar libraries are rejected as unnecessary.

### D-10 Stripe
Hosted Checkout removes card data from our systems (PCI scope stays small). Stripe Billing handles pause, skip and cancel for subscriptions. Webhooks keep our records in step.
**Not connected.** No keys exist. The MVP will run in Stripe **test mode** until the business supplies live keys and completes its own onboarding. No real payment will be processed or claimed as live.

### D-11 Email
An `EmailProvider` interface with a Resend implementation, plus a console/log provider for development and tests. This keeps tests offline and deterministic.
**Not connected.** The business must supply a verified sending domain.

### D-12 File storage
Ticket attachments and product images need uploads. Local disk is fine in development. Production uses an S3-compatible bucket with server-signed uploads, type and size checks. Direct public uploads from the browser are rejected.

### D-13 QR codes
The QR code encodes a short stable URL (`/p/{publicCode}`), never a raw JSON payload. Printed labels therefore stay valid when content changes. Generation is server-side so the secret label batch data never reaches the browser.

### D-14 Analytics
First-party events only, stored in our own table. This meets the GDPR-style consent requirement without a third-party tracker. Aggregate dashboards read from the same table. Plausible is optional and off by default.

### D-15 Testing
Vitest for pure logic and API handlers, Testing Library for components, Playwright for the critical journeys (buy, prepare, support, admin). Chosen because they run fast locally on Windows and in CI.

### D-16 Deployment
Vercel suits Next.js with near-zero configuration. Managed Postgres (Neon or Supabase) removes backup and patching work. A `docker-compose.yml` will also be provided so the project can run without a cloud account.

## 3. Rejected options

| Option | Why rejected |
| --- | --- |
| Native mobile app | The PRD does not recommend it. A responsive web app covers QR scanning through the phone camera. |
| Custom card form | Forbidden by the brief and increases PCI scope. |
| WordPress plus plugins | Weak type safety, plugin security risk, poor fit for role workflows and audit logs. |
| Microservices | Too much operational cost for an MVP with one developer. |
| MongoDB | Order and subscription integrity needs relational constraints. |
| SMS MFA | Cost per message and weaker resistance to phishing. |
| Third-party chat widget for support | The PRD asks for an owned support flow with ticket history and safety complaints. |

## 4. Open decisions for the stakeholder

1. **D-01:** is a named commerce platform mandatory? If yes, which one?
2. Hosting preference: cloud (Vercel) or self-hosted Docker? This changes the deployment doc only.
3. Payment region and currency set. Stripe account must be in the trading country.
4. Email sending domain and brand name for the sender address.
5. Whether customer MFA is optional or required by the PRD.
