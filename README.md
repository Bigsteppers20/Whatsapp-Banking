# WhatsApp Banking Back Office

Admin portal for the bank's AI chat assistant. React, TypeScript, Vite, Tailwind CSS and shadcn/ui.

## Run it

```bash
pnpm install
pnpm dev
```

`pnpm dev` runs at http://localhost:5180. It has its own port so that browsers do not fill in passwords saved from other local projects.

`pnpm build` makes a production build and `pnpm lint` checks the code.

## Demo log in

No authentication service is connected yet. `pnpm dev` uses a stand-in, and fills these in on the log in page:

- Email: `admin@example.com`
- Password: `demo-password`
- Password reset code: `123456`

A changed password lasts until the page is refreshed. Production builds do not include the demo account (unless `VITE_DEMO` is set, see Deploy) and refuse every log in until `authApi` in `src/auth/auth-api.ts` is connected to the real service.

## Sample data

The customers and complaints services are not connected either. `pnpm dev` shows sample records from the designs. Ama Serwaa has a full history and most others have empty profiles. Changes last until the page is refreshed.

Production builds leave all sample data out and show "could not be loaded" until `customersApi` in `src/customers/customers-api.ts` and `complaintsApi` in `src/complaints/complaints-api.ts` are connected.

## Deploy

`vercel.json` sends every address to the app, so links and refreshes work. To deploy a demo with the demo log in and sample data, set the environment variable `VITE_DEMO` to `true` for the build. Never set it where real services are connected.

## Design

[docs/design-style-guide.md](docs/design-style-guide.md) sets the look. It was written for the Platform ADMIN console, so some files and components it names do not exist here yet.

## Where things are

- `src/index.css`: design tokens for the light and dark themes
- `src/components/ui`: shadcn/ui components
- `src/components/typography`: headings and text
- `src/components/shared`: tables, search, filters, loading, error and empty states, status badges, banners, form fields, logo, avatars
- `src/components/layout`: sidebar, toolbar, `PortalPage` and the log in layout
- `src/auth`: session and route guards
- `src/customers`, `src/complaints`: types, service and queries for each section
- `src/pages`: one file per screen
