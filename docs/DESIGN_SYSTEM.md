# Design System — Phase 3

Date: 2026-12-09
Source of truth for tokens: `src/app/globals.css` (`@theme` block, Tailwind CSS v4).

## 1. Brand direction

Premium eco home care: calm, precise, product-led. Large serif headings, generous
white space, warm paper tones and deep green. No gradients beyond a faint radial
wash on the home hero, no decorative animation, no crowded layouts.

The name "Verde Home" and the leaf wordmark are **temporary**. They exist so the
layout can be reviewed. Final brand assets are `PRD-DEPENDENT`.

## 2. Colour tokens

| Token | Value | Use |
| --- | --- | --- |
| `forest-950` | `#0a2118` | Darkest surface, footer, staff sidebar |
| `forest-900` | `#0f2e20` | Primary button, brand block |
| `forest-800` | `#164029` | Hover on primary |
| `forest-700` | `#1e5233` | Icons, eyebrow text |
| `forest-600` | `#2a6b43` | Focus ring, small accents |
| `forest-500` | `#3c8153` | Accent only |
| `forest-400` → `forest-100` | `#5c9c6c` → `#dfeadf` | Tints, borders, chart fills |
| `forest-50` | `#eff5ec` | Soft panel background |
| `sand-50` | `#fbf8f1` | Page background (warm white) |
| `sand-100` | `#f5efe3` | Soft beige panel |
| `sand-200` | `#ebe1cf` | Default border |
| `sand-300` | `#d9cbb2` | Input border |
| `sand-400` | `#c2ad8d` | Disabled marks |
| `ink-900` | `#14201a` | Body text |
| `ink-700` | `#33453b` | Secondary text |
| `ink-500` | `#5b6e62` | Muted text |
| `ink-400` | `#7d8d83` | Captions, placeholders |
| `ink-300`/`200` | `#a3b0a7`/`#c9d2cb` | Icons, dividers |
| `clay-500` | `#b4704a` | Star fill, warm accent |
| `danger-600` | `#a4322c` | Errors, destructive actions |
| `warning-500` | `#b8862f` | Pending states, "design preview" |
| `success-700` | `#1f6b3f` | Confirmed states |
| `info-700` | `#1f4f6b` | Informational states |

Contrast: body text `ink-900` on `sand-50` is above 12:1. Muted `ink-500` on
`sand-50` is above 5:1. White on `forest-900` is above 10:1. `sand-100` text is
never placed on `sand-50` for body copy.

## 3. Typography

| Role | Token | Stack |
| --- | --- | --- |
| Display and headings | `font-display` | Georgia, Iowan Old Style, Palatino, Times New Roman, serif |
| UI and body | `font-sans` | Segoe UI, system-ui, Helvetica Neue, Arial, sans-serif |

System stacks are used on purpose: no network font request, no layout shift and
no licence question during review. A licensed brand face can replace them later
by editing two tokens.

| Size | Token | Line height | Tracking | Use |
| --- | --- | --- | --- | --- |
| 4.25rem | `text-display-xl` | 1.02 | -0.03em | Home hero on wide screens |
| 3.25rem | `text-display-lg` | 1.05 | -0.025em | Page titles |
| 2.5rem | `text-display-md` | 1.1 | -0.02em | Section titles |
| 1.875rem | `text-display-sm` | 1.2 | -0.015em | Card titles |
| 1rem / 0.95rem | default | 1.6 | 0 | Body |
| 0.72rem | `.eyebrow` | 1.4 | 0.16em, uppercase | Section labels |

Weights: 400 for display type, 500 for UI labels, 600 for emphasis and table
headers. No 700+ display type; it reads as a discount brand.

## 4. Spacing, radius, shadow, motion

Spacing follows the Tailwind 4px scale. Section rhythm: `.section` = 64px mobile,
96px desktop. Card padding: 16–20px mobile, 24–28px desktop.

| Radius | Value | Use |
| --- | --- | --- |
| `rounded-sm` | 8px | Small badges, chips |
| `rounded-md` | 12px | Inputs, small buttons |
| `rounded-lg` | 16px | Buttons, panels |
| `rounded-xl` | 24px | Cards, modals |
| `rounded-2xl` | 32px | Hero media, feature blocks |
| `rounded-full` | pill | Badges, icon buttons |

| Shadow | Use |
| --- | --- |
| `shadow-soft` | Cards at rest |
| `shadow-lift` | Hover, modal, toast, drawer |

Motion: 140ms for colour and border, 220ms for transform, `ease-out-soft`
(`cubic-bezier(.22,.61,.36,1)`). All transitions are disabled under
`prefers-reduced-motion`.

## 5. Layout widths

- Content: 1280px max, 20px gutters on mobile, 32px at `sm`, 40px at `xl`.
- Prose: 65ch maximum.
- Dashboard content: full width inside the shell, 16–32px padding.
- Sidebar: 240px (customer), 256px (staff).

## 6. Usage rules

1. Green is for action and brand. Never use it for body text.
2. One primary button per view. Secondary and outline for everything else.
3. Borders are `sand-200`; use a shadow only on interactive or floating surfaces.
4. Never place a status colour (danger, warning) on a large surface without text.
5. Every number shown must be real or a dash. No decorative statistics.

## 7. What is still open

- Final palette, typefaces and logo from the PRD.
- Photography style: the current images are generated placeholders.
- Dark mode is not built and is not in the MVP scope.
