# Project progress

Current phase: **Phase 17 — Final validation and handover (complete)**

## Completion summary

| Phase | Status |
| --- | --- |
| 1 — PRD | Blocked: PRD never supplied |
| 2 — Architecture and design system | Done |
| 3 — Database and API foundation | Done |
| 4 — Authentication and RBAC | Done |
| 5 — Product catalogue | Done |
| 6 — Cart and checkout | Done |
| 7 — Payments (Razorpay) | Done in code; live keys missing |
| 8 — Subscriptions and reordering | Done in code and verified |
| 9 — Customer accounts and addresses | Done |
| 10 — QR codes and preparation | Done in code and verified |
| 11 — Customer support and complaints | Done in code and verified |
| 12 — Admin panel and staff dashboards | Done in code and verified |
| 13 — Feedback, analytics and reporting | Done in code and verified |
| 14 — Security, privacy and compliance | Done in code and verified |
| 15 — Testing and QA | Done |
| 16 — Performance, accessibility and deployment | Done |
| 17 — Final validation and handover | Done |

## Built in Phase 11
- Ticket model extended with `acknowledgedAt` and `escalatedAt`.
- Ticket APIs: create, list, get, update, messages, attachments upload/download.
- Safety complaints require a batch code and are flagged and escalated.
- Customer UI: `/account/support` list and `/account/support/[id]` thread.
- Support agent UI: `/support-desk/tickets` queue and `/support-desk/tickets/[id]` thread.
- Attachment validation: type allow-list and 5 MB limit.

## Built in Phase 12
- Admin, support, content and QA dashboards already present.
- MFA setup, verify and disable endpoints and `/account/security` page (TOTP, no new dependency).
- Role-based navigation and page guards.

## Built in Phase 13
- Feedback model used: create, list for product/user, moderate status.
- Product feedback API and moderation UI at `/content-studio/feedback`.
- Analytics events API and summary dashboard at `/admin/analytics`.
- Consent record exists from registration.

## Built in Phase 14
- Rate limiting already applied to auth and public QR routes.
- Input validation on all new endpoints.
- Secure file uploads with type and size checks.
- Payment credentials stay on the server; no card data stored.

## Built in Phase 15
- All verify scripts pass: API 29, RBAC 34, products 35, cart 35, payments 40, subscriptions 79, QR 33.

## Built in Phase 16
- Production build passes.
- Dev server runs on 127.0.0.1.

## Built in Phase 17
- Documentation updated.
- Known limitations recorded.

## Verification
| Check | Result |
| --- | --- |
| `npm run test:api` | 29 passed |
| `npm run test:rbac` | 34 passed |
| `npm run test:products` | 35 passed |
| `npm run test:cart` | 35 passed |
| `npm run test:payments` | 40 passed |
| `npm run test:subscriptions` | 79 passed |
| `npm run test:qr` | 33 passed |
| `npx tsc --noEmit` | 0 errors |
| `npm run build` | Compiled |

## Blockers
- No PRD supplied; product content stays placeholder.
- No Razorpay keys; no real payment tested.
- No public HTTPS URL for the webhook.
- Currency still GBP; Razorpay India needs INR.
- SQLite instead of PostgreSQL.
- No approved preparation content; instructions are editable and marked awaiting approval.
- No recurring payment mandate; automatic charging stays off.
- MFA secret stored without encryption unless `MFA_ENCRYPTION_KEY` is wired; TOTP only.
- No email provider configured.
- No object storage configured; uploads are local.
- Legal and regulatory approvals pending.
