# UI Component Library — Phase 3

All components are local, typed and dependency-light. `cn()` merges classes.
Client components are marked; everything else renders on the server.

## 1. Primitives — `src/components/ui/`

| Component | File | Client | Key props | Notes |
| --- | --- | --- | --- | --- |
| `Button` | `button.tsx` | no | `variant`, `size`, `loading`, `loadingText`, `leftIcon` | Variants: primary, secondary, outline, text, danger, inverse. Sets `aria-busy` while loading |
| `buttonStyles` | `button.tsx` | no | same options | Style function for `<Link>` so links look like buttons |
| `IconButton` | `button.tsx` | no | `label` | Always requires a text label for screen readers |
| `Field` | `input.tsx` | no | `label`, `hint`, `error`, `optional` | Wires label, hint and error by id |
| `Input` | `input.tsx` | no | native input props | Sets `aria-invalid` and `aria-describedby` |
| `Textarea` | `input.tsx` | no | native props | Same error wiring |
| `Select` | `input.tsx` | no | native props | Custom chevron drawn with a data URL |
| `Checkbox` | `input.tsx` | no | `label`, `error`, `hint` | `accent-forest-700` |
| `Radio` | `input.tsx` | no | `label`, `hint` | Used by the variant picker |
| `FieldError` | `input.tsx` | no | `message` | `role="alert"`, icon plus text |
| `Badge` | `badge.tsx` | no | `tone` | 7 tones |
| `Alert` | `alert.tsx` | no | `tone`, `title` | `role=status` for warning/info, `alert` for danger |
| `Card`, `CardHeader`, `CardBody`, `CardFooter` | `card.tsx` | no | — | Surface with optional action slot |
| `Skeleton` | `feedback.tsx` | no | `rounded` | Decorative, `aria-hidden` |
| `EmptyState` | `feedback.tsx` | no | `icon`, `title`, `description`, `action` | Used instead of fake data |
| `ErrorState` | `feedback.tsx` | no | `title`, `description`, `action` | `role="alert"` |
| `Breadcrumb` | `breadcrumb.tsx` | no | `items` | `aria-current="page"` on the last item |
| `Pagination` | `pagination.tsx` | no | `page`, `totalPages`, `buildHref` | Link based, gaps collapsed |
| `Tabs` | `tabs.tsx` | **yes** | `items`, `defaultTab` | Arrow/Home/End keys, all panels stay mounted |
| `Accordion` | `accordion.tsx` | no | `items`, `defaultOpenId` | Native `<details>`; works without JS |
| `Modal` | `modal.tsx` | **yes** | `open`, `onClose`, `title`, `footer` | Native `<dialog>`; focus trap and Escape from the browser |
| `ToastProvider`, `useToast` | `toast.tsx` | **yes** | `{title, description, tone}` | `aria-live="polite"`, auto-dismiss 5s, manual close |
| `Rating` | `rating.tsx` | no | `value`, `count` | Says "No reviews yet" when count is 0 |
| `Table`, `Th`, `Td` | `table.tsx` | no | `caption`, `minWidth`, `colSpan` | Scrolls horizontally, keeps a screen-reader caption |

## 2. Product components — `src/components/product/`

| Component | Client | Purpose | Notes |
| --- | --- | --- | --- |
| `ProductCard` | no | Card with image, badge, price from, rating | Stretched link; `focus-visible` ring on the card |
| `ProductGallery` | **yes** | Main image plus thumbnails | `aria-pressed` on thumbnails, `next/image` sizes |
| `QuantitySelector` | **yes** | Minus and plus control | Clamped 1–10, `aria-live` value |
| `PurchasePanel` | **yes** | Variant picker, quantity, price, CTA | CTA reveals an honest "cart not available" alert. No fake add-to-cart |
| `ProductListing` | **yes** | Filter, search, sort, grid | Operates on the placeholder catalog; empty state when nothing matches |

## 3. Layout components — `src/components/layout/`

| Component | Client | Purpose |
| --- | --- | --- |
| `Logo` | no | Wordmark and leaf mark, light and dark |
| `SiteHeader` | **yes** | Announcement bar, desktop nav, mobile menu, search panel, cart button |
| `CartDrawer` | **yes** | Right-hand `<dialog>` with an empty state |
| `SiteFooter` | no | Four link columns, brand block, placeholder disclaimer |
| `CustomerShell` | **yes** | Account sidebar; horizontal scroll strip on mobile |
| `StaffShell` | **yes** | Dashboard chrome with role label, grouped nav, profile menu, mobile drawer |
| `PageHeader` | no | Title, description, optional action |

## 4. Section components — `src/components/sections/`

| Component | Purpose |
| --- | --- |
| `SectionHeading` | Eyebrow, title, description, optional action, left or centre |
| `PlaceholderNote` | The standard "design preview" notice |
| `LegalPage` | Draft banner, on-page nav, numbered sections with anchors |

## 5. Admin components — `src/components/admin/`

| Component | Purpose |
| --- | --- |
| `StatCard` | Label, value, hint, icon. Used with `—` when no data exists |

## 6. Accessibility rules the components enforce

- Every icon-only control has `aria-label`.
- Errors are linked with `aria-describedby` and announced with `role="alert"`.
- Dialogs use the native element, so focus is trapped and returned on close.
- Tabs use `role="tablist"`, roving `tabIndex` and arrow keys.
- Accordions are native `<details>`, so keyboard and screen-reader behaviour is
  the platform default.
- Loading buttons keep their label and set `aria-busy`.

## 7. Gaps to close later

- A combobox for search suggestions (Phase 7).
- A data-table with sorting and column visibility for admin lists (Phase 12).
- A file upload control with progress and type checks (Phase 11).
