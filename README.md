# Portola — Settlement Monitoring Dashboard

A settlement monitoring dashboard built with Next.js and shadcn/ui. It displays transactions in a scrollable table with single and batch “Clear Funds” actions, compliance rules for high-value transfers, and a live-feed simulation.

## Features

- **Transaction grid** — 50 mock transactions (ID, client name, amount, status, timestamp) in a scrollable table with status badges (Pending / Cleared / Failed).
- **Clear Funds (single)** — “Clear Funds” on Pending rows; mock API takes ~1.5s; button shows “Processing...” and then status becomes Cleared (or Failed on API error).
- **Compliance** — Rows with amount > $10,000 are highlighted in red; Clear Funds is locked on those unless **Super Admin Override** (toggle in header) is ON.
- **Live feed** — New transactions are simulated every 2 seconds and buffered; a “N new transactions” bar with **Load new** lets you prepend them without shifting the list under the cursor.
- **Batch settlement** — Checkboxes on Pending rows; **Clear Selected** processes all selected concurrently with resilient handling: successes become Cleared, failures become Failed (mock API has ~10% random failure).

## Tech stack

- **Next.js 16** (App Router)
- **React 19**
- **TypeScript**
- **Tailwind CSS v4**
- **shadcn/ui** (Table, Button, Badge, Switch, Checkbox)

## Prerequisites

- **Node.js** 18+ (recommend 20+)
- **npm** (or yarn / pnpm / bun)

## How to run

### 1. Install dependencies

```bash
npm install
```

### 2. Start the development server

```bash
npm run dev
```

The app will be available at [http://localhost:3000](http://localhost:3000). Open it in your browser to use the dashboard.

### 3. Other scripts

- **Build for production:**  
  `npm run build`

- **Run production build:**  
  `npm run start`  
  (run `npm run build` first)

- **Lint:**  
  `npm run lint`

## Project structure

```
portola/
├── app/
│   ├── globals.css      # Global and theme styles
│   ├── layout.tsx       # Root layout and metadata
│   └── page.tsx         # Settlement dashboard (main UI)
├── components/
│   └── ui/              # shadcn components (table, button, badge, switch, checkbox)
├── lib/
│   ├── api.ts           # Mock clearFunds API (1.5s delay, 10% failure)
│   ├── types.ts         # Transaction type
│   ├── mockTransactions.ts  # 50 initial + single new-transaction generator
│   └── utils.ts         # cn() for classNames
├── package.json
├── next.config.ts
├── tsconfig.json
└── README.md
```

## Trade-offs, improvements & decisions

### Trade-offs

- **Single-page component** — The dashboard lives mostly in `app/page.tsx`. That keeps everything in one place and gets the MVP running quickly, but makes the file large and harder to unit-test or reuse in other routes.
- **Client-only state** — Transactions, selection, and override are all in React state. A refresh or new tab loses everything; there is no persistence or real backend.
- **Mock API** — `clearFunds` is a local delay plus 10% random failure. There is no retry UI for Failed rows; the user would have to select and “Clear Selected” again (or a future “Retry” action).

### Areas to improve

- **Structure** — Extract the table, header, “Load new” bar, and batch controls into smaller components and custom hooks (e.g. `useTransactions`, `useSelection`) so logic is testable and reusable.
- **Retry** — Add an explicit “Retry” (or “Clear again”) action for Failed transactions instead of relying on re-selection and batch.
- **Data** — Replace mock data with a real API or DB; add filtering, sorting, and pagination (or virtual scrolling) if the list grows.
- **Resilience** — Error boundaries and loading/empty states; optional toast or inline feedback when batch partially fails.
- **Testing** — Unit tests for `lib/` (mock data, API shape) and integration tests for the dashboard flows.
- **Accessibility** — Keyboard navigation, clearer labels/ARIA where needed, and focus management after batch or “Load new”.

### Decisions worth calling out

- **“Load new” buffer** — New live transactions are buffered and only prepended when the user clicks “Load new”, so the list doesn’t shift under the cursor (Twitter-style). Trade-off: new data isn’t visible until the user opts in.
- **Batch with `Promise.allSettled()`** — All selected items are cleared concurrently; each result is handled independently. Rejected calls set status to **Failed** (not back to Pending) so it’s obvious which ones need attention. We avoid `Promise.all()` so one failure doesn’t cancel the rest.
- **Optimistic batch update** — On “Clear Selected”, all selected rows are set to Cleared immediately; then any rejected API calls revert those rows to Failed. The UI feels fast; only failures are corrected after the fact.
- **Compliance in the UI only** — High-value highlighting and the Super Admin lock are enforced in the client. A real system would enforce these rules on the server as well.
- **Batch ignores high-value lock** — “Clear Selected” processes every selected Pending row. We don’t exclude high-value rows when the override is OFF; that could be tightened so bulk clear respects the same lock as single “Clear Funds”.

## Learn more

- [Next.js Documentation](https://nextjs.org/docs)
- [shadcn/ui](https://ui.shadcn.com/)
