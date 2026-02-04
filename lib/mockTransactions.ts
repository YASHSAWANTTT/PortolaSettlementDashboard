import type { Transaction } from "./types";

const CLIENT_NAMES = [
  "Acme Corp",
  "Riverside Holdings LLC",
  "Meridian Capital Partners",
  "Small Biz Inc",
  "Northgate Financial",
  "Summit Ventures",
  "Pacific Trust Co",
  "Atlas Investments",
  "Horizon Asset Management",
  "Cascade Banking Group",
  "Sterling Commerce Ltd",
  "Vertex Capital",
  "Pinnacle Funds",
  "Apex Trading LLC",
  "Granite Holdings",
  "Ivy Lane Partners",
  "Cedar Creek Capital",
  "Silverstone Finance",
  "Brookside Ventures",
  "Meadowbrook Trust",
];

// Deterministic status mix: ~40% Pending, ~45% Cleared, ~15% Failed (20 + 23 + 7 = 50)
const STATUS_SEQUENCE: Transaction["status"][] = [
  "Pending",
  "Cleared",
  "Cleared",
  "Pending",
  "Failed",
  "Cleared",
  "Pending",
  "Cleared",
  "Cleared",
  "Pending",
  "Cleared",
  "Cleared",
  "Pending",
  "Failed",
  "Cleared",
  "Pending",
  "Cleared",
  "Pending",
  "Cleared",
  "Cleared",
  "Pending",
  "Failed",
  "Cleared",
  "Pending",
  "Cleared",
  "Cleared",
  "Pending",
  "Cleared",
  "Failed",
  "Cleared",
  "Pending",
  "Cleared",
  "Pending",
  "Cleared",
  "Cleared",
  "Pending",
  "Failed",
  "Cleared",
  "Cleared",
  "Pending",
  "Cleared",
  "Cleared",
  "Pending",
  "Failed",
  "Cleared",
  "Pending",
  "Cleared",
  "Cleared",
  "Pending",
  "Cleared",
];

/** Seeded pseudo-random in [0, 1) for deterministic values. Same seed => same sequence. */
function seeded(seed: number): number {
  const x = Math.sin(seed * 9999) * 10000;
  return x - Math.floor(x);
}

export function generateMockTransactions(): Transaction[] {
  const transactions: Transaction[] = [];
  const baseTimestamp = new Date("2025-01-20T12:00:00.000Z").getTime();

  for (let i = 0; i < 50; i++) {
    const id = `TXN-${String(i + 1).padStart(3, "0")}`;
    const clientName = CLIENT_NAMES[i % CLIENT_NAMES.length];
    const status = STATUS_SEQUENCE[i];

    const amountRoll = seeded(i * 7 + 1);
    const amount =
      amountRoll < 0.35
        ? Math.round((100 + seeded(i * 11 + 2) * 900) * 100) / 100
        : amountRoll < 0.7
          ? Math.round((1000 + seeded(i * 13 + 3) * 49000) * 100) / 100
          : Math.round((50000 + seeded(i * 17 + 4) * 200000) * 100) / 100;

    const offsetMs = (i * 2 * 60 * 60 + (i % 24) * 60 * 60) * 1000;
    const timestamp = new Date(baseTimestamp - offsetMs).toISOString();

    transactions.push({
      id,
      clientName,
      amount,
      status,
      timestamp,
    });
  }

  return transactions;
}

/** Generates a single new transaction for live feed (sequenceIndex 1, 2, 3, ...). */
export function generateNewTransaction(sequenceIndex: number): Transaction {
  const id = `TXN-${String(50 + sequenceIndex).padStart(3, "0")}`;
  const clientName = CLIENT_NAMES[sequenceIndex % CLIENT_NAMES.length];
  const status = STATUS_SEQUENCE[sequenceIndex % STATUS_SEQUENCE.length];
  const amountRoll = seeded(sequenceIndex * 7 + 1);
  const amount =
    amountRoll < 0.35
      ? Math.round((100 + seeded(sequenceIndex * 11 + 2) * 900) * 100) / 100
      : amountRoll < 0.7
        ? Math.round((1000 + seeded(sequenceIndex * 13 + 3) * 49000) * 100) / 100
        : Math.round((50000 + seeded(sequenceIndex * 17 + 4) * 200000) * 100) / 100;
  const timestamp = new Date().toISOString();
  return { id, clientName, amount, status, timestamp };
}
