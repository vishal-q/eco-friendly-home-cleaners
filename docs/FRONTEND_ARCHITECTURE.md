# Frontend Architecture — updated for Phase 3

Stack as built: Next.js 15 (App Router), React 19, TypeScript strict, Tailwind CSS
v4, `lucide-react` icons, `clsx` + `tailwind-merge`, `sharp` for image
optimisation.

## 1. What exists now

```
src/
  app/
    layout.tsx                 html shell, metadata, ToastProvider
    globals.css                design tokens (@theme) and base styles
    not-found.tsx              global 404
    (marketing)/               public site + its layout
    (customer)/                account area + CustomerShell layout
    (staff)/                   four staff areas, one layout each
  components/
    ui/                        18 primitives
    layout/                    header, footer, shells, logo, page header
    product/                   card, gallery, listing, purchase panel, quantity
    sections/                  headings, placeholder note, legal renderer
    admin/                     stat card
    forms/                     contact form
  lib/
    utils.ts                   cn(), formatPrice()
    catalog.ts                 placeholder products and notices
    staff-nav.ts               staff menu config per area
  styles: tokens live in globals.css
public/images/                 4 generated placeholder photographs
```

## 2. Server and client split

Server by default. Client Components exist only where a browser API or state is
needed:

| Client component | Reason |
| --- | --- |
| `SiteHeader` | Menu, search panel and cart state, active link |
| `CartDrawer` | `<dialog>` open and close |
| `CustomerShell`, `StaffShell` | Active link, mobile drawer |
| `ProductListing` | Filter, search, sort state |
| `ProductGallery` | Selected image |
| `PurchasePanel`, `QuantitySelector` | Variant and quantity state |
| `Tabs`, `Modal`, `ToastProvider` | Interaction |
| `ContactForm` | Client-side validation |

Everything else, including all pages, renders on the server. The build output
confirms it: 34 routes are static or prerendered; only `/products` (searchParams)
and the two dynamic detail routes are server-rendered on demand.

## 3. Routing

Route groups carry the layout, not the URL:

- `(marketing)` → `/`, `/products`, `/how-it-works`, `/support`, `/legal/*`.
- `(customer)` → `/account/*`.
- `(staff)` → `/admin/*`, `/support-desk/*`, `/content-studio/*`, `/qa/*`.

Route protection is **not** implemented yet. Phase 5 adds `middleware.ts`, a
server check in each layout and `requireRole()` in every handler. The UI must
never be the only control.

## 4. State

- No global store. Local `useState` for menus, filters and form errors.
- Server data is not cached in a client store; pages read `lib/catalog.ts`
  directly today and will read services in Phase 7.
- The cart badge is a static `0` and the drawer shows an empty state. It becomes
  real in Phase 8.

## 5. Data and types

`src/lib/catalog.ts` exports `Product`, `Variant`, six products, notices and the
three preparation steps. Every product has `placeholder: true` and the UI shows
that state in the badge, the footer and the notice component. Replacing this file
with a service call in Phase 7 requires no page rewrite because pages import the
typed helpers (`getProduct`, `priceFrom`).

## 6. Forms

One pattern for all forms:

1. `label` + `name` on every control, id derived from `name`.
2. Client validation on submit, errors stored in component state.
3. Field errors linked with `aria-describedby`, announced with `role="alert"`.
4. Submit result shown as an `Alert` that states the real outcome.

The contact form is the reference implementation. It validates and then says
explicitly that nothing was sent, because the support API does not exist.

## 7. Images

`next/image` with explicit `sizes` and `fill` inside an aspect-ratio box. Four
generated JPEGs are the only assets. `sharp` is installed so production image
optimisation works.

## 8. Accessibility implementation

- One `h1` per page, ordered headings, semantic landmarks.
- Skip link in the marketing, customer and staff layouts.
- Focus ring defined once in `globals.css` (2px forest, 2px offset) and reinforced
  per component.
- Native `<details>` for accordions, native `<dialog>` for modals, so keyboard
  and focus behaviour comes from the browser.
- `prefers-reduced-motion` disables transitions.
- Contrast checked against the token table in `DESIGN_SYSTEM.md`.

## 9. Known deviations from the Phase 2 plan

| Plan | Built | Reason |
| --- | --- | --- |
| `middleware.ts` in Phase 3 | Not built | No auth until Phase 5; an empty guard would be misleading |
| Sidebar with icon nav per role | Nav config per area, unfiltered | Role filtering needs real sessions |
| Fonts via `next/font` | System stacks | Avoids a network dependency and layout shift before brand fonts are chosen |
| Separate `components/sections` per page | Shared heading and legal renderer | Less duplication |

## 10. Next frontend work

- Phase 5: auth pages, session-aware header, role-aware menus, protected layouts.
- Phase 7: product service, server-side filtering, pagination wired to real data.
- Phase 8: cart state, checkout hand-off, order pages.
- Phase 9: QR preparation page with batch lookup.
