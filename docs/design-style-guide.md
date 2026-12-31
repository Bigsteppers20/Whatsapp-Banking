![Inlaks: own tomorrow.](../src/assets/inlaks-logo-dark.png)

# WhatsApp Banking back office design style guide

This guide records how the back office looks and behaves, as built in `src/`. When the guide and the code disagree, check the code and update the guide.

It follows the Inlaks retail banking concept, so the two products look like one family. Every screen should feel calm, precise, trustworthy and spacious. It should never feel playful, flashy, crowded or salesy.

## 1. Principles

- **shadcn/ui first.** Compose existing primitives in `src/components/ui/`. Do not add another UI kit or hand-roll a component that shadcn has.
- **Tokens, not hex.** Components use semantic colours (`bg-primary`, `text-muted-foreground`), so light and dark mode work without extra code.
- **Navy acts, red highlights.** Navy is for actions and navigation. Red draws the eye and is used sparingly.
- **Calm by default.** One main button per task. No decoration after log in: no gradients, glows, mascots or photos.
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
| `bubble` | `#DBE1EC` | `#1A2947` | The bot's messages in a chat |
| `secondary`, `muted` | `#F1F3F7` | `#151E30` | Quiet fills |
| `border` | `#E3E7EE` | `#232D40` | Dividers, outlines |
| `input` | `#CBD2DE` | `#313C52` | Field borders |
| `ring` | `#526FA5` | `#8AA4DB` | Focus (navy, so it never reads as an error) |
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
| `sidebar-muted-foreground` | `#B6C2D9` | `#B6C2D9` |
| `sidebar-primary` | `#CC2B2F` | `#CC2B2F` |
| `sidebar-primary-foreground` | `#FFFFFF` | `#FFFFFF` |
| `sidebar-accent` | `rgb(237 50 55 / 0.16)` | `rgb(237 50 55 / 0.16)` |
| `sidebar-accent-foreground` | `#FFFFFF` | `#FFFFFF` |
| `sidebar-border` | `rgb(255 255 255 / 0.08)` | `rgb(255 255 255 / 0.08)` |
| `sidebar-ring` | `#889CC1` | `#8AA4DB` |

`bg-sidebar-surface` paints the menu and the edge around the page as one surface: the sidebar colour, a little lighter at the top.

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

Use `StatusBadge tone="…"` and `Banner tone="…"` from [status.tsx](../src/components/shared/status.tsx). Do not build tinted pills by hand.

### Tool tiles

Each cell is icon / tile. They tell the bot's tools apart on the Agent bot page and have no meaning. Other icon tiles stay navy.

| Token | Light | Dark |
|---|---|---|
| `tile-blue` | `#1D5FD1` / `#E8F0FD` | `#8DB4FF` / `#132542` |
| `tile-green` | `#0B7A55` / `#E3F6EE` | `#5FD6A4` / `#0F2E23` |
| `tile-orange` | `#B8480A` / `#FDEEE3` | `#FFAB70` / `#3A2212` |
| `tile-violet` | `#5B3FC4` / `#EFEBFC` | `#B9A5FF` / `#251C47` |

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
| Geist Variable | `font-sans` | Everything by default |
| Geist Mono Variable | `font-mono` | References and IDs. Dates, times and phone numbers use `font-sans` with `tabular-nums` |

Use the wrappers in [typography](../src/components/typography/index.tsx):

| Component | Classes | Use |
|---|---|---|
| `H1` | `text-3xl font-semibold tracking-tight` | Page title, one per page |
| `H2` | `text-2xl font-semibold tracking-tight` | Major section |
| `H3` | `text-xl font-semibold tracking-tight` | Subsection, dialog title |
| `H4` | `text-base font-semibold` | Card title |
| `Lead` | `text-lg` muted | Intro paragraph |
| `P` | `text-base leading-7` | Body |
| `Muted` | `text-sm` muted | Helper text |
| `Eyebrow` | `text-xs font-semibold uppercase` muted | Small capitals that name a group, above a page title |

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
| Icon tiles | `rounded-lg` |
| The page panel | `rounded-2xl` |
| Badges, avatars, toolbar icon buttons | Pill or circle |

| Element | Size |
|---|---|
| Button | `h-9` default, `h-8` `sm`, `h-10` `lg`, `h-7` `xs` |
| Input | `h-9` |
| Card padding | 24px (16px with `size="sm"`) |
| Table row | `h-14` |
| Icon tile | `size-9`; `size-14` beside a record's title |
| Page sections | `gap-6` |
| Related cards and controls | `gap-4`, `gap-2` |
| Page gutters | `px-4`, `md:px-8` |
| Content width | `max-w-[1440px]`, centred |
| Sidebar | 16rem open, 4rem collapsed |

Depth comes from a hairline ring (`ring-1 ring-border`) and the faintest shadow (`shadow-xs`), nothing stronger. Dialog overlays use a light dim with a slight blur.

## 5. Page layout

On wide screens the page is a light panel set into the navy of the menu.

Every page uses `PortalPage` from [portal-page.tsx](../src/components/layout/portal-page.tsx). It provides, top to bottom:

1. A sticky toolbar: sidebar toggle, back button, breadcrumbs, signed-in person, theme, notifications, account menu.
2. Eyebrow, `H1` title and a one-sentence subtitle, with page actions on the right. The page of one record has an `IconTile` or avatar beside its title (`media`).
3. The content column.

The sidebar groups navigation as **Operate**, **Govern** and **Access**, named in small capitals. The current page has white text on a red tint; the others are pale navy.

### List and detail pattern

See [complaints.tsx](../src/pages/complaints/complaints.tsx).

1. A toolbar row with `SearchField`, then `FilterSelect` or `FilterTabs`.
2. A `PagedTable`. Column headings are small and quiet. People are shown with `PersonCell`.
3. Clicking a row opens it. A real link in the row does the same from the keyboard.
4. A dialog that opens over the list has its own address, so it can be linked and closed with Back.

## 6. Components

| Need | Use |
|---|---|
| Primary action | `Button` (one per view where possible) |
| Secondary action | `Button variant="outline"` |
| Low-emphasis action | `Button variant="ghost"` |
| Destructive action | `ConfirmDialog` with `isDestructive` |
| Status | `StatusBadge`: a dot and a word |
| Inline message | `Banner` |
| Toast | `toast` from Sonner |
| Metric | `KpiCard` |
| Icon on a pale navy tile | `IconTile` |
| Top of a card | `SectionHeader`: an icon tile and a title, with an optional sentence under the title |
| Label and value pairs | `DetailsCard` with `KeyValue` |
| Form | `FormCard` with `FormSection` |
| Person | `PersonAvatar` (initials on navy tint), `PersonCell` in tables |
| Loading, error, empty | `Loadable`, `EmptyState` |
| Logo | `BrandMark` (`inverted` on dark surfaces) |

In a chat, customers are white, the bot is `bubble`, and staff are solid navy.

The mock customer phone is the one part that does not follow this guide. It looks like WhatsApp, without its logo. The `customer-phone` class in [index.css](../src/index.css) changes the tokens inside it, so its parts still use `bg-card`, `text-primary` and so on. Do not use its greens anywhere else.

## 7. States

Every data screen handles four states:

- **Loading:** `PageSkeleton` for pages, `Spinner` inside the button that was pressed.
- **Error:** `LoadError` with "Try again"; action failures show a toast.
- **Empty:** `EmptyState` with a title and one next step. There are two kinds. Nothing yet: `isAwaiting` draws faint rows behind the icon. No match: a plain icon and "Clear filters".
- **Success:** the content, plus a toast that names what changed.

## 8. Icons

- `lucide-react` only, imported one by one.
- 16px (`size-4`) in buttons and inputs. Elsewhere, put them on an `IconTile`.
- Icon-only buttons need an `aria-label`.

## 9. Motion and texture

- Motion is short and functional: dialogs fade and zoom in 100ms.
- `draw-in` strokes an icon in (sign-in only).
- `fluted-glass` (ribbed navy glass) is for the panel on the log in pages only. Text on it sits on a `glass-card`.
