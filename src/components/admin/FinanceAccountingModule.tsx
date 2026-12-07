import { FormEvent, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  CheckCircle2,
  Lock,
  Plus,
  RotateCcw,
  Trash2,
  Unlock,
} from 'lucide-react';
import {
  AccountingPeriod,
  AccountType,
  ChartAccount,
  DeliveryAssignment,
  ExpenseRecord,
  FinancialAccount,
  JournalEntry,
  Lang,
  OrderReceipt,
  PurchaseOrder,
  RiceProduct,
  Supplier,
} from '../../types';
import { EXPENSE_CATEGORIES } from '../../data/accountingDefaults';
import { formatBDT } from '../../data/translations';
import {
  computeAccountBalances,
  computeBalanceSheet,
  computeProfitAndLoss,
  isAccountReferenced,
} from '../../utils/accountingEngine';
import { AdminModuleId } from './adminNav';
import { StatusBadge } from './AdminUi';

interface FinanceAccountingModuleProps {
  lang: Lang;
  subModule: AdminModuleId;
  accounts: ChartAccount[];
  periods: AccountingPeriod[];
  entries: JournalEntry[];
  financialAccounts: FinancialAccount[];
  expenses: ExpenseRecord[];
  orders: OrderReceipt[];
  products: RiceProduct[];
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  assignments: DeliveryAssignment[];
  onPostJournal: (params: {
    date: string;
    referenceType: JournalEntry['referenceType'];
    referenceKey: string;
    description: string;
    lines: { accountId: string; debitBdt: number; creditBdt: number; memo?: string }[];
  }) => { ok: boolean; error?: string };
  onReverseJournal: (entryId: string, reason: string) => { ok: boolean; error?: string };
  onAddChartAccount: (acc: ChartAccount) => void;
  onDeleteChartAccount: (id: string) => { ok: boolean; error?: string };
  onTogglePeriod: (id: string) => void;
  onAddExpense: (exp: ExpenseRecord) => void;
  onApproveExpense: (id: string) => void;
  onRecordCustomerPayment: (orderId: string, accountId: string, amountBdt: number) => void;
  onRecordSupplierPayment: (poId: string, accountId: string, amountBdt: number) => void;
}

export function FinanceAccountingModule({
  lang,
  subModule,
  accounts,
  periods,
  entries,
  financialAccounts,
  expenses,
  orders,
  products,
  purchaseOrders,
  assignments,
  onPostJournal,
  onReverseJournal,
  onAddChartAccount,
  onDeleteChartAccount,
  onTogglePeriod,
  onAddExpense,
  onApproveExpense,
  onRecordCustomerPayment,
  onRecordSupplierPayment,
}: FinanceAccountingModuleProps) {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Manual Journal state
  const [jeDate, setJeDate] = useState(new Date().toISOString().slice(0, 10));
  const [jeDesc, setJeDesc] = useState('');
  const [jeDebitAcc, setJeDebitAcc] = useState('acc-cash');
  const [jeCreditAcc, setJeCreditAcc] = useState('acc-capital');
  const [jeAmount, setJeAmount] = useState(10000);
  const [jeType, setJeType] = useState<JournalEntry['referenceType']>('manual');

  // New Chart Account state
  const [accCode, setAccCode] = useState('');
  const [accName, setAccName] = useState('');
  const [accType, setAccType] = useState<AccountType>('expense');

  // Expense form state
  const [expCategory, setExpCategory] = useState<string>(EXPENSE_CATEGORIES[0]);
  const [expAmount, setExpAmount] = useState(500);
  const [expPayee, setExpPayee] = useState('');
  const [expDesc, setExpDesc] = useState('');
  const [expAccount, setExpAccount] = useState(financialAccounts[0]?.id ?? 'fin-cash');
  const [expRecurring, setExpRecurring] = useState(false);

  // Transfer form state
  const [trFrom, setTrFrom] = useState(financialAccounts[0]?.id ?? 'fin-cash');
  const [trTo, setTrTo] = useState(financialAccounts[1]?.id ?? 'fin-bank');
  const [trAmount, setTrAmount] = useState(5000);

  const balances = useMemo(() => computeAccountBalances(accounts, entries), [accounts, entries]);
  const pnl = useMemo(() => computeProfitAndLoss(accounts, entries), [accounts, entries]);
  const bs = useMemo(() => computeBalanceSheet(accounts, entries), [accounts, entries]);

  const cashBal = balances['acc-cash']?.balance ?? 0;
  const bankBal = balances['acc-bank']?.balance ?? 0;
  const mfsBal = (balances['acc-bkash']?.balance ?? 0) + (balances['acc-nagad']?.balance ?? 0);
  const arBal = balances['acc-ar']?.balance ?? 0;
  const apBal = balances['acc-ap']?.balance ?? 0;
  const invBal = balances['acc-inventory']?.balance ?? 0;
  const pendingCod = assignments
    .filter((a) => !a.codSettled && a.expectedCodBdt > 0)
    .reduce((s, a) => s + a.expectedCodBdt, 0);

  const handlePostManualJe = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = onPostJournal({
      date: jeDate,
      referenceType: jeType,
      referenceKey: `manual-${Date.now()}`,
      description: jeDesc.trim() || `${jeType} entry`,
      lines: [
        { accountId: jeDebitAcc, debitBdt: jeAmount, creditBdt: 0 },
        { accountId: jeCreditAcc, debitBdt: 0, creditBdt: jeAmount },
      ],
    });
    if (!res.ok) setErrorMsg(res.error ?? 'Failed to post entry.');
    else setJeDesc('');
  };

  const handleAddAccount = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!accCode.trim() || !accName.trim()) return;
    onAddChartAccount({
      id: `acc-custom-${Date.now().toString().slice(-4)}`,
      code: accCode.trim(),
      name: accName.trim(),
      type: accType,
      isSystem: false,
      active: true,
    });
    setAccCode('');
    setAccName('');
  };

  const handleCreateExpense = (e: FormEvent) => {
    e.preventDefault();
    if (expAmount <= 0 || !expPayee.trim()) return;
    onAddExpense({
      id: `exp-${Date.now().toString().slice(-5)}`,
      category: expCategory,
      amountBdt: Math.round(expAmount),
      date: new Date().toISOString().slice(0, 10),
      paidFromAccountId: expAccount,
      payee: expPayee.trim(),
      description: expDesc.trim() || expCategory,
      recurring: expRecurring,
      status: 'pending',
      createdBy: 'tohriyo',
      createdAt: new Date().toISOString(),
    });
    setExpPayee('');
    setExpDesc('');
  };

  const handleTransfer = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (trFrom === trTo || trAmount <= 0) {
      setErrorMsg('Select two different accounts and a positive amount.');
      return;
    }
    const fromAcc = financialAccounts.find((a) => a.id === trFrom);
    const toAcc = financialAccounts.find((a) => a.id === trTo);
    if (!fromAcc || !toAcc) return;
    const res = onPostJournal({
      date: new Date().toISOString().slice(0, 10),
      referenceType: 'account_transfer',
      referenceKey: `tr-${Date.now()}`,
      description: `Internal transfer: ${fromAcc.name} → ${toAcc.name}`,
      lines: [
        { accountId: toAcc.linkedChartAccountId, debitBdt: trAmount, creditBdt: 0 },
        { accountId: fromAcc.linkedChartAccountId, debitBdt: 0, creditBdt: trAmount },
      ],
    });
    if (!res.ok) setErrorMsg(res.error ?? 'Transfer failed.');
  };

  // CHART OF ACCOUNTS / OPENING BALANCES / PERIODS
  if (subModule === 'accounting-coa' || subModule === 'accounting-periods') {
    return (
      <div className="space-y-5 text-xs">
        {errorMsg && (
          <p className="p-2.5 rounded bg-red-50 border border-red-200 text-[#D93025] font-medium">
            {errorMsg}
          </p>
        )}

        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
          <h2 className="text-sm font-semibold">Accounting Periods (Period-Lock Guard)</h2>
          <div className="divide-y divide-[var(--adm-border)]">
            {periods.map((per) => (
              <div key={per.id} className="py-2.5 flex items-center justify-between">
                <div>
                  <span className="font-semibold">{per.name}</span>
                  <span className="block text-[11px] text-[var(--adm-text-muted)] tabular-nums">
                    {per.startDate} to {per.endDate}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onTogglePeriod(per.id)}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded border font-medium cursor-pointer ${
                    per.status === 'open'
                      ? 'bg-[var(--adm-primary-soft)] text-[var(--adm-primary)] border-[var(--adm-primary)]/30'
                      : 'bg-red-50 text-[#D93025] border-red-200'
                  }`}
                >
                  {per.status === 'open' ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                  <span>{per.status === 'open' ? 'Open' : 'Closed'}</span>
                </button>
              </div>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleAddAccount}
          className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5 items-end"
        >
          <input
            type="text"
            required
            value={accCode}
            onChange={(e) => setAccCode(e.target.value)}
            placeholder="Code (e.g. 6100)"
            className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
          />
          <input
            type="text"
            required
            value={accName}
            onChange={(e) => setAccName(e.target.value)}
            placeholder="Account Name"
            className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
          />
          <select
            value={accType}
            onChange={(e) => setAccType(e.target.value as AccountType)}
            className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
          >
            <option value="asset">Asset</option>
            <option value="liability">Liability</option>
            <option value="equity">Equity</option>
            <option value="revenue">Revenue</option>
            <option value="cogs">COGS</option>
            <option value="expense">Expense</option>
          </select>
          <button
            type="submit"
            className="py-1.5 px-3 rounded bg-[var(--adm-primary)] text-white font-semibold cursor-pointer"
          >
            + Add Account
          </button>
        </form>

        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[var(--adm-border)] text-[var(--adm-text-muted)]">
                <th className="py-2.5 px-4 font-medium">Code</th>
                <th className="py-2.5 px-4 font-medium">Account</th>
                <th className="py-2.5 px-4 font-medium">Type</th>
                <th className="py-2.5 px-4 font-medium text-right">Ledger Balance</th>
                <th className="py-2.5 px-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--adm-border)]">
              {accounts.map((a) => {
                const used = isAccountReferenced(a.id, entries);
                return (
                  <tr key={a.id}>
                    <td className="py-2.5 px-4 font-mono">{a.code}</td>
                    <td className="py-2.5 px-4 font-medium">{a.name}</td>
                    <td className="py-2.5 px-4 uppercase text-[11px]">{a.type}</td>
                    <td className="py-2.5 px-4 text-right font-semibold tabular-nums">
                      {formatBDT(balances[a.id]?.balance ?? 0, lang)}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      {!a.isSystem && !used && (
                        <button
                          type="button"
                          onClick={() => {
                            const res = onDeleteChartAccount(a.id);
                            if (!res.ok) setErrorMsg(res.error ?? 'Cannot delete.');
                          }}
                          className="text-[#D93025] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // JOURNAL ENTRIES & OPENING BALANCES
  if (subModule === 'transactions' || subModule === 'accounting-journal') {
    return (
      <div className="space-y-4 text-xs">
        <form
          onSubmit={handlePostManualJe}
          className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3"
        >
          <h2 className="text-sm font-semibold flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-[var(--adm-primary)]" />
            <span>Post Balanced Journal Entry / Opening Balance</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-2 items-end">
            <input
              type="date"
              value={jeDate}
              onChange={(e) => setJeDate(e.target.value)}
              className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            />
            <select
              value={jeType}
              onChange={(e) => setJeType(e.target.value as JournalEntry['referenceType'])}
              className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            >
              <option value="manual">Manual Entry</option>
              <option value="opening_balance">Opening Balance</option>
              <option value="expense">Adjustment</option>
            </select>
            <select
              value={jeDebitAcc}
              onChange={(e) => setJeDebitAcc(e.target.value)}
              className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  DR: {a.code} {a.name}
                </option>
              ))}
            </select>
            <select
              value={jeCreditAcc}
              onChange={(e) => setJeCreditAcc(e.target.value)}
              className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  CR: {a.code} {a.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              value={jeAmount}
              onChange={(e) => setJeAmount(Math.max(1, Number(e.target.value) || 1))}
              className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] tabular-nums"
            />
            <button
              type="submit"
              className="py-1.5 px-3 rounded bg-[var(--adm-primary)] text-white font-semibold cursor-pointer"
            >
              Post Entry
            </button>
          </div>
          <input
            type="text"
            value={jeDesc}
            onChange={(e) => setJeDesc(e.target.value)}
            placeholder="Narration / description (e.g. Initial Owner Capital)"
            className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
          />
          {errorMsg && <p className="text-[#D93025] font-medium">{errorMsg}</p>}
        </form>

        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg divide-y divide-[var(--adm-border)]">
          {entries.length === 0 ? (
            <p className="p-6 text-center text-[var(--adm-text-muted)]">
              No journal entries posted yet. Use the form above for verified opening balances, or receive POs / approve expenses / complete orders.
            </p>
          ) : (
            entries.map((je) => (
              <div key={je.id} className="p-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">
                    {je.journalNumber} · {je.description}
                  </span>
                  <div className="flex items-center gap-2">
                    <StatusBadge tone={je.status === 'posted' ? 'green' : 'neutral'}>
                      {je.status}
                    </StatusBadge>
                    {je.status === 'posted' && (
                      <button
                        type="button"
                        onClick={() => onReverseJournal(je.id, 'Admin correction reversal')}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[var(--adm-border)] cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reverse</span>
                      </button>
                    )}
                  </div>
                </div>
                <div className="text-[11px] text-[var(--adm-text-muted)] space-y-0.5">
                  {je.lines.map((l, i) => {
                    const acc = accounts.find((a) => a.id === l.accountId);
                    return (
                      <p key={i} className="tabular-nums">
                        {acc?.code} {acc?.name}:{' '}
                        {l.debitBdt > 0 ? `DR ${formatBDT(l.debitBdt, lang)}` : `CR ${formatBDT(l.creditBdt, lang)}`}
                      </p>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // TREASURY (CASH, BANK, BKASH, NAGAD, TRANSFERS)
  if (subModule === 'payments') {
    return (
      <div className="space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {financialAccounts.map((fa) => {
            const bal = balances[fa.linkedChartAccountId]?.balance ?? 0;
            return (
              <div
                key={fa.id}
                className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3.5"
              >
                <p className="text-[11px] text-[var(--adm-text-muted)]">{fa.name}</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">{formatBDT(bal, lang)}</p>
              </div>
            );
          })}
        </div>

        <form
          onSubmit={handleTransfer}
          className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3"
        >
          <h2 className="text-sm font-semibold flex items-center gap-1.5">
            <ArrowLeftRight className="w-4 h-4 text-[var(--adm-primary)]" />
            <span>Internal Account Transfer (Non-Revenue)</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <select
              value={trFrom}
              onChange={(e) => setTrFrom(e.target.value)}
              className="px-2.5 py-2 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            >
              {financialAccounts.map((a) => (
                <option key={a.id} value={a.id}>
                  From: {a.name}
                </option>
              ))}
            </select>
            <select
              value={trTo}
              onChange={(e) => setTrTo(e.target.value)}
              className="px-2.5 py-2 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            >
              {financialAccounts.map((a) => (
                <option key={a.id} value={a.id}>
                  To: {a.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              value={trAmount}
              onChange={(e) => setTrAmount(Math.max(1, Number(e.target.value) || 1))}
              className="px-2.5 py-2 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] tabular-nums"
            />
            <button
              type="submit"
              className="py-2 px-3 rounded bg-[var(--adm-primary)] text-white font-semibold cursor-pointer"
            >
              Transfer Funds
            </button>
          </div>
          {errorMsg && <p className="text-[#D93025] font-medium">{errorMsg}</p>}
        </form>
      </div>
    );
  }

  // EXPENSES
  if (subModule === 'expenses') {
    return (
      <div className="space-y-4 text-xs">
        <form
          onSubmit={handleCreateExpense}
          className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 items-end"
        >
          <select
            value={expCategory}
            onChange={(e) => setExpCategory(e.target.value)}
            className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
          >
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <input
            type="number"
            min={1}
            value={expAmount}
            onChange={(e) => setExpAmount(Math.max(1, Number(e.target.value) || 1))}
            placeholder="Amount ৳"
            className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] tabular-nums"
          />
          <input
            type="text"
            required
            value={expPayee}
            onChange={(e) => setExpPayee(e.target.value)}
            placeholder="Payee"
            className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
          />
          <select
            value={expAccount}
            onChange={(e) => setExpAccount(e.target.value)}
            className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
          >
            {financialAccounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          <label className="inline-flex items-center gap-1.5 py-1.5">
            <input
              type="checkbox"
              checked={expRecurring}
              onChange={(e) => setExpRecurring(e.target.checked)}
            />
            <span>Recurring</span>
          </label>
          <button
            type="submit"
            className="py-1.5 px-3 rounded bg-[var(--adm-primary)] text-white font-semibold flex items-center justify-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Expense</span>
          </button>
        </form>

        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg divide-y divide-[var(--adm-border)]">
          {expenses.length === 0 ? (
            <p className="p-6 text-center text-[var(--adm-text-muted)]">No expenses recorded yet.</p>
          ) : (
            expenses.map((ex) => (
              <div key={ex.id} className="p-3.5 flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">
                    {ex.category} · {ex.payee}
                  </p>
                  <p className="text-[11px] text-[var(--adm-text-muted)]">
                    {ex.date} {ex.recurring ? '· Recurring' : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="font-semibold tabular-nums">{formatBDT(ex.amountBdt, lang)}</span>
                  <StatusBadge tone={ex.status === 'approved' ? 'green' : 'amber'}>
                    {ex.status}
                  </StatusBadge>
                  {ex.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => onApproveExpense(ex.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--adm-primary)] text-white font-medium cursor-pointer"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Approve & Post</span>
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // ACCOUNTS RECEIVABLE & PAYABLE
  if (subModule === 'supplier-payments') {
    const unpaidOrders = orders.filter((o) => o.status !== 'cancelled' && o.paymentStatus !== 'paid');
    const unpaidPos = purchaseOrders.filter((po) => po.paymentStatus !== 'paid');

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
          <h2 className="text-sm font-semibold">Accounts Receivable (Unpaid Orders: {unpaidOrders.length})</h2>
          <div className="divide-y divide-[var(--adm-border)]">
            {unpaidOrders.map((o) => (
              <div key={o.id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold">
                    #{o.id} · {o.customerName}
                  </p>
                  <p className="text-[11px] text-[var(--adm-text-muted)] tabular-nums">
                    Due: {formatBDT(o.totalBdt, lang)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onRecordCustomerPayment(o.id, 'fin-cash', o.totalBdt)}
                  className="px-2.5 py-1 rounded bg-[var(--adm-primary)] text-white font-medium cursor-pointer"
                >
                  Record Cash Paid
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
          <h2 className="text-sm font-semibold">Accounts Payable (Unpaid Mill POs: {unpaidPos.length})</h2>
          <div className="divide-y divide-[var(--adm-border)]">
            {unpaidPos.length === 0 ? (
              <p className="text-[var(--adm-text-muted)] py-4">No unpaid purchase orders.</p>
            ) : (
              unpaidPos.map((po) => (
                <div key={po.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold">
                      {po.poNumber} · {po.supplierName}
                    </p>
                    <p className="text-[11px] text-[var(--adm-text-muted)] tabular-nums">
                      Due: {formatBDT(po.totalCostBdt, lang)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRecordSupplierPayment(po.id, 'fin-bank', po.totalCostBdt)}
                    className="px-2.5 py-1 rounded bg-[var(--adm-primary)] text-white font-medium cursor-pointer"
                  >
                    Pay from Bank
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  // FINANCE DASHBOARD OVERVIEW
  const estStockValue = products.reduce((s, p) => s + p.stockSacks * (p.purchasePriceBdt ?? 370), 0);

  return (
    <div className="space-y-4 text-xs">
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-6 gap-3">
        {[
          { label: 'Ledger Gross Sales', val: formatBDT(pnl.grossSales, lang) },
          { label: 'Ledger COGS', val: formatBDT(pnl.cogs, lang) },
          { label: 'Ledger Gross Profit', val: formatBDT(pnl.grossProfit, lang), tone: 'text-[var(--adm-primary)]' },
          { label: 'Operating Expenses', val: formatBDT(pnl.operatingExpenses, lang) },
          { label: 'Net Profit', val: formatBDT(pnl.netProfit, lang) },
          { label: 'Cash + Bank + MFS', val: formatBDT(cashBal + bankBal + mfsBal, lang) },
          { label: 'Accounts Receivable', val: formatBDT(arBal, lang) },
          { label: 'Accounts Payable', val: formatBDT(apBal, lang) },
          { label: 'Ledger Inventory', val: formatBDT(invBal, lang) },
          { label: 'Catalog Stock Value (Est.)', val: formatBDT(estStockValue, lang) },
          { label: 'Pending COD', val: formatBDT(pendingCod, lang) },
          {
            label: 'Balance Sheet Check',
            val: bs.balanced ? 'Balanced' : `Diff ${bs.discrepancy}`,
            tone: bs.balanced ? 'text-[var(--adm-primary)]' : 'text-[#D93025]',
          },
        ].map((k) => (
          <div
            key={k.label}
            className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3"
          >
            <p className="text-[11px] text-[var(--adm-text-muted)] truncate">{k.label}</p>
            <p className={`mt-1 text-base font-semibold tabular-nums ${k.tone ?? ''}`}>{k.val}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
