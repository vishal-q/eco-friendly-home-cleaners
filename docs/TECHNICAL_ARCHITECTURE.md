# Technical Architecture — Phase 2, Task 5

Date: 2026-12-09
Status: proposal, pending PRD confirmation.

## 1. Shape of the system

One Next.js application serves four surfaces from one codebase:

1. **Public site** — marketing pages, catalog, QR preparation pages.
2. **Customer area** — account, orders, subscriptions, support.
3. **Staff area** — role-specific dashboards.
4. **API layer** — Route Handlers used by the browser, and webhooks used by external services.

One PostgreSQL database is the system of record. External services are reached only through adapters (`CommerceProvider`, `EmailProvider`, `StorageProvider`, `AnalyticsProvider`), so a provider can be replaced without touching domain code.

## 2. Context diagram

```mermaid
flowchart LR
  subgraph Client
    B[Browser / phone camera]
  end

  subgraph App["Next.js application"]
    PUB[Public pages and catalog]
    QR[QR preparation pages]
    CUS[Customer account area]
    STF[Staff dashboards]
    API[Route Handlers and Server Actions]
    ADP[Provider adapters]
  end

  DB[(PostgreSQL)]
  STR[Stripe Checkout and Billing]
  MAIL[Email provider]
  STORE[S3-compatible storage]
  AN[First-party analytics]

  B --> PUB
  B --> QR
  B --> CUS
  B --> STF
  PUB --> API
  QR --> API
  CUS --> API
  STF --> API
  API --> DB
  API --> ADP
  ADP --> STR
  ADP --> MAIL
  ADP --> STORE
  STR -- webhooks --> API
  API --> AN
  AN --> DB
```

## 3. Module map and communication

| Module | Talks to | Notes |
| --- | --- | --- |
| Public website | Catalog service, content service | Read-only pages, cached. |
| Catalog | Product service, database | Server-rendered listings and detail pages. |
| Auth | Auth.js, database, email | Sign-up, sign-in, verification, password reset. |
| Account | Order, subscription, address services | Customer sees only their own records. |
| Checkout | Cart, order service, `CommerceProvider` | Creates a pending order, then a hosted Stripe session. |
| QR instruction page | Batch service, instruction service | Public, rate-limited, no personal data shown. |
| Reorder | Order service | Copies a past order into a new cart after price and stock checks. |
| Subscriptions | `CommerceProvider`, subscription service | Local record plus Stripe subscription; state changes go through webhooks. |
| Support | Ticket service, email, storage | Ticket threads, attachments, safety-complaint flag. |
| Admin | All services, audit log | Every write is audited. |
| Analytics | Event service | Server and client events, consent gated. |

Communication rules:

- Modules call each other through service functions, never through raw Prisma calls from components.
- Only the API layer and Server Actions may write. Pages read through services.
- External calls are wrapped and never allowed to run inside a database transaction.
- Webhooks are the only source of truth for payment and subscription state changes.

## 4. Request flow: checkout

```mermaid
sequenceDiagram
  participant U as Customer
  participant W as Next.js
  participant D as Database
  participant S as Stripe
  U->>W: Confirm cart
  W->>D: Validate prices, stock, create order (PENDING)
  W->>S: Create Checkout Session (order id as metadata)
  S-->>U: Hosted payment page
  U->>S: Pay
  S-->>W: webhook checkout.session.completed (signed)
  W->>W: Verify signature, check idempotency key
  W->>D: Mark order PAID, decrement stock, write audit log
  W->>U: Email confirmation
```

If the session is abandoned, a scheduled job marks the order `EXPIRED` after a set time. Stock is held only briefly, never indefinitely.

## 5. Request flow: QR preparation

```mermaid
sequenceDiagram
  participant P as Phone camera
  participant W as Next.js
  participant D as Database
  P->>W: GET /p/{publicCode}
  W->>D: Load batch, variant, instruction version
  D-->>W: Data
  W-->>P: Server-rendered preparation steps + safety notice
  W->>D: Analytics event (consent permitting, no personal data)
```

The public code is random and unguessable, but it is not a secret. It exposes no customer data, only product preparation content. Rate limiting prevents enumeration.

## 6. Environments

| Environment | Database | Payments | Email |
| --- | --- | --- | --- |
| Local | Docker Postgres | Stripe test mode, or disabled | Console provider |
| Staging | Managed Postgres branch | Stripe test mode | Sandbox domain |
| Production | Managed Postgres | Stripe live, only after business approval | Verified domain |

No production key is stored in the repository. `.env.example` lists names only.

## 7. Non-functional targets

| Concern | Target |
| --- | --- |
| Largest Contentful Paint (public pages) | under 2.5 s on a mid-range phone, 4G |
| API response for reads | under 300 ms at p95 on the MVP dataset |
| Availability | 99.5% for the MVP |
| Accessibility | WCAG 2.2 AA for public and customer flows |
| Backup | Daily managed snapshot, 14-day retention; restore test recorded |
| Log retention | 30 days for application logs, 12 months for audit logs |

## 8. Deliberate limits for the MVP

- No native app.
- No custom card handling.
- No real-time chat; support is ticket-based.
- No multi-warehouse stock logic.
- No microservices, message broker or background worker cluster. Scheduled jobs run as platform cron tasks calling protected endpoints.
