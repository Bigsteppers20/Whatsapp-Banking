![Inlaks: own tomorrow.](../src/assets/inlaks-logo-dark.png)

# Platform ADMIN design style guide

This guide records how the console looks and behaves today, as built in `src/`. When the guide and the code disagree, check the code and update the guide.

Related: [colour guide](inlaks-color-guide.html) (swatches and contrast), [development guidelines](../DEVELOPMENT_GUIDELINES.md) (setup and workflow).

## 1. Principles

- **shadcn/ui first.** Compose existing primitives in `src/components/ui/`. Do not add another UI kit or hand-roll a component that shadcn has.
- **Tokens, not hex.** Components use semantic colours (`bg-primary`, `text-muted-foreground`), so light and dark mode work without extra code.
- **Navy acts, red highlights.** Navy is for actions and navigation. Red draws the eye and is used sparingly.
- **Never colour alone.** A status always carries a word, and often an icon.
- **Explain, don't block silently.** A blocked action stays focusable and says why.

## 2. Colour

### Brand

| Colour | Hex | Utility | Use |
|---|---|---|---|
| Inlaks Navy | `#1B4188` | `inlaks-navy-500` | Actions, navigation, headings |
| Inlaks Red | `#ED3237` | `inlaks-red-500` | Accents, large text, icons |
| Accessible red | `#CC2B2F` | `inlaks-red-600` | Red behind a white label, or red text |

### Brand scales

Step 500 is the brand colour. Use them as `bg-inlaks-navy-50`, `text-inlaks-red-600` and so on.

| Step | Navy | Red |
|---|---|---|
| 50 | `#EDF0F5` | `#FEEFEF` |
| 100 | `#DBE1EC` | `#FCDEDF` |
| 200 | `#B6C2D9` | `#F9BDBF` |
| 300 | `#889CC1` | `#F69497` |
| 400 | `#526FA5` | `#F16367` |
| 500 | `#1B4188` | `#ED3237` |
| 600 | `#173875` | `#CC2B2F` |
| 700 | `#132E5F` | `#A62327` |
| 800 | `#0F2349` | `#801B1E` |
| 900 | `#0A1934` | `#5A1315` |

### Semantic tokens

| Token | Light | Dark | Use |
|---|---|---|---|
| `background` | `#F7F8FB` | `#080E1A` | Page |
| `card`, `popover` | `#FFFFFF` | `#0E1626` | Surfaces |
| `foreground` | `#0E1626` | `#E8ECF3` | Body text |
| `muted-foreground` | `#5B6475` | `#8E98AB` | Secondary text |
| `primary` | `#1B4188` | `#8AA4DB` | Primary actions, links |
| `primary-tint` | `#EDF0F5` | `#131F38` | Selected or "on" backgrounds |
| `secondary`, `muted` | `#F1F3F7` | `#151E30` | Quiet fills |
| `border` | `#E3E7EE` | `#232D40` | Dividers, outlines |
| `input` | `#CBD2DE` | `#313C52` | Field borders |
| `ring` | `#526FA5` | `#8AA4DB` | Focus (navy, so it never reads as an error) |
| `lime` | `#ED3237` | `#F16367` | Highlight. It holds Inlaks red despite the name |
| `night` | `#07112A` | `#050A15` | Dark hero panels |
| `sidebar` | `#07112A` | `#050A15` | Navigation, dark in both themes |
| `card-foreground`, `popover-foreground` | `#0E1626` | `#E8ECF3` | Text on surfaces |
| `primary-foreground` | `#FFFFFF` | `#07112A` | Text on primary |
| `primary-strong` | `#132E5F` | `#B6C6E8` | Text on `primary-tint` |
| `secondary-foreground` | `#1A2335` | `#E8ECF3` | Text on quiet fills |
| `accent` | `#EDF0F5` | `#131F38` | Hover and highlighted items |
| `accent-foreground` | `#132E5F` | `#B6C6E8` | Text on `accent` |

### Sidebar tokens

| Token | Light | Dark |
|---|---|---|
| `sidebar-foreground` | `#E8ECF3` | `#E8ECF3` |
| `sidebar-primary` | `#CC2B2F` | `#CC2B2F` |
| `sidebar-primary-foreground` | `#FFFFFF` | `#FFFFFF` |
| `sidebar-accent` | `rgb(237 50 55 / 0.16)` | `rgb(237 50 55 / 0.16)` |
| `sidebar-accent-foreground` | `#FFFFFF` | `#FFFFFF` |
| `sidebar-border` | `rgb(255 255 255 / 0.08)` | `rgb(255 255 255 / 0.08)` |
| `sidebar-ring` | `#889CC1` | `#8AA4DB` |

### Glows

| Token | Light | Dark |
|---|---|---|
| `glow-highlight` | `rgb(237 50 55 / 0.22)` | `rgb(241 99 103 / 0.20)` |
| `glow-primary` | `rgb(27 65 136 / 0.55)` | `rgb(27 65 136 / 0.50)` |

### Retail shell (not currently used)

`.retail-shell` swaps in a light sidebar.

| Token | Light | Dark |
|---|---|---|
| `sidebar` | `#E9EDF4` | `#080E1A` |
| `sidebar-foreground` | `#333B4A` | `#B8C0CE` |
| `sidebar-primary` | `#1B4188` | `#1B4188` |
| `sidebar-primary-foreground` | `#FFFFFF` | `#FFFFFF` |
| `sidebar-accent` | `#FFFFFF` | `#0E1626` |
| `sidebar-accent-foreground` | `#0E1626` | `#E8ECF3` |
| `sidebar-border` | transparent | transparent |
| `sidebar-ring` | `#526FA5` | `#526FA5` |

### Avatar tones

Used only by `PersonAvatar`.

| Tone | Background | Text |
|---|---|---|
| `a1` | `#D8C3B4` | `#4A3426` |
| `a2` | `#C9D8C2` | `#2E4426` |
| `a3` | `#B9CFD9` | `#1F3A47` |
| `a4` | `#E2C1AE` | `#5A3220` |
| `a5` | `#C2CCC6` | `#2B3A31` |
| `a6` | `#B5C8C2` | `#1F3B33` |

### Status

Each cell is text / background.

| Tone | Meaning | Light | Dark |
|---|---|---|---|
| `ok` | Passed, live, healthy | `#0F766E` / `#E6F4F1` | `#4FD1B8` / `#0F2E28` |
| `warn` | Waiting, needs attention | `#8A5A00` / `#FDF4E3` | `#F2C27A` / `#33260F` |
| `bad` | Failed, blocked, destructive | `#B42318` / `#FDECEA` | `#FF8A80` / `#3D1A18` |
| `info` | Neutral information | `#1D5FD1` / `#E8F0FD` | `#8DB4FF` / `#132542` |
| `brand` | Platform-specific emphasis | `#132E5F` / `#EDF0F5` | `#B6C6E8` / `#131F38` |
| `neutral` | No judgement | `#1A2335` / `#F1F3F7` | `#E8ECF3` / `#151E30` |

Two related tokens: `warning-strong` is `#E8890C` in both themes (the dashed border on open decisions), and `success-foreground` is `#FFFFFF` light, `#011B0C` dark.

Use `StatusBadge tone="…"` and `Banner tone="…"` from [status.tsx](../src/components/shared/status.tsx). Do not build tinted pills by hand.

### Charts

Use in order.

| Token | Light | Dark |
|---|---|---|
| `chart-1` | `#1B4188` | `#8AA4DB` |
| `chart-2` | `#ED3237` | `#F16367` |
| `chart-3` | `#AAB3C2` | `#4A5468` |
| `chart-4` | `#1A2335` | `#E8ECF3` |
| `chart-5` | `#526FA5` | `#526FA5` |

### Contrast (WCAG 2.1 AA, light)

- Navy on white is 9.73:1 and works for any text.
- Red 500 on white is 4.11:1: large text and icons only.
- Red 600 on white is 5.32:1 and works for any text.
- Never put red text on navy or navy text on red (2.37:1).

## 3. Typography

| Family | Utility | Use |
|---|---|---|
| Manrope Variable | `font-sans` | Everything by default |
| Instrument Serif | `font-serif` | The sign-in hero headline only |
| JetBrains Mono Variable | `font-mono` | Codes, versions, hashes, ticket numbers, timestamps |

Use the wrappers in [typography](../src/components/typography/index.tsx):

| Component | Classes | Use |
|---|---|---|
| `H1` | `text-4xl font-extrabold tracking-tight` | Page title, one per page |
| `H2` | `text-2xl font-semibold` | Major section |
| `H3` | `text-xl font-semibold` | Subsection, dialog title |
| `H4` | `text-lg font-semibold` | Card title |
| `Lead` | `text-lg` muted | Intro paragraph |
| `P` | `text-base leading-7` | Body |
| `Muted` | `text-sm` muted | Helper text |
| `Eyebrow` | `text-sm font-medium` muted | Label above a page title |

- Nothing below `text-xs` (12px).
- Emphasis is `font-medium`; `<b>` and `<strong>` already render that way.
- Set heading size in the component, not with a `className` at the call site.
- Numbers in KPIs use `tabular-nums`.

## 4. Shape, spacing and depth

The base radius is `--radius: 0.75rem` (12px).

| Element | Radius |
|---|---|
| Buttons, inputs | `rounded-lg` (12px; `sm` and `xs` sizes are tighter) |
| Cards, dialogs, inset panels | `rounded-xl` (about 17px) |
| Badges, toolbar icon buttons | Pill or circle |

| Element | Size |
|---|---|
| Button | `h-9` default, `h-8` `sm`, `h-10` `lg`, `h-7` `xs` |
| Input | `h-9` |
| Card padding | 24px (16px with `size="sm"`) |
| Page sections | `gap-8` |
| Related cards and controls | `gap-4`, `gap-2` |
| Page gutters | `px-4`, `md:px-8`, `lg:px-12` |
| Content width | `max-w-[1440px]`, centred |
| Sidebar | 17rem open, 4rem collapsed |

Depth comes from a hairline ring (`ring-1 ring-foreground/10`), not from shadows. Dialog overlays use a light dim with a slight blur.

## 5. Page layout

Every console page uses `PortalPage` from [platform-layout.tsx](../src/components/layout/platform-layout.tsx). It provides, top to bottom:

1. A sticky toolbar: sidebar toggle, back button, breadcrumbs, signed-in person, theme, notifications, account menu.
2. Eyebrow, `H1` title and a one-sentence subtitle, with page actions on the right.
3. The content column.

The sidebar groups navigation as **Operate**, **Govern** and **Access**. A count badge marks items waiting for action.

### List and detail pattern

See [adapters.tsx](../src/pages/platform/adapters.tsx).

1. A toolbar row with `SearchField` and filter `Tabs`.
2. A `Table` inside `<Card className="py-0">`, with `pl-4` and `pr-4` on the edge cells.
3. Clickable rows: `tabIndex={0}`, Enter opens, the open row is highlighted.
4. Detail opens in a centred `Dialog` with its own URL, so it can be linked and closed with Back.

## 6. Components

| Need | Use |
|---|---|
| Primary action | `Button` (one per view where possible) |
| Secondary action | `Button variant="outline"` |
| Low-emphasis action | `Button variant="ghost"` |
| Destructive action | `AlertDialog` to confirm, with `variant="destructive"` |
| Action not yet allowed | `GuardedButton` with a `reason` |
| Status | `StatusBadge` |
| Inline message | `Banner` |
| Toast | `toast` from Sonner |
| Metric | `KpiCard`; `HeroStat` for the one that leads the row |
| Label and value pair | `KeyValue` |
| Search | `SearchField` with `useSearch` |
| Loading, error, empty | `Loadable`, `EmptyState` |
| Person | `PersonAvatar` (initials on a muted tone) |
| Prototype-only controls | `DemoPanel` |
| Logo | `BrandMark` (`inverted` on dark surfaces) |

## 7. States

Every data screen handles four states:

- **Loading:** `PageSkeleton` for pages, `Spinner` inside the button that was pressed.
- **Error:** `LoadError` with "Try again"; action failures show a toast.
- **Empty:** `EmptyState` with an icon, a title and a way out, such as "Clear filters".
- **Success:** the content, plus a toast that names what changed.

A search with no match keeps the table filled and shows why in a tooltip.

## 8. Icons

- `lucide-react` only, imported one by one.
- 16px (`size-4`) in buttons and inputs; larger elsewhere.
- Icon-only buttons need an `aria-label`.

## 9. Motion and texture

- Motion is short and functional: dialogs fade and zoom in 100ms.
- `draw-in` strokes an icon in (sign-in only).
- `surface-night`, `glow-brand` and `dot-grid` are for hero surfaces (`HeroStat`, sign-in). Keep them off working screens.
- `prefers-reduced-motion` turns off all animation and transitions.

## 10. Themes

Light is the default. The user's choice is saved in the browser and applied as the `.dark` class on `<html>`. Check both themes before merging.

## 11. Writing

- Sentence case for titles, buttons and labels.
- Buttons name the action: "Run contract tests", "Certify this version".
- Confirmations ask a specific question and state the consequence: "Deprecate {name}?", then who is affected.
- Errors and blocks say what to do next: "Every contract test must pass first".

## 12. Accessibility checklist

- Keyboard reaches every action, and focus is visible.
- Every input has a label and an inline error.
- Status is readable without colour.
- Text meets the contrast rules in section 2.
- Changes that only appear visually are announced (`aria-live`).
