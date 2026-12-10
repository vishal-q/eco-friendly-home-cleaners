# Integration Architecture — Phase 2, Task 10 and Task 13 of Phase 1

Date: 2026-12-09
**No integration is connected. No credentials exist.** Nothing in this document claims a live service.

## 1. Adapter pattern

Every external service sits behind an interface in `src/lib/providers`. Domain code imports the interface, never the vendor SDK. This gives three benefits: tests run offline, a provider can be swapped, and a missing key degrades to a clear error instead of a crash.

```
CommerceProvider: createCheckoutSession, getSession, refund, createSubscription,
                  updateSubscription, pauseSubscription, cancelSubscription
EmailProvider:    sendTemplate(template, to, data)
StorageProvider:  createSignedUpload, delete, getSignedDownload
AnalyticsProvider: record(event)  // first-party by default
```

## 2. Integration register

| # | Integration | Purpose | Required function | Dependencies | Credentials (names only) | MVP status |
| --- | --- | --- | --- | --- | --- | --- |
| I-01 | Payment gateway (Stripe) | Hosted checkout, subscriptions, refunds | Checkout Session, Billing, webhooks, test mode | Business account, verified bank, tax decision | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | **Essential** |
| I-02 | Commerce platform | Only if the PRD mandates a named platform | Product and order sync through `CommerceProvider` | Stakeholder decision | `COMMERCE_API_KEY` | Conditional (open decision D-01) |
| I-03 | Email (Resend) | Verification, reset, order, subscription, ticket mail | Template send, bounce handling | Verified sending domain | `RESEND_API_KEY`, `EMAIL_FROM` | **Essential for production**; console provider in development |
| I-04 | Shipping / fulfilment | Rate quotes, labels, tracking | Rate lookup at checkout, tracking events | Carrier account; packaging weights from the business | `SHIPPING_API_KEY` | Should. MVP can use flat-rate shipping with manual fulfilment |
| I-05 | Analytics | Funnel and page metrics | First-party events | Consent banner | none (first-party); `PLAUSIBLE_DOMAIN` if enabled | Essential as first-party; third-party optional |
| I-06 | QR generation | Printable labels | SVG and PNG from a short URL | Batch and instruction data | none (library, no service) | **Essential** |
| I-07 | MFA | Staff second factor | TOTP enrolment and verification | None; local secret | `MFA_ENCRYPTION_KEY` | **Essential** |
| I-08 | Object storage (S3-compatible) | Product images, ticket attachments | Signed upload and download | Bucket and CORS rules | `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | Should. Local disk in development |
| I-09 | Hosting and cron | Deploy, scheduled jobs | Build, run, cron triggers | Account | `CRON_SECRET`, platform token | Essential |
| I-10 | Error monitoring (optional) | Runtime error alerts | Exception capture | Account | `SENTRY_DSN` | Optional |

## 3. Notes per integration

**I-01 Stripe.** Chosen because it hosts the card form, supports subscriptions with pause and skip, and has reliable webhooks. The MVP runs in test mode. Going live needs the business's own Stripe onboarding, which is a business task, not a software task. The app must show a visible "test mode" badge when test keys are in use, so no one mistakes a test payment for a real one.

**I-02 Commerce platform.** The brief says "standard-platform e-commerce". This is satisfied by hosted Stripe checkout. If the PRD names a platform, the adapter is the swap point. Two systems of record must not both write orders; the platform would become the order source and our database the workflow layer.

**I-03 Email.** Required for email verification, password reset, order confirmation, subscription notices and ticket replies. Without a verified domain, mail lands in spam. The console provider logs to the terminal in development so tests never send real mail.

**I-04 Shipping.** The MVP can ship with a flat rate and manual tracking entry. A carrier API is a "should", not a blocker. Packaging weight and box sizes come from the business.

**I-05 Analytics.** First-party only by default. This avoids a third-party tracker and keeps consent simple. The events table also feeds the admin dashboards, so no outside service is required for the PRD's analytics need.

**I-06 QR.** Generated in the app with the `qrcode` package. No external service, no per-code cost, no dependency on a vendor staying online.

**I-07 MFA.** TOTP needs no provider. Secrets are encrypted at rest with `MFA_ENCRYPTION_KEY`. SMS is rejected for cost and phishing resistance.

## 4. Credential handling rules

- `.env.example` holds names and placeholder text only.
- Real values go into `.env.local` locally and the host's secret store in production.
- `.gitignore` excludes `.env*` but keeps `.env.example`.
- The agent never prints, echoes or commits a secret value.
- If a key is pasted into the chat, it must be treated as compromised and rotated.

## 5. Integration test strategy

| Integration | How it is tested |
| --- | --- |
| Stripe | Test-mode keys, Stripe CLI webhook forwarding, fixture events, idempotency tests |
| Email | Console provider in unit tests, sandbox domain in staging |
| Storage | Local filesystem provider in tests, a test bucket in staging |
| Shipping | Stubbed provider in tests |
| QR | Unit test that the encoded URL resolves and the SVG renders |

## 6. Blockers to production launch

1. Stripe live keys and completed business onboarding.
2. Verified email domain with SPF and DKIM records.
3. Decided shipping method and rates.
4. Legal review of policy pages.
5. Hosting account with a production database.
