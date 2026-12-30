# WhatsApp Banking Back Office

Admin portal front end. Read [README.md](README.md) to run it and find your way around.

## Working rules

- Use pnpm, not npm. In scripts, set `CI=true`.
- [docs/design-style-guide.md](docs/design-style-guide.md) decides how things look. The design canvas decides screens, fields, wording and flows. Ask for the canvas link if you need it.
- shadcn/ui here is the Base UI version: use `render={<X />}`, not `asChild`.
- Use design tokens, never hex colours. Navy is for actions. Red is only a highlight.
- Before finishing, run `pnpm build`, `pnpm lint` and `pnpm exec prettier --check src`. Lint has two known errors in shadcn code (`carousel.tsx`, `use-mobile.ts`).
- Check new screens in both themes, at phone width and with the keyboard.

## How a section is built

Follow Customers and Complaints:

- `src/<section>/`: `types.ts`, `<section>-api.ts`, `demo-<section>.ts` (sample data from the canvas) and `use-<section>.ts` (queries, saves and toasts).
- `src/pages/<section>/`: the pages. Add the route in `src/App.tsx`.
- Sample data is used only when `isDemo` is true. Otherwise the service refuses, so pages show "could not be loaded".
- Reuse what is in `src/components/shared`. Lists: `PagedTable`, `useListParams`, `FilterSelect`, `FilterTabs`, `SearchField`. Forms: `FormCard`, `TextField`, `SelectField`, `PhoneField`, `SwitchField`, `FileDrop`. Record pages: `DetailsCard`, `KeyValue`, `RecordState`. Icons and people: `IconTile`, `SectionHeader`, `PersonCell`. Also `SectionTabs`, `ConfirmDialog`, `IconButton`, `KpiCard`.
- Search text stays out of the address, because it can hold names and phone numbers.
- Leave out the canvas's bulk checkboxes: no bulk action exists.
- Dates look like `10 Dec 2026, 15:36`.

## Progress

Every section in the canvas is built, on sample data.

Not connected yet: every service, listed in [README.md](README.md).
