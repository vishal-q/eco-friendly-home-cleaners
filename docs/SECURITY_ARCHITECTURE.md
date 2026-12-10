# Security Architecture — Phase 2, Task 11

Principle: least privilege, deny by default, verify on the server.

## 1. Authentication

| Actor | Method | MFA |
| --- | --- | --- |
| Customer | Email and password, optional magic link if added later | Optional TOTP |
| Support Agent | Email and password | **Required** TOTP |
| Product/Content Manager | Email and password | **Required** TOTP |
| QA/Regulatory | Email and password | **Required** TOTP |
| Admin | Email and password | **Required** TOTP, step-up for sensitive actions |

- Passwords: Argon2id, memory 64 MB, iterations 3, parallelism 4. Minimum 12 characters. A breached-password check is optional at MVP.
- Email verification is required before the first order.
- Account lockout after 5 failed attempts in 15 minutes, with exponential backoff.
- Sessions: database-backed, `HttpOnly`, `Secure`, `SameSite=Lax`, 30-day idle expiry, 8-hour absolute expiry for staff.
- Session revocation: changing a password or role invalidates all other sessions at once.
- Staff accounts are created by an Admin. There is no public staff sign-up.

## 2. Authorization

- Role check on every server action and route handler. Hiding a button is not a control.
- Ownership check on every customer record read or write.
- Cross-tenant style leaks are prevented by always filtering with `userId` in the query, not after fetch.
- Admin cannot silently change their own role. Another Admin must approve.
- QA/Regulatory can read audit logs and sign off safety items. It cannot change prices, roles or payments.

## 3. Protected APIs

| Control | Rule |
| --- | --- |
| CSRF | Same-site cookies plus an origin check on all state-changing requests |
| Rate limiting | Per IP and per account on auth, QR and public write routes |
| Body size | 100 KB JSON default; uploads use signed targets |
| Input | Zod validation, allow-listed sort and filter fields |
| Output | Field-level shaping. No Prisma object returned directly |
| IDOR | Ownership filter inside the query |

## 4. Secrets management

- Secrets live in environment variables only. Never in the repository, never in client bundles.
- `.env.example` lists variable **names** with placeholder text. `.env*` is git-ignored.
- Only `NEXT_PUBLIC_*` values may reach the browser, and they hold no secrets.
- Production keys are stored in the hosting provider's secret store.
- Rotation plan: payment and email keys quarterly, or at once after any suspected leak.

## 5. Payment security

- No card data touches our servers. Hosted checkout only.
- Prices are recalculated on the server before a session is created.
- The order is created as `PENDING` and only becomes `PAID` after a verified webhook.
- Webhook handling: raw body, signature check, stored event id, idempotent processing, `5xx` on transient failure so the provider retries.
- Refunds are Admin-only and audited. The MVP will not auto-refund.

## 6. File upload security

- Allow-list: PDF, PNG, JPEG, WebP. Maximum 5 MB per file, 3 files per message.
- Files are checked by content, not only by extension.
- Stored with random keys outside the web root.
- Served through an authorised route with `Content-Disposition: attachment` and `X-Content-Type-Options: nosniff`.
- Images are re-encoded. EXIF, including GPS location, is stripped.
- Uploaded files are never executed or rendered as HTML.

## 7. Audit logging

Logged events: sign-in success and failure, role change, account suspend, product publish, price change, batch creation, safety sign-off, refund, ticket reassignment, data export, account deletion request.

Each row holds: actor id, action, entity type and id, before and after summary, IP, user agent, timestamp, request id. Audit rows are append-only. No staff role can edit or delete them.

## 8. Privacy and consent

- Cookie banner with three choices: essential only, analytics, marketing. The default is essential only.
- Analytics runs only after consent. IP addresses are truncated before storage.
- Privacy policy, terms and returns pages are required before public launch. Content is `PRD-DEPENDENT` and must be reviewed by the business.
- Data subject requests: export and deletion are supported through the account area and the admin panel, with an audit trail. Deletion is a soft delete for records that tax law requires us to keep.
- Data minimisation: no date of birth, no payment details, no marketing profile for customers who did not opt in.

## 9. Application hardening

- Strict Content Security Policy with nonces, `frame-ancestors 'none'`.
- Security headers: HSTS, `X-Content-Type-Options`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` limited to camera for QR scanning.
- Dependencies: lockfile committed, `npm audit` in CI, Dependabot-style updates reviewed monthly.
- Error responses never include stack traces, SQL or provider messages.
- No secrets, tokens or personal data in logs.

## 10. Abuse cases considered

| Abuse | Control |
| --- | --- |
| Enumeration of QR codes | Random 10-character codes, rate limit, no sequential ids |
| Fake reviews | Feedback only from a paid order |
| Ticket spam | Rate limit, email verification, attachment caps |
| Credential stuffing | Lockout, generic errors, TOTP on staff |
| Price tampering | Server-side repricing |
| Webhook forgery | Signature verification with the raw body |
| Privilege escalation | Server-side role check plus step-up MFA |
| Support agent reading unrelated customers | Access is logged and scoped to assigned tickets |

## 11. Role and permission matrix (basis for Phase 5)

The Phase 1 roles document is missing. This matrix is proposed from the role list in the project brief and is `PRD-DEPENDENT`.

| Capability | Visitor | Customer | Support Agent | Content Manager | QA/Regulatory | Admin |
| --- | --- | --- | --- | --- | --- | --- |
| Browse public pages and catalog | yes | yes | yes | yes | yes | yes |
| Prepare a product from a QR code | yes | yes | yes | yes | yes | yes |
| Buy, reorder, manage own subscription | no | yes | no | no | no | yes |
| Open and reply to own tickets | no | yes | no | no | no | yes |
| Submit product feedback | no | yes, paid order only | no | no | no | yes |
| View the ticket queue | no | no | yes, own queue | no | no | yes, all |
| Assign and update tickets | no | no | yes | no | no | yes |
| Close a safety-flagged ticket | no | no | **no** | no | yes | yes |
| Create and edit products, prices, content, FAQ | no | no | no | yes | no | yes |
| Create batch codes and instruction versions | no | no | no | yes | yes | yes |
| Sign off batch content as safe and compliant | no | no | no | **no** | yes | yes |
| View audit log | no | no | no | no | yes, read-only | yes |
| Manage users and roles | no | no | no | no | no | yes, with step-up |
| Issue refunds | no | no | no | no | no | yes, with step-up |
| Export customer data | no | own data | no | no | no | yes |

Rules that follow from the matrix:

- QA/Regulatory is an approval role. It can block a publish, but it does not edit content.
- Content Manager can draft and publish product content, but a batch safety sign-off needs QA/Regulatory.
- Support Agent has no catalog write access and no refund access.
- Admin is the only role that can change roles, and it cannot change its own role.

## 12. Items that need business or legal input

1. Trading country, which sets tax, invoicing and retention rules.
2. Legal review of the safety notice and complaint wording.
3. Confirmation of the retention periods.
4. A named data protection contact for the privacy policy.
