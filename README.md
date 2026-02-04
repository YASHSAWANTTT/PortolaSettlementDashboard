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

## Learn more

- [Next.js Documentation](https://nextjs.org/docs)
- [shadcn/ui](https://ui.shadcn.com/)
