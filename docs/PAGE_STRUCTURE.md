# Page Structure — Phase 3

Every route below was requested in Phase 3, Task 6. Each one renders and returns
HTTP 200 (checked with `curl` against the dev server). "State" says what the page
really is, so no page claims to work when it does not.

Legend: **Static** = finished layout content. **Empty** = real UI with an empty
state because no data exists. **Inactive** = controls are disabled and say why.

## Public site — `(marketing)` route group

| Route | State | Content |
| --- | --- | --- |
| `/` | Static | Hero, three steps, featured products, starter kit, refill benefits, sustainability, safety, FAQ, CTA |
| `/how-it-works` | Static | Three-step story, details accordion, safety alert |
| `/products` | Static + Empty | Filters, search, sort, grid, empty result state |
| `/products/[slug]` | Static | Gallery, purchase panel (inactive CTA), 4 tabs, related products. 6 slugs pre-rendered |
| `/starter-kits` | Static | Listing filtered to starter kits |
| `/refills` | Static | Listing filtered to refills |
| `/bundles` | Static | Listing filtered to bundles |
| `/ingredients-and-safety` | Static | Disclosure policy, what is absent, where instructions live, report panel |
| `/sustainability` | Static | Evidence principles, what will be measured, no-certification notice |
| `/faqs` | Static | Three accordion groups |
| `/support` | Static | Four topic cards, contact CTA, connection notice |
| `/contact` | Static + Inactive | Validated form that states nothing was sent |
| `/legal/privacy` | Static draft | 8 sections, draft banner, bracketed placeholders |
| `/legal/terms` | Static draft | 9 sections |
| `/legal/accessibility` | Static draft | WCAG 2.2 AA target, known limits |
| `/legal/shipping-returns` | Static draft | 6 sections |
| `/no-such-page` | 404 | Global not-found page returns 404 |

Layout: `SiteHeader`, `<main id="main">`, `SiteFooter`, skip link.

## Customer area — `(customer)` route group

| Route | State | Content |
| --- | --- | --- |
| `/account` | Empty | Three zero counters, quick links |
| `/account/orders` | Empty | Three tabs, labelled sample table |
| `/account/orders/[id]` | Empty | Order detail frame, planned fields |
| `/account/subscriptions` | Empty | Empty state, three planned controls |
| `/account/addresses` | Empty | Empty state, address handling rules |
| `/account/support` | Empty | Empty state, labelled example thread |
| `/account/support/[id]` | Empty | Thread layout, disabled reply box |
| `/account/feedback` | Empty | Empty state, sample rating row |
| `/account/profile` | Inactive | Disabled details, security and data panels |

Layout: `CustomerShell` with a 240px sticky sidebar on desktop and a horizontal
scroll strip on mobile. No authentication is applied yet; Phase 5 adds the guard.

## Staff areas — `(staff)` route group

| Route | Area | State |
| --- | --- | --- |
| `/admin` | Admin | Empty, dash values, attention list |
| `/admin/users` | Admin | Inactive, role reference table |
| `/admin/store` | Admin | Inactive, settings form |
| `/admin/integrations` | Admin | Static, 5 integrations with real status |
| `/admin/audit` | Admin | Empty, column format |
| `/support-desk` | Support Agent | Empty, queue summary |
| `/support-desk/tickets` | Support Agent | Empty, four tabs |
| `/content-studio` | Content Manager | Static, real catalog snapshot |
| `/content-studio/products` | Content Manager | Static, 6 placeholder products |
| `/content-studio/content` | Content Manager | Static, 9-route inventory |
| `/qa` | QA/Regulatory | Empty, approval queue |
| `/qa/batches` | QA/Regulatory | Empty, field reference |
| `/qa/complaints` | QA/Regulatory | Empty, fixed category list |

Each area has its own layout file that passes a different `area` to
`StaffShell`, so the sidebar, role label and menu groups differ. Permission
filtering is **not** applied yet.

## Deliberate omissions

| Route from Phase 2 | Why it is not built |
| --- | --- |
| `/p/[publicCode]` QR page | Phase 9. A QR page without approved batch content would show invented instructions |
| `/api/*` | Phase 4 onward. No endpoint exists |
| Sign-in, sign-up, reset | Phase 5 |
| Checkout and cart pages | Phase 8 |

## Navigation map

- Header: Shop, How it works, Starter kits, Refills, Sustainability, Ingredients and safety, search, account, bag.
- Footer: Shop (4), Learn (4), Support (4), Legal (3).
- Customer sidebar: Overview, Orders, Subscriptions, Addresses, Support tickets, Feedback, Profile.
- Staff sidebar: grouped per area, with links across areas for Admin.
