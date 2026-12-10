# Authentication and RBAC — Phase 5

Session-based authentication. No JWT. Sessions are rows in `sessions`, so
revocation is immediate.

## 1. Endpoints

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| POST | `/api/v1/auth/register` | public, 5/15 min | Create a CUSTOMER |
| POST | `/api/v1/auth/login` | public, 10/15 min | Session cookie |
| POST | `/api/v1/auth/logout` | cookie | Revoke this session |
| GET | `/api/v1/auth/me` | cookie | Profile, roles, permissions |
| GET | `/api/v1/me` | cookie | Own profile |
| PATCH | `/api/v1/me` | cookie | Update own name and phone |
| GET | `/api/v1/me/addresses` | cookie | Own addresses only |
| GET | `/api/v1/orders` | cookie | Own orders; staff may pass `userId` |
| GET | `/api/v1/tickets` | cookie | Own tickets; staff see the queue |
| GET | `/api/v1/admin/users` | ADMIN | List users |
| PATCH | `/api/v1/admin/users/[id]/role` | ADMIN | Change a role; revokes that user's sessions |
| GET | `/api/v1/admin/audit` | ADMIN, QA (read) | Audit log |

## 2. Passwords and sessions

- Argon2id, 19 MiB, 2 passes, 1 lane (`@node-rs/argon2`).
- Minimum 12 characters with a letter and a number. Enforced on the server.
- Session token: 32 random bytes. Only its SHA-256 hash is stored.
- Cookie `eco_session`: `HttpOnly`, `SameSite=Lax`, `Secure` in production,
  30-day expiry.
- Login failures return one message for unknown email, wrong password and a
  suspended account.
- A role change revokes every session of that user.

## 3. Roles

| Role | Access |
| --- | --- |
| `CUSTOMER` | Own profile, addresses, orders, tickets |
| `SUPPORT_AGENT` | Ticket queue, all orders (read), no user or role control |
| `PRODUCT_CONTENT_MANAGER` | Product and content permissions from the seed; no admin access |
| `QA_REGULATORY` | Audit log read, batch and safety approval permissions only |
| `ADMIN` | Users, roles, audit, refunds |

Role names were aligned with the PRD in this phase: `CONTENT_MANAGER` became
`PRODUCT_CONTENT_MANAGER`. The existing row was renamed in the database and the
seed was updated.

## 4. Guards

| Where | Control |
| --- | --- |
| `src/middleware.ts` | Cookie presence on `/account`, `/admin`, `/support-desk`, `/content-studio`, `/qa`; redirects to `/sign-in?next=…`. Not authoritative |
| Page layouts | `requirePageUser` / `requirePageRole` read the session from the database and redirect |
| API handlers | `requireUser`, `requireRole`, `hasRole`; ownership filters use the session id |
| Privilege escalation | An admin cannot change their own role; the role must be one of five fixed names |
| UI | Menus are not a security control; every action is re-checked on the server |

## 5. Frontend

- `/sign-in` and `/sign-up` use the Phase 3 components, with loading, field errors
  and a server error message.
- After sign-in the user lands on the dashboard for their role: `/admin`,
  `/support-desk`, `/content-studio`, `/qa` or `/account`.
- Sign-out is a button in the customer header and the staff profile menu.
- No token or password is stored in browser storage. The session is an HttpOnly
  cookie.
- A customer who opens a staff page is redirected to `/account` (verified).

## 6. MFA status

**Not active.** `mfaEnabled`, `mfaSecretEncrypted` and `requireStaffMfa()` exist.
No secret is generated, no enrolment screen exists, and no screen claims MFA is
on. Phase 14 is the planned place to finish it.

## 7. Test evidence

`npm run test:api` → 29 passed. `npm run test:rbac` → 34 passed. The RBAC script
creates five staff and two customer accounts, runs the checks against the real
API, and deletes them afterwards. No production account is created.

Covered: valid and invalid login, forged cookie, role denial for all four staff
areas, cross-customer order access, admin self-role block, unknown role name,
role change with session revocation, page redirects, and that the password hash
never leaves the API.
