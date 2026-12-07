import {
  AccountingPeriod,
  AccountType,
  ChartAccount,
  InventoryCostLayer,
  JournalEntry,
  JournalLine,
} from '../types';

export interface PostJournalResult {
  ok: boolean;
  entries: JournalEntry[];
  created?: JournalEntry;
  error?: string;
}

/**
 * Validates and posts a balanced double-entry journal entry.
 * Enforces: integer BDT, Debit === Credit, non-empty lines, open accounting period,
 * and unique referenceKey idempotency.
 */
export function postJournalEntry(params: {
  entries: JournalEntry[];
  periods: AccountingPeriod[];
  date: string;
  referenceType: JournalEntry['referenceType'];
  referenceKey: string;
  description: string;
  lines: JournalLine[];
  actor: string;
}): PostJournalResult {
  const { entries, periods, date, referenceType, referenceKey, description, lines, actor } = params;

  if (entries.some((e) => e.referenceKey === referenceKey)) {
    return { ok: true, entries }; // Idempotent: ignore duplicate event
  }

  if (lines.length < 2) {
    return { ok: false, entries, error: 'Journal entry must have at least two lines.' };
  }

  let totalDebit = 0;
  let totalCredit = 0;
  const cleanLines: JournalLine[] = [];

  for (const line of lines) {
    const debit = Math.round(line.debitBdt);
    const credit = Math.round(line.creditBdt);
    if (debit < 0 || credit < 0 || (debit === 0 && credit === 0)) {
      return { ok: false, entries, error: 'Invalid debit/credit line amount.' };
    }
    totalDebit += debit;
    totalCredit += credit;
    cleanLines.push({ ...line, debitBdt: debit, creditBdt: credit });
  }

  if (totalDebit !== totalCredit || totalDebit <= 0) {
    return {
      ok: false,
      entries,
      error: `Unbalanced journal entry: Debit (${totalDebit}) !== Credit (${totalCredit}).`,
    };
  }

  const matchedPeriod = periods.find((p) => date >= p.startDate && date <= p.endDate);
  if (matchedPeriod && matchedPeriod.status === 'closed') {
    return {
      ok: false,
      entries,
      error: `Accounting period ${matchedPeriod.name} is closed. Reopen or use an open period.`,
    };
  }

  const created: JournalEntry = {
    id: `je-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    journalNumber: `JE-${String(entries.length + 1).padStart(4, '0')}`,
    date,
    periodId: matchedPeriod?.id ?? 'period-open',
    referenceType,
    referenceKey,
    description,
    lines: cleanLines,
    status: 'posted',
    createdBy: actor,
    approvedBy: actor,
    createdAt: new Date().toISOString(),
  };

  return { ok: true, entries: [created, ...entries], created };
}

/**
 * Reverses a posted journal entry instead of mutating or deleting immutable history.
 */
export function reverseJournalEntry(params: {
  entries: JournalEntry[];
  periods: AccountingPeriod[];
  entryId: string;
  actor: string;
  reason: string;
}): PostJournalResult {
  const target = params.entries.find((e) => e.id === params.entryId);
  if (!target) return { ok: false, entries: params.entries, error: 'Journal entry not found.' };
  if (target.status === 'reversed') {
    return { ok: false, entries: params.entries, error: 'Journal entry already reversed.' };
  }

  const reversedLines: JournalLine[] = target.lines.map((l) => ({
    accountId: l.accountId,
    debitBdt: l.creditBdt,
    creditBdt: l.debitBdt,
    memo: `Reversal of ${target.journalNumber}`,
  }));

  const today = new Date().toISOString().slice(0, 10);
  const posted = postJournalEntry({
    entries: params.entries,
    periods: params.periods,
    date: today,
    referenceType: 'reversal',
    referenceKey: `rev-${target.id}`,
    description: `Reversal (${target.journalNumber}): ${params.reason}`,
    lines: reversedLines,
    actor: params.actor,
  });

  if (!posted.ok || !posted.created) return posted;

  const updatedEntries = posted.entries.map((e) =>
    e.id === target.id ? { ...e, status: 'reversed' as const, reversedByEntryId: posted.created!.id } : e
  );

  return { ok: true, entries: updatedEntries, created: posted.created };
}

/**
 * Computes net balance per chart account from posted (non-reversed) journal entries.
 * Asset/COGS/Expense normal balance = Debit - Credit.
 * Liability/Equity/Revenue normal balance = Credit - Debit.
 */
export function computeAccountBalances(
  accounts: ChartAccount[],
  entries: JournalEntry[],
  upToDate?: string
): Record<string, { debit: number; credit: number; balance: number }> {
  const result: Record<string, { debit: number; credit: number; balance: number }> = {};
  for (const a of accounts) {
    result[a.id] = { debit: 0, credit: 0, balance: 0 };
  }

  for (const je of entries) {
    if (je.status !== 'posted') continue;
    if (upToDate && je.date > upToDate) continue;
    for (const line of je.lines) {
      if (!result[line.accountId]) {
        result[line.accountId] = { debit: 0, credit: 0, balance: 0 };
      }
      result[line.accountId].debit += line.debitBdt;
      result[line.accountId].credit += line.creditBdt;
    }
  }

  for (const a of accounts) {
    const row = result[a.id];
    const isDebitNormal: boolean =
      a.type === 'asset' || a.type === 'cogs' || a.type === 'expense';
    row.balance = isDebitNormal ? row.debit - row.credit : row.credit - row.debit;
  }

  return result;
}

export function computeProfitAndLoss(
  accounts: ChartAccount[],
  entries: JournalEntry[],
  startDate?: string,
  endDate?: string
) {
  const scoped = entries.filter(
    (e) =>
      e.status === 'posted' &&
      (!startDate || e.date >= startDate) &&
      (!endDate || e.date <= endDate)
  );
  const balances = computeAccountBalances(accounts, scoped);

  const sumByType = (t: AccountType) =>
    accounts
      .filter((a) => a.type === t)
      .reduce((s, a) => s + (balances[a.id]?.balance ?? 0), 0);

  const grossSales = sumByType('revenue');
  const cogs = sumByType('cogs');
  const grossProfit = grossSales - cogs;
  const operatingExpenses = sumByType('expense');
  const netProfit = grossProfit - operatingExpenses;

  return {
    grossSales,
    cogs,
    grossProfit,
    grossMarginPct: grossSales > 0 ? Math.round((grossProfit * 1000) / grossSales) / 10 : 0,
    operatingExpenses,
    netProfit,
    netMarginPct: grossSales > 0 ? Math.round((netProfit * 1000) / grossSales) / 10 : 0,
  };
}

export function computeBalanceSheet(
  accounts: ChartAccount[],
  entries: JournalEntry[],
  asOfDate?: string
) {
  const balances = computeAccountBalances(accounts, entries, asOfDate);
  const pnl = computeProfitAndLoss(accounts, entries, undefined, asOfDate);

  const assets = accounts
    .filter((a) => a.type === 'asset')
    .reduce((s, a) => s + (balances[a.id]?.balance ?? 0), 0);
  const liabilities = accounts
    .filter((a) => a.type === 'liability')
    .reduce((s, a) => s + (balances[a.id]?.balance ?? 0), 0);
  const baseEquity = accounts
    .filter((a) => a.type === 'equity')
    .reduce((s, a) => s + (balances[a.id]?.balance ?? 0), 0);

  const equity = baseEquity + pnl.netProfit;
  const balanced = assets === liabilities + equity;

  return {
    assets,
    liabilities,
    baseEquity,
    currentPeriodProfit: pnl.netProfit,
    equity,
    balanced,
    discrepancy: assets - (liabilities + equity),
    balances,
  };
}

/**
 * Weighted Average Costing (WAC) layer update on purchase receipt.
 */
export function updateWeightedAverageCostLayer(
  layers: InventoryCostLayer[],
  productId: string,
  addedUnits: number,
  totalAddedCostBdt: number
): InventoryCostLayer[] {
  const existing = layers.find((l) => l.productId === productId);
  const prevUnits = existing?.totalUnits ?? 0;
  const prevCost = existing?.totalCostBdt ?? 0;
  const nextUnits = prevUnits + addedUnits;
  const nextCost = prevCost + Math.round(totalAddedCostBdt);
  const wac = nextUnits > 0 ? Math.round(nextCost / nextUnits) : 0;

  const updated: InventoryCostLayer = {
    productId,
    totalUnits: nextUnits,
    totalCostBdt: nextCost,
    weightedAvgCostBdt: wac,
    updatedAt: new Date().toISOString(),
  };

  return existing
    ? layers.map((l) => (l.productId === productId ? updated : l))
    : [...layers, updated];
}

export function isAccountReferenced(accountId: string, entries: JournalEntry[]): boolean {
  return entries.some((e) => e.lines.some((l) => l.accountId === accountId));
}
