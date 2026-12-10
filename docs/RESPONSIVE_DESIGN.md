# Responsive Design — Phase 3

## 1. Breakpoints

Tailwind defaults, used consistently:

| Name | Width | Main change |
| --- | --- | --- |
| base | 0–639 | Single column, horizontal scroll strips, stacked cards |
| `sm` | 640 | Two-column card grids, visible announcement bar, search field pair |
| `md` | 768 | Three-step grid, wider type |
| `lg` | 1024 | Desktop header nav, 2-column hero, customer sidebar, staff sidebar |
| `xl` | 1280 | Three-column product grid, four-column stat rows |

## 2. Patterns by surface

**Public site.** Mobile-first. The header keeps the logo, search, bag and menu
button; the desktop nav appears at `lg`. The search panel and mobile menu open
inline under the header, so focus order stays natural. Product grids move from
1 to 2 to 3 columns. The hero is stacked on mobile, with the image after the text.

**Customer area.** Desktop: 240px sticky sidebar plus content. Mobile: the same
links as a horizontal scroll strip with `overflow-x: auto`, not a shrunken
sidebar. Content columns inside use `min-w-0` so a wide child cannot stretch the
grid.

**Staff areas.** Desktop: 256px fixed sidebar plus content. Mobile: the sidebar
becomes an off-canvas panel with an overlay, opened by a menu button. Tables sit
in a horizontal scroll container with a minimum width, so columns stay readable
instead of compressing.

**Tables.** `Table` wrapper scrolls horizontally and keeps `min-width` per table
(34–46rem). No table uses `display: none` on mobile, so a screen reader still
reads the full row.

**Preparation page (Phase 9).** Not built yet. The rule is recorded here: large
type, one step per screen section, no horizontal scroll.

## 3. Measurements taken

Checked in the local browser against the dev server.

| View | Width | Result |
| --- | --- | --- |
| Desktop home | 1440px | Desktop nav visible, 5 images, 0 broken, no horizontal overflow |
| Desktop admin | 1440px | Sidebar 256px, main present, no overflow |
| Mobile account | 390px | Nav strip scrolls horizontally, no page overflow |
| Mobile orders | 390px | 3 tabs, table scrolls inside its container, no page overflow |
| Mobile QA batches | 390px | Off-canvas sidebar closed at x=0, no overflow |

## 4. Defect found and fixed

The customer account nav expanded its grid column to 780px at 390px viewport, so
the page scrolled sideways. Cause: the grid item had default `min-width: auto`
and the horizontally scrolling list pushed the track wider. Fix: `min-w-0` and
`max-w-full` on the nav, and `w-full max-w-full` on the list. Re-measured:
`scrollWidth` 375 at a 390 viewport, no overflow.

## 5. Hard rules for later phases

1. Never hide a control on mobile without an accessible alternative.
2. Never let a table push the page sideways; scroll the container only.
3. Test at 390, 768, 1024 and 1440 before a phase is called complete.
4. Tap targets stay at least 44 × 44px.
5. No fixed pixel widths above 320px on a layout container.

## 6. Not yet verified

- Real mobile browsers (iOS Safari, Android Chrome). Only the packaged Chromium
  was used.
- Landscape phone at 844 × 390.
- Zoom at 200% and 400%.
- An independent assistive-technology pass.
