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

No other service is connected either. `pnpm dev` shows sample records from the designs. Ama Serwaa has a full history and most others have empty profiles. Changes last until the page is refreshed.

Agent bot > Test chat gives scripted answers from `src/agent-bot/demo-replies.ts` and changes no records.

### Mock customer phone

Chat > Open customer phone (or the phone icon in the toolbar) shows a mock WhatsApp phone beside the back office, so one person can try both sides of a chat. Nothing is sent to WhatsApp.

- You are Akosua Badu, a sample customer. Your chat shows in Chat as you write.
- The bot gives the same scripted answers as in Test chat, but complaints, appointments and card requests are really added to the sample records. Approving or rejecting a card request sends a message to the phone.
- Ask for a person, then open the chat and choose "Take over chat". Your staff replies arrive on the phone. "Hand back to bot" starts the bot again.
- "Start again" ends the chat and keeps it in the contact's history.

The phone is `src/pages/chat/customer-phone.tsx` and what it does is in `src/chat/mock-customer.ts`. It needs the sample data, so production builds leave it out.

Production builds leave all sample data out and show "could not be loaded" until each service is connected. Every section has one file to replace, `src/<section>/<section>-api.ts`, and its `types.ts` says what the service must do:

| Section                    | Service           |
| -------------------------- | ----------------- |
| Dashboard                  | `dashboardApi`    |
| Chat and escalations       | `chatApi`         |
| Customers                  | `customersApi`    |
| Complaints                 | `complaintsApi`   |
| Appointments               | `appointmentsApi` |
| Card requests              | `cardRequestsApi` |
| Agent bot                  | `agentBotApi`     |
| Products                   | `productsApi`     |
| Branches                   | `branchesApi`     |
| Settings and working hours | `settingsApi`     |
| Knowledge base             | `knowledgeApi`    |

Things the services or later work must settle:

- Importing products and branches only hands the file over. The file layout is not decided.
- Currency and time zone are saved, but amounts still show in dollars and times are not converted.
- The language choice is saved, but nothing is translated yet.
- Branch locations are typed as coordinates. The map in the designs needs a map provider.
- Open chats only update by themselves for the mock phone. A real service needs a way to announce new messages.
- Any member of staff can take over a chat, and the portal does not say who did.
- WhatsApp only takes free-form replies within 24 hours of the customer's last message. The portal does not check this.

## Deploy

`vercel.json` sends every address to the app, so links and refreshes work. To deploy a demo with the demo log in and sample data, set the environment variable `VITE_DEMO` to `true` for the build. Never set it where real services are connected.

## Design

[docs/design-style-guide.md](docs/design-style-guide.md) sets the look. It follows the Inlaks retail banking concept.

## Where things are

- `src/index.css`: design tokens for the light and dark themes
- `src/components/ui`: shadcn/ui components
- `src/components/typography`: headings and text
- `src/components/shared`: tables, search, filters, loading, error and empty states, status badges, banners, form fields, logo, avatars
- `src/components/layout`: sidebar, toolbar, `PortalPage` and the log in layout
- `src/auth`: session and route guards
- `src/customers`, `src/chat`, `src/branches` and so on: types, service and queries for each section (`src/knowledge` is the knowledge base in Settings)
- `src/pages`: one file per screen
