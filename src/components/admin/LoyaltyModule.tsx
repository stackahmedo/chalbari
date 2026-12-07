import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CalendarClock,
  CheckCircle2,
  Coins,
  Gift,
  RefreshCw,
  ShieldCheck,
  Sliders,
  Users,
  XCircle,
} from 'lucide-react';
import {
  LoyaltyAccountRecord,
  LoyaltyFraudAlert,
  LoyaltyPointsTransaction,
  LoyaltyProgramConfig,
  LoyaltyReferralRecord,
  LoyaltyRewardCatalogItem,
  LoyaltyTierRule,
  MonthlyRicePlanRecord,
  OrderReceipt,
  ReorderReminderRecord,
} from '../../types';
import {
  applyManualPointsAdjustment,
  computeLoyaltyReconciliation,
  pointsToBdt,
} from '../../utils/loyaltyEngine';

interface LoyaltyModuleProps {
  config: LoyaltyProgramConfig;
  tiers: LoyaltyTierRule[];
  accounts: LoyaltyAccountRecord[];
  ledger: LoyaltyPointsTransaction[];
  rewards: LoyaltyRewardCatalogItem[];
  referrals: LoyaltyReferralRecord[];
  reminders: ReorderReminderRecord[];
  ricePlans: MonthlyRicePlanRecord[];
  fraudAlerts: LoyaltyFraudAlert[];
  orders: OrderReceipt[];
  currentActor: string;
  onUpdateConfig: (next: LoyaltyProgramConfig) => void;
  onUpdateAccounts: (next: LoyaltyAccountRecord[]) => void;
  onAppendLedger: (tx: LoyaltyPointsTransaction) => void;
  onRunFifoExpiry: () => void;
  onReevaluateTiers: () => void;
  onGenerateReminders: () => void;
  onResolveFraudAlert: (alertId: string, decision: 'approved_valid' | 'rejected_abuse') => void;
  onToggleRewardActive: (rewardId: string) => void;
}

type LoyaltyTab =
  | 'overview'
  | 'members'
  | 'ledger'
  | 'rewards'
  | 'referrals'
  | 'plans'
  | 'settings';

export function LoyaltyModule({
  config,
  tiers,
  accounts,
  ledger,
  rewards,
  referrals,
  reminders,
  ricePlans,
  fraudAlerts,
  currentActor,
  onUpdateConfig,
  onUpdateAccounts,
  onAppendLedger,
  onRunFifoExpiry,
  onReevaluateTiers,
  onGenerateReminders,
  onResolveFraudAlert,
  onToggleRewardActive,
}: LoyaltyModuleProps) {
  const [tab, setTab] = useState<LoyaltyTab>('overview');
  const [search, setSearch] = useState('');
  const [ledgerFilter, setLedgerFilter] = useState<string>('all');

  // Manual adjustment state
  const [adjCustomerId, setAdjCustomerId] = useState('');
  const [adjDelta, setAdjDelta] = useState('');
  const [adjReason, setAdjReason] = useState('');
  const [adjApprovedBy, setAdjApprovedBy] = useState('');
  const [adjFeedback, setAdjFeedback] = useState('');

  const reconciliation = useMemo(
    () => computeLoyaltyReconciliation(accounts, ledger, config),
    [accounts, ledger, config]
  );

  const filteredAccounts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return accounts;
    return accounts.filter(
      (a) =>
        a.customerName.toLowerCase().includes(q) ||
        a.customerPhone.includes(q) ||
        a.referralCode.toLowerCase().includes(q) ||
        a.tierId.toLowerCase().includes(q)
    );
  }, [accounts, search]);

  const filteredLedger = useMemo(() => {
    return [...ledger]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .filter((tx) => (ledgerFilter === 'all' ? true : tx.type === ledgerFilter))
      .slice(0, 100);
  }, [ledger, ledgerFilter]);

  const openFraudCount = fraudAlerts.filter((f) => f.status === 'open').length;

  const handleManualAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    const target = accounts.find((a) => a.customerId === adjCustomerId);
    if (!target) {
      setAdjFeedback('Select a customer account first.');
      return;
    }
    const delta = Number(adjDelta);
    const res = applyManualPointsAdjustment({
      account: target,
      pointsDelta: delta,
      reason: adjReason,
      actor: currentActor || 'admin',
      approvedBy: adjApprovedBy || undefined,
      config,
      existingLedger: ledger,
    });
    if (!res.ok || !res.transaction) {
      setAdjFeedback(res.error || 'Adjustment rejected.');
      return;
    }
    onUpdateAccounts(accounts.map((a) => (a.customerId === target.customerId ? res.account : a)));
    onAppendLedger(res.transaction);
    setAdjDelta('');
    setAdjReason('');
    setAdjApprovedBy('');
    setAdjFeedback(
      `Applied ${delta > 0 ? '+' : ''}${delta} pts to ${target.customerName}. Ledger ID: ${res.transaction.id}`
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#12261B] flex items-center gap-2">
            <Award className="w-5 h-5 text-[#257D4C]" />
            Phase 9: Loyalty, Membership, Referral & Retention
          </h2>
          <p className="text-xs text-[#4A6355] mt-1">
            Append-only points ledger ({config.pointsPerBdtValue} pts = ৳1), max{' '}
            {config.maxOrderRedemptionPercent}% checkout cap, rolling {config.tierEvaluationWindowMonths}m tiers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
              config.enabled
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            {config.enabled ? 'Loyalty Active' : 'Controlled Standby (Disabled)'}
          </span>
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
              config.externalLoyaltyNotificationsEnabled
                ? 'bg-blue-100 text-blue-800'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            {config.externalLoyaltyNotificationsEnabled
              ? 'External Alerts ON'
              : 'External Alerts OFF'}
          </span>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-1.5 border-b border-[#CCE5D4] pb-3">
        {(
          [
            { id: 'overview', label: 'Overview & Reconciliation', icon: ShieldCheck },
            { id: 'members', label: `Members (${accounts.length})`, icon: Users },
            { id: 'ledger', label: `Points Ledger (${ledger.length})`, icon: Coins },
            { id: 'rewards', label: 'Tiers & Rewards', icon: Gift },
            {
              id: 'referrals',
              label: `Referrals & Fraud${openFraudCount ? ` (${openFraudCount})` : ''}`,
              icon: AlertTriangle,
            },
            { id: 'plans', label: `Reminders & Rice Plans (${ricePlans.length})`, icon: CalendarClock },
            { id: 'settings', label: 'Flags & Guardrails', icon: Sliders },
          ] as { id: LoyaltyTab; label: string; icon: typeof Award }[]
        ).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                tab === item.id
                  ? 'bg-[#257D4C] text-white'
                  : 'bg-[#F3FAF5] text-[#4A6355] hover:text-[#12261B]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-white border border-[#CCE5D4]">
              <p className="text-xs text-[#4A6355]">Available Points Liability</p>
              <p className="text-2xl font-bold text-[#12261B] mt-1 tabular-nums">
                {reconciliation.totalOutstandingAvailablePoints.toLocaleString()} pts
              </p>
              <p className="text-xs text-[#257D4C] mt-0.5 tabular-nums">
                ≈ ৳{reconciliation.totalOutstandingLiabilityBdt.toLocaleString()} total liability
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white border border-[#CCE5D4]">
              <p className="text-xs text-[#4A6355]">Pending Release Points</p>
              <p className="text-2xl font-bold text-amber-700 mt-1 tabular-nums">
                {reconciliation.totalPendingPoints.toLocaleString()} pts
              </p>
              <p className="text-xs text-[#4A6355] mt-0.5">
                Awaiting delivery + payment verification
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white border border-[#CCE5D4]">
              <p className="text-xs text-[#4A6355]">Lifetime Redeemed Value</p>
              <p className="text-2xl font-bold text-[#12261B] mt-1 tabular-nums">
                ৳{reconciliation.totalRedemptionDiscountBdt.toLocaleString()}
              </p>
              <p className="text-xs text-[#4A6355] mt-0.5 tabular-nums">
                {reconciliation.totalLifetimeRedeemedPoints.toLocaleString()} pts redeemed
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white border border-[#CCE5D4]">
              <p className="text-xs text-[#4A6355]">Ledger Integrity Check</p>
              <p
                className={`text-lg font-bold mt-1 flex items-center gap-1.5 ${
                  reconciliation.ledgerIntegrityValid ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {reconciliation.ledgerIntegrityValid ? (
                  <>
                    <CheckCircle2 className="w-5 h-5" /> Balanced
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5" /> {reconciliation.mismatchCustomerIds.length} Mismatch
                  </>
                )}
              </p>
              <p className="text-xs text-[#4A6355] mt-0.5">
                Expired: {reconciliation.totalLifetimeExpiredPoints.toLocaleString()} | Reversed:{' '}
                {reconciliation.totalLifetimeReversedPoints.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 p-4 rounded-xl bg-[#F3FAF5] border border-[#CCE5D4]">
            <button
              type="button"
              onClick={onReevaluateTiers}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#257D4C] text-white text-xs font-medium hover:bg-[#1D663D] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Re-evaluate Rolling 12m Tiers
            </button>
            <button
              type="button"
              onClick={onRunFifoExpiry}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#CCE5D4] text-xs font-medium text-[#12261B] hover:bg-[#E6F4EA] cursor-pointer"
            >
              <Coins className="w-3.5 h-3.5" /> Process FIFO Point Expirations
            </button>
            <button
              type="button"
              onClick={onGenerateReminders}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#CCE5D4] text-xs font-medium text-[#12261B] hover:bg-[#E6F4EA] cursor-pointer"
            >
              <CalendarClock className="w-3.5 h-3.5" /> Refresh Reorder Reminders
            </button>
          </div>
        </div>
      )}

      {tab === 'members' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row gap-3 justify-between">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search member name, phone, tier, or referral code..."
              className="w-full sm:max-w-sm px-3 py-2 text-xs bg-white border border-[#CCE5D4] rounded-lg"
            />
          </div>

          {/* Manual Adjustment Form */}
          <form
            onSubmit={handleManualAdjustment}
            className="p-4 rounded-xl bg-[#F3FAF5] border border-[#CCE5D4] grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
          >
            <div>
              <label className="block text-[11px] font-medium text-[#4A6355] mb-1">
                Member Account
              </label>
              <select
                value={adjCustomerId}
                onChange={(e) => setAdjCustomerId(e.target.value)}
                className="w-full px-2.5 py-2 text-xs bg-white border border-[#CCE5D4] rounded-lg"
              >
                <option value="">Select customer...</option>
                {accounts.map((a) => (
                  <option key={a.customerId} value={a.customerId}>
                    {a.customerName} ({a.availablePoints} pts)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#4A6355] mb-1">
                Points Delta (+/-)
              </label>
              <input
                type="number"
                value={adjDelta}
                onChange={(e) => setAdjDelta(e.target.value)}
                placeholder="e.g. 500 or -200"
                className="w-full px-2.5 py-2 text-xs bg-white border border-[#CCE5D4] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#4A6355] mb-1">
                Audit Reason (Required)
              </label>
              <input
                type="text"
                value={adjReason}
                onChange={(e) => setAdjReason(e.target.value)}
                placeholder="Goodwill / correction"
                className="w-full px-2.5 py-2 text-xs bg-white border border-[#CCE5D4] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#4A6355] mb-1">
                Approver (&gt;{config.manualAdjustmentApprovalThresholdPts} pts)
              </label>
              <input
                type="text"
                value={adjApprovedBy}
                onChange={(e) => setAdjApprovedBy(e.target.value)}
                placeholder="Owner name if large"
                className="w-full px-2.5 py-2 text-xs bg-white border border-[#CCE5D4] rounded-lg"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#257D4C] text-white text-xs font-medium hover:bg-[#1D663D] cursor-pointer"
            >
              Post Adjustment
            </button>
            {adjFeedback && (
              <p className="sm:col-span-5 text-xs font-medium text-[#12261B]">{adjFeedback}</p>
            )}
          </form>

          <div className="overflow-x-auto bg-white rounded-xl border border-[#CCE5D4]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F3FAF5] text-[#4A6355] border-b border-[#CCE5D4]">
                <tr>
                  <th className="py-2.5 px-3">Customer</th>
                  <th className="py-2.5 px-3">Tier</th>
                  <th className="py-2.5 px-3">Available</th>
                  <th className="py-2.5 px-3">Pending</th>
                  <th className="py-2.5 px-3">12m Spend</th>
                  <th className="py-2.5 px-3">Referral Code</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6F4EA]">
                {filteredAccounts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-[#4A6355]">
                      No loyalty member accounts yet.
                    </td>
                  </tr>
                ) : (
                  filteredAccounts.map((acc) => (
                    <tr key={acc.customerId}>
                      <td className="py-2.5 px-3">
                        <p className="font-semibold text-[#12261B]">{acc.customerName}</p>
                        <p className="text-[11px] text-[#4A6355]">{acc.customerPhone}</p>
                      </td>
                      <td className="py-2.5 px-3 uppercase font-semibold text-[#257D4C]">
                        {acc.tierId}
                      </td>
                      <td className="py-2.5 px-3 tabular-nums font-semibold">
                        {acc.availablePoints.toLocaleString()} pts (৳
                        {pointsToBdt(acc.availablePoints, config.pointsPerBdtValue)})
                      </td>
                      <td className="py-2.5 px-3 tabular-nums text-amber-700">
                        {acc.pendingPoints.toLocaleString()} pts
                      </td>
                      <td className="py-2.5 px-3 tabular-nums">
                        ৳{acc.rolling12MonthSpendBdt.toLocaleString()} ({acc.rolling12MonthOrders}{' '}
                        orders)
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px]">{acc.referralCode}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'ledger' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <select
              value={ledgerFilter}
              onChange={(e) => setLedgerFilter(e.target.value)}
              className="px-3 py-1.5 text-xs bg-white border border-[#CCE5D4] rounded-lg"
            >
              <option value="all">All Transaction Types</option>
              <option value="pending">Pending</option>
              <option value="released">Released</option>
              <option value="redeemed">Redeemed</option>
              <option value="reversed">Reversed</option>
              <option value="expired">Expired</option>
              <option value="manual_adjustment">Manual Adjustment</option>
              <option value="referral_reward">Referral Reward</option>
            </select>
          </div>
          <div className="overflow-x-auto bg-white rounded-xl border border-[#CCE5D4]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F3FAF5] text-[#4A6355] border-b border-[#CCE5D4]">
                <tr>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Type / Status</th>
                  <th className="py-2.5 px-3">Points Delta</th>
                  <th className="py-2.5 px-3">Value</th>
                  <th className="py-2.5 px-3">Reason & Rule</th>
                  <th className="py-2.5 px-3">Actor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6F4EA]">
                {filteredLedger.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-[#4A6355]">
                      No ledger entries recorded yet.
                    </td>
                  </tr>
                ) : (
                  filteredLedger.map((tx) => (
                    <tr key={tx.id}>
                      <td className="py-2.5 px-3 tabular-nums text-[11px]">
                        {tx.createdAt.slice(0, 16).replace('T', ' ')}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="font-semibold text-[#12261B]">{tx.type}</span>
                        <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-[#F3FAF5] text-[#4A6355]">
                          {tx.status}
                        </span>
                      </td>
                      <td
                        className={`py-2.5 px-3 tabular-nums font-semibold ${
                          tx.pointsDelta >= 0 ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {tx.pointsDelta > 0 ? '+' : ''}
                        {tx.pointsDelta.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 tabular-nums">৳{tx.bdtEquivalent}</td>
                      <td className="py-2.5 px-3">
                        <p className="text-[#12261B]">{tx.reason}</p>
                        <p className="text-[10px] text-[#4A6355]">Rule: {tx.ruleVersion}</p>
                      </td>
                      <td className="py-2.5 px-3 text-[11px]">{tx.createdBy}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'rewards' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-xl border border-[#CCE5D4] p-4 space-y-3">
            <h3 className="text-sm font-semibold text-[#12261B]">Membership Tier Matrix</h3>
            {tiers.map((tier) => (
              <div
                key={tier.id}
                className="p-3 rounded-lg border border-[#E6F4EA] bg-[#F3FAF5] flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-bold text-[#12261B]">
                    {tier.name} ({tier.nameBn})
                  </p>
                  <p className="text-[11px] text-[#4A6355]">
                    Min Spend: ৳{tier.minAnnualSpendBdt.toLocaleString()} · Min Orders:{' '}
                    {tier.minCompletedOrders}
                  </p>
                </div>
                <span className="text-sm font-bold text-[#257D4C]">
                  {tier.earnRatePercent}% pts
                </span>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl border border-[#CCE5D4] p-4 space-y-3">
            <h3 className="text-sm font-semibold text-[#12261B]">Reward Catalog</h3>
            {rewards.map((rw) => (
              <div
                key={rw.id}
                className="p-3 rounded-lg border border-[#E6F4EA] flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-xs font-semibold text-[#12261B]">{rw.title}</p>
                  <p className="text-[11px] text-[#4A6355]">
                    {rw.pointsCost.toLocaleString()} pts · Value ৳{rw.valueBdt} · Min Tier:{' '}
                    {rw.minTier.toUpperCase()} · Zones: {rw.eligibleZones.join(', ')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleRewardActive(rw.id)}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                    rw.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {rw.active ? 'Active' : 'Paused'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'referrals' && (
        <div className="space-y-5">
          {fraudAlerts.length > 0 && (
            <div className="bg-white rounded-xl border border-amber-300 p-4 space-y-3">
              <h3 className="text-sm font-semibold text-amber-900">
                Anti-Abuse Manual Review Queue (Never auto-banned by IP alone)
              </h3>
              {fraudAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="p-3 rounded-lg bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="text-xs">
                    <p className="font-semibold text-[#12261B]">
                      {alert.customerName} · Signals: {alert.signals.join(', ')}
                    </p>
                    <p className="text-[11px] text-[#4A6355]">
                      Status: {alert.status} · Severity: {alert.severity}
                    </p>
                  </div>
                  {alert.status === 'open' && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onResolveFraudAlert(alert.id, 'approved_valid')}
                        className="px-2.5 py-1 rounded bg-emerald-600 text-white text-xs cursor-pointer"
                      >
                        Approve Valid
                      </button>
                      <button
                        type="button"
                        onClick={() => onResolveFraudAlert(alert.id, 'rejected_abuse')}
                        className="px-2.5 py-1 rounded bg-red-600 text-white text-xs cursor-pointer"
                      >
                        Reject Abuse
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="bg-white rounded-xl border border-[#CCE5D4] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F3FAF5] text-[#4A6355] border-b border-[#CCE5D4]">
                <tr>
                  <th className="py-2.5 px-3">Referrer</th>
                  <th className="py-2.5 px-3">Referee</th>
                  <th className="py-2.5 px-3">Code</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Rewards</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6F4EA]">
                {referrals.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-[#4A6355]">
                      No referrals recorded yet.
                    </td>
                  </tr>
                ) : (
                  referrals.map((ref) => (
                    <tr key={ref.id}>
                      <td className="py-2.5 px-3">{ref.referrerName}</td>
                      <td className="py-2.5 px-3">{ref.refereeName}</td>
                      <td className="py-2.5 px-3 font-mono">{ref.referralCode}</td>
                      <td className="py-2.5 px-3">{ref.status}</td>
                      <td className="py-2.5 px-3">
                        +{ref.referrerPointsAwarded} pts / ৳{ref.refereeDiscountBdt} off
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'plans' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-xl border border-[#CCE5D4] p-4 space-y-3">
            <h3 className="text-sm font-semibold text-[#12261B]">
              Monthly Rice Plans (Reminder-Only · No Auto-Charge)
            </h3>
            {ricePlans.length === 0 ? (
              <p className="text-xs text-[#4A6355]">No customer rice plans enrolled yet.</p>
            ) : (
              ricePlans.map((plan) => (
                <div key={plan.id} className="p-3 rounded-lg bg-[#F3FAF5] border border-[#CCE5D4] text-xs">
                  <div className="flex justify-between font-semibold">
                    <span>{plan.planName}</span>
                    <span className="text-[#257D4C]">{plan.status}</span>
                  </div>
                  <p className="text-[11px] text-[#4A6355] mt-1">
                    {plan.customerName} ({plan.deliveryZone}) · Every {plan.intervalDays} days · Next
                    reminder: {plan.nextReminderDate.slice(0, 10)}
                  </p>
                </div>
              ))
            )}
          </div>

          <div className="bg-white rounded-xl border border-[#CCE5D4] p-4 space-y-3">
            <h3 className="text-sm font-semibold text-[#12261B]">
              Consumption-Based Reorder Reminders ({reminders.length})
            </h3>
            {reminders.length === 0 ? (
              <p className="text-xs text-[#4A6355]">
                Click "Refresh Reorder Reminders" on Overview to calculate from delivered orders.
              </p>
            ) : (
              reminders.slice(0, 20).map((rem) => (
                <div key={rem.id} className="p-3 rounded-lg bg-[#F3FAF5] border border-[#CCE5D4] text-xs">
                  <p className="font-semibold text-[#12261B]">
                    {rem.customerName} — {rem.productName}
                  </p>
                  <p className="text-[11px] text-[#4A6355]">
                    Est. {rem.estimatedIntervalDays}d cycle · Due: {rem.predictedNextOrderDate.slice(0, 10)} ·{' '}
                    {rem.status}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <div className="bg-white rounded-xl border border-[#CCE5D4] p-5 space-y-4">
          <h3 className="text-sm font-semibold text-[#12261B]">
            Controlled Launch Feature Flags & Profit Guardrails
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {(
              [
                ['enabled', 'Master Loyalty Program Enabled'],
                ['pointsEarningEnabled', 'Points Earning on Verified Orders'],
                ['pointsRedemptionEnabled', 'Checkout Points Redemption'],
                ['membershipTiersEnabled', 'Automatic Membership Tiers'],
                ['referralProgramEnabled', 'Customer Referral Program'],
                ['reorderRemindersEnabled', 'Rice Reorder Reminders'],
                ['monthlyRicePlansEnabled', 'Monthly Rice Plans (Reminder Only)'],
                ['loyaltyCampaignsEnabled', 'Loyalty Double-Points Campaigns'],
                ['doublePointsPromoActive', '2x Points Promo Active Now'],
                [
                  'externalLoyaltyNotificationsEnabled',
                  'External Loyalty Alerts (WhatsApp/SMS)',
                ],
              ] as [keyof LoyaltyProgramConfig, string][]
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex items-center justify-between p-3 rounded-lg bg-[#F3FAF5] border border-[#CCE5D4] cursor-pointer"
              >
                <span className="font-medium text-[#12261B]">{label}</span>
                <input
                  type="checkbox"
                  checked={Boolean(config[key])}
                  onChange={(e) =>
                    onUpdateConfig({
                      ...config,
                      [key]: e.target.checked,
                      updatedAt: new Date().toISOString(),
                    })
                  }
                  className="accent-[#257D4C]"
                />
              </label>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
            <div>
              <label className="block text-[#4A6355] mb-1">Max Redemption % of Subtotal</label>
              <input
                type="number"
                min={1}
                max={20}
                value={config.maxOrderRedemptionPercent}
                onChange={(e) =>
                  onUpdateConfig({
                    ...config,
                    maxOrderRedemptionPercent: Math.max(1, Number(e.target.value) || 5),
                    updatedAt: new Date().toISOString(),
                  })
                }
                className="w-full px-3 py-2 border border-[#CCE5D4] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[#4A6355] mb-1">Min Contribution Margin Guard (%)</label>
              <input
                type="number"
                min={5}
                max={50}
                value={config.minContributionMarginPercent}
                onChange={(e) =>
                  onUpdateConfig({
                    ...config,
                    minContributionMarginPercent: Math.max(5, Number(e.target.value) || 12),
                    updatedAt: new Date().toISOString(),
                  })
                }
                className="w-full px-3 py-2 border border-[#CCE5D4] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[#4A6355] mb-1">Points Expiry (Months, FIFO)</label>
              <input
                type="number"
                min={3}
                max={36}
                value={config.pointsExpiryMonths}
                onChange={(e) =>
                  onUpdateConfig({
                    ...config,
                    pointsExpiryMonths: Math.max(3, Number(e.target.value) || 12),
                    updatedAt: new Date().toISOString(),
                  })
                }
                className="w-full px-3 py-2 border border-[#CCE5D4] rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
