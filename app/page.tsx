"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { clearFunds } from "@/lib/api";
import {
  generateMockTransactions,
  generateNewTransaction,
} from "@/lib/mockTransactions";
import type { Transaction } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

const HIGH_VALUE_THRESHOLD = 10000;

function formatAmount(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatTimestamp(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

function StatusBadge({ status }: { status: Transaction["status"] }) {
  if (status === "Pending") {
    return (
      <Badge className="bg-yellow-500 text-white border-0 hover:bg-yellow-500">
        Pending
      </Badge>
    );
  }
  if (status === "Cleared") {
    return (
      <Badge className="bg-green-500 text-white border-0 hover:bg-green-500">
        Cleared
      </Badge>
    );
  }
  return (
    <Badge className="bg-red-500 text-white border-0 hover:bg-red-500">
      Failed
    </Badge>
  );
}

export default function SettlementDashboard() {
  const [transactions, setTransactions] = useState<Transaction[]>(() =>
    generateMockTransactions()
  );
  const [pendingNewTransactions, setPendingNewTransactions] = useState<
    Transaction[]
  >([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [processingIds, setProcessingIds] = useState<Set<string>>(new Set());
  const [superAdminOverride, setSuperAdminOverride] = useState(false);
  const liveSequenceRef = useRef(1);
  const tableScrollRef = useRef<HTMLDivElement>(null);

  const pendingIds = transactions
    .filter((t) => t.status === "Pending")
    .map((t) => t.id);
  const allPendingSelected =
    pendingIds.length > 0 && pendingIds.every((id) => selectedIds.has(id));
  const isBatchProcessing = Array.from(selectedIds).some((id) =>
    processingIds.has(id)
  );

  useEffect(() => {
    const id = setInterval(() => {
      const newTx = generateNewTransaction(liveSequenceRef.current);
      liveSequenceRef.current += 1;
      setPendingNewTransactions((prev) => [...prev, newTx]);
    }, 2000);
    return () => clearInterval(id);
  }, []);

  const handleLoadNew = useCallback(() => {
    setTransactions((prev) => [...pendingNewTransactions, ...prev]);
    setPendingNewTransactions([]);
    tableScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [pendingNewTransactions]);

  const handleClearFunds = useCallback(async (id: string) => {
    setProcessingIds((prev) => new Set(prev).add(id));
    try {
      await clearFunds(id);
      setTransactions((prev) =>
        prev.map((t) =>
          t.id === id ? { ...t, status: "Cleared" as const } : t
        )
      );
    } catch {
      setTransactions((prev) =>
        prev.map((t) =>
          t.id === id ? { ...t, status: "Failed" as const } : t
        )
      );
    } finally {
      setProcessingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  }, []);

  const handleClearSelected = useCallback(() => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    setProcessingIds((prev) => new Set([...prev, ...ids]));
    setTransactions((prev) =>
      prev.map((t) =>
        ids.includes(t.id) ? { ...t, status: "Cleared" as const } : t
      )
    );
    setSelectedIds(new Set());
    const promises = ids.map((id) => clearFunds(id));
    Promise.allSettled(promises).then((results) => {
      const failedIds = results
        .map((r, i) => (r.status === "rejected" ? ids[i] : null))
        .filter((id): id is string => id != null);
      if (failedIds.length > 0) {
        setTransactions((prev) =>
          prev.map((t) =>
            failedIds.includes(t.id) ? { ...t, status: "Failed" as const } : t
          )
        );
      }
    }).finally(() => {
      setProcessingIds((prev) => {
        const next = new Set(prev);
        ids.forEach((id) => next.delete(id));
        return next;
      });
    });
  }, [selectedIds]);

  return (
    <div className="flex h-screen flex-col p-6 md:p-8">
      <header className="shrink-0 mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">
          Portola Settlement Monitoring
        </h1>
        <div className="flex flex-wrap items-center gap-3">
          {selectedIds.size > 0 && (
            <>
              <span className="text-sm font-medium">
                {selectedIds.size} selected
              </span>
              <Button
                size="sm"
                variant="default"
                disabled={isBatchProcessing}
                onClick={handleClearSelected}
                aria-label="Clear selected transactions"
              >
                {isBatchProcessing ? "Processing..." : "Clear Selected"}
              </Button>
            </>
          )}
          <span className="text-sm font-medium">
            Super Admin Override:{" "}
            <Badge
              variant={superAdminOverride ? "default" : "secondary"}
              className="ml-1"
            >
              {superAdminOverride ? "ON" : "OFF"}
            </Badge>
          </span>
          <Switch
            checked={superAdminOverride}
            onCheckedChange={setSuperAdminOverride}
            aria-label="Super Admin Override"
          />
        </div>
      </header>
      <div
        ref={tableScrollRef}
        className={cn("min-h-0 flex-1 overflow-auto rounded-md border")}
      >
        {pendingNewTransactions.length > 0 && (
          <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b bg-muted/80 px-4 py-3 backdrop-blur-sm">
            <span className="text-sm font-medium">
              {pendingNewTransactions.length} new transaction
              {pendingNewTransactions.length !== 1 ? "s" : ""}
            </span>
            <Button
              size="sm"
              onClick={handleLoadNew}
              aria-label={`Show ${pendingNewTransactions.length} new transactions`}
            >
              Load new
            </Button>
          </div>
        )}
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                {pendingIds.length > 0 && (
                  <Checkbox
                    checked={allPendingSelected}
                    onCheckedChange={(checked) =>
                      setSelectedIds(
                        checked ? new Set(pendingIds) : new Set()
                      )
                    }
                    aria-label="Select all pending"
                  />
                )}
              </TableHead>
              <TableHead>ID</TableHead>
              <TableHead>Client Name</TableHead>
              <TableHead className="text-right">Amount (USD)</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Timestamp</TableHead>
              <TableHead className="w-[140px]">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((tx) => {
              const isProcessing = processingIds.has(tx.id);
              const isHighValue = tx.amount > HIGH_VALUE_THRESHOLD;
              const isClearFundsLocked = isHighValue && !superAdminOverride;
              const isPending = tx.status === "Pending";
              return (
                <TableRow
                  key={tx.id}
                  className={cn(
                    isHighValue &&
                      "border-l-4 border-l-red-500 bg-red-50 dark:bg-red-950/30"
                  )}
                >
                  <TableCell>
                    {isPending && (
                      <Checkbox
                        checked={selectedIds.has(tx.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedIds((prev) => new Set(prev).add(tx.id));
                          } else {
                            setSelectedIds((prev) => {
                              const next = new Set(prev);
                              next.delete(tx.id);
                              return next;
                            });
                          }
                        }}
                        disabled={isProcessing}
                        aria-label={`Select ${tx.id}`}
                      />
                    )}
                  </TableCell>
                  <TableCell className="font-mono text-sm">{tx.id}</TableCell>
                  <TableCell>{tx.clientName}</TableCell>
                  <TableCell className="text-right font-medium tabular-nums">
                    {formatAmount(tx.amount)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={tx.status} />
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {formatTimestamp(tx.timestamp)}
                  </TableCell>
                  <TableCell>
                    {tx.status === "Pending" && (
                      <Button
                        size="sm"
                        disabled={isProcessing || isClearFundsLocked}
                        onClick={() => handleClearFunds(tx.id)}
                      >
                        {isProcessing
                          ? "Processing..."
                          : isClearFundsLocked
                          ? "Locked"
                          : "Clear Funds"}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
