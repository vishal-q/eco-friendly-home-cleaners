# Development Roadmap — Phase 2, Task 13

Each phase must end with its own checks and a progress update. A phase does not start until the user sends its prompt.

## Phase plan, dependencies and exit criteria

| Phase | Scope | Depends on | Exit criteria |
| --- | --- | --- | --- |
| 3 | UI/UX design system: tokens, typography, colour, primitives, layout shells | Phase 2 | Token set, component primitives, one demo page, build passes |
| 4 | Database and backend foundation: Prisma schema, migrations, seed, service and repository skeleton, error and response layer | Phase 3 | Migration applies, seed runs, one read endpoint returns seeded data |
| 5 | Authentication and RBAC: sign-up, sign-in, verification, reset, sessions, roles, staff MFA | Phase 4 | All five roles can sign in; unauthorised access returns 403; tests pass |
| 6 | Public website: home, brand pages, policies, FAQ, contact, SEO, consent banner | Phases 3, 5 | Pages render on mobile and desktop; keyboard and contrast pass |
| 7 | Product catalog: categories, listing, filters, detail, media, stock display | Phases 4, 5, 6 | Listing and detail work; draft products hidden; tests pass |
| 8 | E-commerce: cart, server repricing, hosted checkout, orders, webhooks, confirmation mail | Phases 4, 7 | Test-mode purchase completes end to end; duplicate webhook is ignored |
| 9 | QR instructions: batches, instruction versions, public page, QR generation, printable sheet | Phases 4, 7 | A real code resolves to correct content; unknown code gives a safe 404 |
| 10 | Customer account, reorder, subscriptions: orders list, addresses, reorder, pause/skip/cancel | Phases 5, 8 | Reorder and each subscription action update state and provider records |
| 11 | Customer support: tickets, threads, attachments, safety complaints, agent queue | Phases 5, 8 | Customer and agent exchange messages; safety ticket cannot be closed by an agent |
| 12 | Admin panel: users and roles, products and content, orders, audit log | Phases 5, 7, 11 | Admin changes are audited; non-admin receives 403 |
| 13 | Analytics and feedback: event capture, dashboards, moderated feedback | Phases 6–12 | Events recorded only with consent; dashboards match seeded data |
| 14 | Security hardening: headers, CSP, rate limits, upload checks, dependency audit, secrets review | All feature phases | Security checklist signed off; no high-severity findings open |
| 15 | Testing: unit, integration, end-to-end journeys, accessibility checks | All feature phases | Critical journeys pass; results recorded with real output |
| 16 | Performance and deployment: budgets, caching, Docker, environment setup, backups | Phases 14, 15 | Production build runs; measured load times recorded; deploy steps documented |
| 17 | Final audit and handover: requirement traceability, known issues, runbook, handover checklist | Phase 16 | Traceability complete; runbook written; open items listed |

## Implementation order and parallel work

- Phases 3 to 5 are strictly sequential. Everything else depends on them.
- After Phase 8, the customer area (10) and support (11) can proceed in either order, but both need Phase 5.
- Analytics (13) needs at least the public site and catalog, so it comes late.
- Security (14) is a review phase, not a first attempt at security. Controls are built into each earlier phase and verified here.

## Critical path

`3 → 4 → 5 → 6 → 7 → 8 → 10 → 11 → 12 → 14 → 15 → 16 → 17`

The QR module (9) can run in parallel with 8 or 10. It has no dependency on payments.

## Dependencies outside software

| Item | Needed by | Owner |
| --- | --- | --- |
| Approved product names, sizes, prices | Phase 7 | Business |
| Approved preparation instructions and safety notice per product | Phase 9 | Product and QA/Regulatory |
| Batch code format and label data | Phase 9 | Operations |
| Stripe test account; later live onboarding | Phase 8 | Business |
| Verified email domain | Phase 8 | Business |
| Shipping rates and policy | Phase 8 | Business |
| Legal policy pages | Phase 6 | Business and legal |
| Brand assets: logo, palette, typefaces | Phase 3 | Business |

## Definition of done for every phase

1. Code builds with no type errors.
2. The checks for that phase run and pass, and the real output is reported.
3. No secret is committed.
4. `PROJECT_PROGRESS.md` and `CHANGELOG.md` are updated.
5. Known issues are listed, not hidden.
6. The next phase is named and not started.
