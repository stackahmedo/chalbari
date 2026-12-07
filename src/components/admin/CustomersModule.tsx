import { FormEvent, useMemo, useState } from 'react';
import { Download, Search, ShieldCheck, X } from 'lucide-react';
import {
  CustomerActivityEvent,
  CustomerFeedbackRecord,
  CustomerPrivacyConfig,
  CustomerRecord,
  CustomerSegmentId,
  EnrichedCustomerProfile,
  Lang,
  OrderReceipt,
  RiceProduct,
  RiceReorderReminderRule,
} from '../../types';
import { formatBDT } from '../../data/translations';
import {
  buildEnrichedCustomers,
  computeConversionFunnel,
  computeProductInterestAnalytics,
  computeRetentionAndAttribution,
  DEFAULT_SEGMENTATION_THRESHOLDS,
  detectAbandonedCarts,
} from '../../utils/customerIntelligenceEngine';
import {
  DEFAULT_CUSTOMER_PRIVACY_CONFIG,
  DEFAULT_REORDER_REMINDER_RULES,
} from '../../data/customerIntelligenceDefaults';
import { maskPhone } from '../../utils/eventRegistry';
import { EmptyState, PaginationBar, StatusBadge } from './AdminUi';

export type CustomerIntelTab =
  | 'overview'
  | 'directory'
  | 'segments-rfm'
  | 'funnel-interest'
  | 'abandoned-reorder'
  | 'retention-attribution'
  | 'feedback-privacy';

interface CustomersModuleProps {
  lang: Lang;
  initialTab?: CustomerIntelTab;
  orders: OrderReceipt[];
  products?: RiceProduct[];
  customers: CustomerRecord[];
  activityEvents?: CustomerActivityEvent[];
  feedbackList?: CustomerFeedbackRecord[];
  reorderRules?: RiceReorderReminderRule[];
  privacyConfig?: CustomerPrivacyConfig;
  canViewUnmaskedContact?: boolean;
  onSaveCustomer: (customer: CustomerRecord) => void;
  onSaveFeedback?: (fb: CustomerFeedbackRecord) => void;
  onSaveReorderRule?: (rule: RiceReorderReminderRule) => void;
  onSavePrivacyConfig?: (cfg: CustomerPrivacyConfig) => void;
}

const SEGMENT_LABELS: Record<CustomerSegmentId, string> = {
  new_customers: 'New Customers',
  returning_customers: 'Returning',
  active_customers: 'Active (<=30d)',
  inactive_customers: 'Inactive (>=60d)',
  frequent_buyers: 'Frequent (3+)',
  high_value_customers: 'High-Value (৳10k+)',
  wholesale_customers: 'Wholesale',
  retail_customers: 'Retail',
  outstanding_balance: 'Outstanding Due',
  abandoned_carts: 'Abandoned Cart',
  category_interest: 'Category Interest',
};

export function CustomersModule({
  lang,
  initialTab = 'directory',
  orders,
  products = [],
  customers,
  activityEvents = [],
  feedbackList = [],
  reorderRules = DEFAULT_REORDER_REMINDER_RULES,
  privacyConfig = DEFAULT_CUSTOMER_PRIVACY_CONFIG,
  canViewUnmaskedContact = true,
  onSaveCustomer,
  onSaveFeedback,
  onSaveReorderRule,
  onSavePrivacyConfig,
}: CustomersModuleProps) {
  const [tab, setTab] = useState<CustomerIntelTab>(initialTab);
  const [search, setSearch] = useState('');
  const [segmentFilter, setSegmentFilter] = useState<'all' | CustomerSegmentId>('all');
  const [sortBy, setSortBy] = useState<'ltv' | 'orders' | 'recent'>('ltv');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [newTagInput, setNewTagInput] = useState('');
  const [supportNoteInput, setSupportNoteInput] = useState('');

  // Threshold config state
  const [thresholds, setThresholds] = useState(DEFAULT_SEGMENTATION_THRESHOLDS);

  const abandonedCarts = useMemo(
    () =>
      detectAbandonedCarts({
        activityEvents,
        customers,
        thresholdMinutes: thresholds.abandonedCartMinutes,
      }),
    [activityEvents, customers, thresholds.abandonedCartMinutes]
  );

  const enrichedCustomers = useMemo(
    () =>
      buildEnrichedCustomers({
        customers,
        orders,
        products,
        abandonedCarts,
        thresholds,
      }),
    [abandonedCarts, customers, orders, products, thresholds]
  );

  const funnel = useMemo(
    () => computeConversionFunnel({ activityEvents, orders }),
    [activityEvents, orders]
  );

  const productInterest = useMemo(
    () => computeProductInterestAnalytics({ activityEvents, products, orders }),
    [activityEvents, orders, products]
  );

  const retention = useMemo(
    () => computeRetentionAndAttribution({ enrichedCustomers, activityEvents, orders }),
    [activityEvents, enrichedCustomers, orders]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = enrichedCustomers.filter((c) => {
      if (segmentFilter !== 'all' && !c.segments.includes(segmentFilter)) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        c.id.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'ltv') return b.lifetimeValueBdt - a.lifetimeValueBdt;
      if (sortBy === 'orders') return b.completedOrders - a.completedOrders;
      return (b.lastActivityAt ?? '').localeCompare(a.lastActivityAt ?? '');
    });
  }, [enrichedCustomers, search, segmentFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const selectedCustomer: EnrichedCustomerProfile | null = useMemo(
    () => enrichedCustomers.find((c) => c.id === selectedCustomerId) ?? null,
    [enrichedCustomers, selectedCustomerId]
  );

  const selectedCustomerOrders = useMemo(() => {
    if (!selectedCustomer) return [];
    return orders.filter((o) => o.phone.trim() === selectedCustomer.phone.trim());
  }, [orders, selectedCustomer]);

  const displayPhone = (phone: string) =>
    canViewUnmaskedContact && !privacyConfig.maskPhoneInDirectoryForNonOwners
      ? phone
      : canViewUnmaskedContact
      ? phone
      : maskPhone(phone);

  const exportCsv = () => {
    const header = [
      'Customer ID',
      'Name',
      'Phone',
      'Type',
      'Completed Orders',
      'Lifetime Value (BDT)',
      'Outstanding Balance (BDT)',
      'RFM Score',
      'RFM Segment',
    ];
    const rows = filtered.map((c) => [
      c.id,
      c.name,
      displayPhone(c.phone),
      c.classification,
      c.completedOrders,
      c.lifetimeValueBdt,
      c.outstandingBalanceBdt,
      `${c.rfm.rScore}/${c.rfm.fScore}/${c.rfm.mScore}`,
      c.rfm.rfmLabel,
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chalbari-customer-intelligence-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUpdateSelectedCustomer = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return;
    const tagPart = newTagInput.trim() ? ` #${newTagInput.trim().replace(/^#/, '')}` : '';
    const notePart = supportNoteInput.trim() ? ` | ${supportNoteInput.trim()}` : '';
    onSaveCustomer({
      ...selectedCustomer,
      notes: `${selectedCustomer.notes}${tagPart}${notePart}`.trim(),
    });
    setNewTagInput('');
    setSupportNoteInput('');
  };

  const estimatedActiveSessions = useMemo(() => {
    const cutoff = Date.now() - 30 * 60 * 1000;
    const activeSet = new Set(
      activityEvents
        .filter((e) => new Date(e.createdAt).getTime() >= cutoff)
        .map((e) => e.sessionHash)
    );
    return activeSet.size;
  }, [activityEvents]);

  const authenticatedActiveCount = useMemo(() => {
    const cutoff = Date.now() - 30 * 60 * 1000;
    const authSet = new Set(
      activityEvents
        .filter((e) => e.customerId && new Date(e.createdAt).getTime() >= cutoff)
        .map((e) => e.customerId!)
    );
    return authSet.size;
  }, [activityEvents]);

  return (
    <div className="space-y-4">
      {/* Sub-navigation */}
      <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-2 flex flex-wrap gap-1">
        {(
          [
            { id: 'overview', label: 'Overview & Live Activity' },
            { id: 'directory', label: 'Directory & Profiles' },
            { id: 'segments-rfm', label: 'Segments & RFM' },
            { id: 'funnel-interest', label: 'Funnel & Product Interest' },
            { id: 'abandoned-reorder', label: 'Abandoned Carts & Reorder' },
            { id: 'retention-attribution', label: 'Retention & Attribution' },
            { id: 'feedback-privacy', label: 'Feedback & Privacy' },
          ] as { id: CustomerIntelTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
              tab === t.id
                ? 'bg-[#E6F4EA] text-[#137333] font-semibold'
                : 'text-[var(--adm-text-muted)] hover:bg-[var(--adm-surface-alt)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. OVERVIEW & LIVE WEBSITE ACTIVITY */}
      {tab === 'overview' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: 'Total Customers', value: enrichedCustomers.length },
              {
                label: 'Returning Customers',
                value: enrichedCustomers.filter((c) => c.completedOrders >= 2).length,
              },
              {
                label: 'Est. Active Sessions (30m)',
                value: `${estimatedActiveSessions} (est.)`,
              },
              {
                label: 'Authenticated Active',
                value: authenticatedActiveCount,
              },
              {
                label: 'Repeat Purchase Rate',
                value: `${retention.repeatPurchaseRatePct}%`,
              },
              {
                label: 'Abandoned Carts (60m+)',
                value: abandonedCarts.length,
              },
            ].map((k) => (
              <div
                key={k.label}
                className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3"
              >
                <p className="text-[11px] text-[var(--adm-text-muted)]">{k.label}</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">{k.value}</p>
              </div>
            ))}
          </div>

          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Recent Authorized Activity Timeline</h3>
              <span className="text-[11px] text-[var(--adm-text-muted)]">
                Estimated active sessions kept separate from verified authenticated users
              </span>
            </div>
            {activityEvents.length === 0 ? (
              <p className="text-[var(--adm-text-muted)] py-6 text-center">
                No storefront session events captured yet. Events batch safely without blocking checkout.
              </p>
            ) : (
              <div className="divide-y divide-[var(--adm-border)] max-h-64 overflow-y-auto">
                {activityEvents.slice(0, 15).map((ev) => (
                  <div key={ev.id} className="py-2 flex items-center justify-between gap-2">
                    <div>
                      <span className="font-mono font-semibold text-[#188038]">{ev.eventName}</span>
                      <span className="ml-2 text-[11px] text-[var(--adm-text-muted)]">
                        Session {ev.sessionHash.slice(0, 8)} · {ev.referringChannel ?? 'direct'}
                      </span>
                    </div>
                    <span className="text-[11px] text-[var(--adm-text-muted)] tabular-nums">
                      {new Date(ev.createdAt).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. DIRECTORY & PROFILES */}
      {tab === 'directory' && (
        <div className="space-y-4">
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="w-3.5 h-3.5 text-[var(--adm-text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder={lang === 'en' ? 'Search customer ID, name, phone...' : 'গ্রাহক খুঁজুন...'}
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-[var(--adm-surface-alt)] border border-[var(--adm-border)] rounded-lg"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={segmentFilter}
                onChange={(e) => {
                  setSegmentFilter(e.target.value as 'all' | CustomerSegmentId);
                  setPage(1);
                }}
                className="px-2.5 py-1.5 text-xs bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg"
              >
                <option value="all">All Segments ({enrichedCustomers.length})</option>
                {(Object.keys(SEGMENT_LABELS) as CustomerSegmentId[]).map((seg) => (
                  <option key={seg} value={seg}>
                    {SEGMENT_LABELS[seg]}
                  </option>
                ))}
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'ltv' | 'orders' | 'recent')}
                className="px-2.5 py-1.5 text-xs bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg"
              >
                <option value="ltv">Sort: Lifetime Value</option>
                <option value="orders">Sort: Completed Orders</option>
                <option value="recent">Sort: Last Activity</option>
              </select>
              <button
                type="button"
                onClick={exportCsv}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--adm-border)] text-xs font-medium cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
            </div>
          </div>

          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg overflow-hidden">
            {paginated.length === 0 ? (
              <EmptyState title="No customers match filters" description="Try another search or segment." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[var(--adm-border)] bg-[var(--adm-surface-alt)] text-[11px] font-semibold uppercase text-[var(--adm-text-muted)]">
                      <th className="py-2.5 px-3">Customer</th>
                      <th className="py-2.5 px-3">RFM</th>
                      <th className="py-2.5 px-3 text-right">Completed</th>
                      <th className="py-2.5 px-3 text-right">Lifetime Value</th>
                      <th className="py-2.5 px-3 text-right">Due</th>
                      <th className="py-2.5 px-3">Delivery</th>
                      <th className="py-2.5 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--adm-border)]">
                    {paginated.map((c) => (
                      <tr
                        key={c.id}
                        onClick={() => setSelectedCustomerId(c.id)}
                        className="hover:bg-[var(--adm-surface-alt)] cursor-pointer"
                      >
                        <td className="py-2.5 px-3">
                          <p className="font-semibold text-[var(--adm-text)]">{c.name}</p>
                          <p className="text-[11px] text-[var(--adm-text-muted)] tabular-nums">
                            {c.id} · {displayPhone(c.phone)}
                          </p>
                        </td>
                        <td className="py-2.5 px-3">
                          <StatusBadge tone={c.rfm.rfmLabel === 'Champions' || c.rfm.rfmLabel === 'Loyal' ? 'green' : 'neutral'}>
                            {`${c.rfm.rfmLabel} (${c.rfm.totalScore}/15)`}
                          </StatusBadge>
                        </td>
                        <td className="py-2.5 px-3 text-right tabular-nums">
                          {c.completedOrders} / {c.totalOrders}
                        </td>
                        <td className="py-2.5 px-3 text-right font-semibold tabular-nums">
                          {formatBDT(c.lifetimeValueBdt, lang)}
                        </td>
                        <td className="py-2.5 px-3 text-right tabular-nums text-[#D93025]">
                          {c.outstandingBalanceBdt > 0 ? formatBDT(c.outstandingBalanceBdt, lang) : '৳0'}
                        </td>
                        <td className="py-2.5 px-3 text-[11px] text-[var(--adm-text-muted)]">
                          {c.preferredDeliveryMethod}
                        </td>
                        <td className="py-2.5 px-3">
                          <StatusBadge tone={c.accountStatus === 'active' ? 'green' : 'red'}>
                            {c.accountStatus}
                          </StatusBadge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <PaginationBar
              lang={lang}
              page={page}
              totalPages={totalPages}
              totalItems={filtered.length}
              onPageChange={setPage}
            />
          </div>

          {/* Comprehensive Customer Profile Panel */}
          {selectedCustomer && (
            <div className="bg-[var(--adm-surface)] border border-[#188038]/40 rounded-lg p-4 space-y-3 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-semibold">{selectedCustomer.name} ({selectedCustomer.id})</h4>
                  <p className="text-[11px] text-[var(--adm-text-muted)]">
                    Phone: {displayPhone(selectedCustomer.phone)} · Consent: {selectedCustomer.marketingConsent ? 'Granted' : 'Opted out'} · RFM: {selectedCustomer.rfm.explanation}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCustomerId(null)}
                  className="p-1 rounded hover:bg-[var(--adm-surface-alt)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-2.5 rounded bg-[var(--adm-surface-alt)] border border-[var(--adm-border)]">
                  <p className="font-semibold mb-1">Saved Addresses</p>
                  <p className="text-[11px] text-[var(--adm-text-muted)]">
                    {selectedCustomer.addresses.join(' | ') || 'No address saved'}
                  </p>
                </div>
                <div className="p-2.5 rounded bg-[var(--adm-surface-alt)] border border-[var(--adm-border)]">
                  <p className="font-semibold mb-1">Financial Summary</p>
                  <p className="text-[11px] text-[var(--adm-text-muted)] tabular-nums">
                    Net LTV: ৳{selectedCustomer.lifetimeValueBdt} · Refunded: ৳{selectedCustomer.refundedBdt} · Due: ৳{selectedCustomer.outstandingBalanceBdt}
                  </p>
                </div>
                <div className="p-2.5 rounded bg-[var(--adm-surface-alt)] border border-[var(--adm-border)]">
                  <p className="font-semibold mb-1">Orders ({selectedCustomerOrders.length})</p>
                  <p className="text-[11px] text-[var(--adm-text-muted)]">
                    {selectedCustomerOrders.slice(0, 3).map((o) => `#${o.id} (${o.status})`).join(', ') || 'None'}
                  </p>
                </div>
              </div>
              <form onSubmit={handleUpdateSelectedCustomer} className="flex flex-wrap gap-2 items-center pt-1">
                <input
                  value={newTagInput}
                  onChange={(e) => setNewTagInput(e.target.value)}
                  placeholder="Add #tag (e.g. vip, wholesale)"
                  className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface)]"
                />
                <input
                  value={supportNoteInput}
                  onChange={(e) => setSupportNoteInput(e.target.value)}
                  placeholder="Add support note..."
                  className="flex-1 min-w-[200px] px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface)]"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded bg-[#188038] text-white font-semibold cursor-pointer"
                >
                  Save Note / Tag
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* 3. SEGMENTS & RFM ANALYSIS */}
      {tab === 'segments-rfm' && (
        <div className="space-y-4 text-xs">
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
            <h3 className="text-sm font-semibold">Configurable Segmentation Thresholds</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Active Within (Days)</label>
                <input
                  type="number"
                  value={thresholds.activeWithinDays}
                  onChange={(e) => setThresholds({ ...thresholds, activeWithinDays: Number(e.target.value) })}
                  className="w-full px-2 py-1.5 rounded border border-[var(--adm-border)] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Frequent Min Orders</label>
                <input
                  type="number"
                  value={thresholds.frequentMinOrders}
                  onChange={(e) => setThresholds({ ...thresholds, frequentMinOrders: Number(e.target.value) })}
                  className="w-full px-2 py-1.5 rounded border border-[var(--adm-border)] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">High-Value Min (৳)</label>
                <input
                  type="number"
                  value={thresholds.highValueMinBdt}
                  onChange={(e) => setThresholds({ ...thresholds, highValueMinBdt: Number(e.target.value) })}
                  className="w-full px-2 py-1.5 rounded border border-[var(--adm-border)] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Abandoned Cart (Min)</label>
                <input
                  type="number"
                  value={thresholds.abandonedCartMinutes}
                  onChange={(e) => setThresholds({ ...thresholds, abandonedCartMinutes: Number(e.target.value) })}
                  className="w-full px-2 py-1.5 rounded border border-[var(--adm-border)] tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(Object.keys(SEGMENT_LABELS) as CustomerSegmentId[]).map((seg) => {
              const count = enrichedCustomers.filter((c) => c.segments.includes(seg)).length;
              return (
                <button
                  key={seg}
                  type="button"
                  onClick={() => {
                    setSegmentFilter(seg);
                    setTab('directory');
                  }}
                  className="text-left bg-[var(--adm-surface)] border border-[var(--adm-border)] hover:border-[#188038] rounded-lg p-3 cursor-pointer"
                >
                  <p className="text-[11px] text-[var(--adm-text-muted)]">{SEGMENT_LABELS[seg]}</p>
                  <p className="mt-1 text-lg font-semibold tabular-nums">{count}</p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. CONVERSION FUNNEL & PRODUCT INTEREST */}
      {tab === 'funnel-interest' && (
        <div className="space-y-4 text-xs">
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Purchase Conversion Funnel (Deduplicated Sessions)</h3>
              <StatusBadge tone="green">{`Overall: ${funnel.overallConversionPct}%`}</StatusBadge>
            </div>
            <div className="divide-y divide-[var(--adm-border)]">
              {funnel.stages.map((st) => (
                <div key={st.stage} className="py-2 flex items-center justify-between">
                  <span className="font-medium">{st.stage}</span>
                  <div className="flex items-center gap-4 tabular-nums">
                    <span className="font-semibold">{st.count}</span>
                    <span className="text-[#188038] w-20 text-right">{st.stageConversionPct}% conv</span>
                    <span className="text-[#D93025] w-20 text-right">{st.dropOffPct}% drop</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2">
            <h3 className="text-sm font-semibold">Product Interest & Search Gaps</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--adm-border)] text-[11px] text-[var(--adm-text-muted)]">
                    <th className="py-2">Product</th>
                    <th className="py-2 text-right">Views</th>
                    <th className="py-2 text-right">Cart Adds</th>
                    <th className="py-2 text-right">Cart Removals</th>
                    <th className="py-2 text-right">Purchased</th>
                    <th className="py-2 text-right">Conv %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--adm-border)]">
                  {productInterest.productRows.slice(0, 10).map((r) => (
                    <tr key={r.productId}>
                      <td className="py-2 font-medium">{r.name}</td>
                      <td className="py-2 text-right tabular-nums">{r.views}</td>
                      <td className="py-2 text-right tabular-nums">{r.adds}</td>
                      <td className="py-2 text-right tabular-nums">{r.removes}</td>
                      <td className="py-2 text-right tabular-nums font-semibold">{r.purchases}</td>
                      <td className="py-2 text-right tabular-nums">{r.conversionPct}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 5. ABANDONED CARTS & REORDER REMINDERS */}
      {tab === 'abandoned-reorder' && (
        <div className="space-y-4 text-xs">
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2">
            <h3 className="text-sm font-semibold">Abandoned Carts (&ge;{thresholds.abandonedCartMinutes}m inactivity)</h3>
            {abandonedCarts.length === 0 ? (
              <p className="text-[var(--adm-text-muted)] py-4 text-center">No abandoned carts detected.</p>
            ) : (
              <div className="divide-y divide-[var(--adm-border)]">
                {abandonedCarts.map((c) => (
                  <div key={c.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold">{c.customerName} · ৳{c.estimatedValueBdt}</p>
                      <p className="text-[11px] text-[var(--adm-text-muted)]">
                        Products: {c.productIds.join(', ')} · Consent: {c.marketingConsent ? 'Yes' : 'No'}
                      </p>
                    </div>
                    <StatusBadge tone={c.marketingConsent ? 'amber' : 'neutral'}>{c.recoveryStatus}</StatusBadge>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2">
            <h3 className="text-sm font-semibold">Rice Reorder Reminder Rules (Outbound Disabled Until Approved)</h3>
            {reorderRules.map((r) => (
              <div key={r.id} className="p-2.5 rounded border border-[var(--adm-border)] flex items-center justify-between">
                <div>
                  <p className="font-medium">
                    Product {r.productId} ({r.packWeightKg}kg) → Remind after {r.intervalDays} days
                  </p>
                  <p className="text-[11px] text-[var(--adm-text-muted)]">
                    Max {r.maxRemindersPerCustomer} reminders · Requires marketing consent: {r.requireMarketingConsent ? 'Yes' : 'No'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSaveReorderRule?.({ ...r, enabled: !r.enabled })}
                  className="px-2.5 py-1 rounded border border-[var(--adm-border)] cursor-pointer"
                >
                  {r.enabled ? 'Enabled (Consent-Only)' : 'Paused'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. RETENTION & ATTRIBUTION */}
      {tab === 'retention-attribution' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2">
            <h3 className="text-sm font-semibold">Cohort Retention (Completed Purchases Only)</h3>
            {retention.cohorts.map((co) => (
              <div key={co.month} className="py-1.5 flex items-center justify-between border-b border-[var(--adm-border)]">
                <span>Cohort {co.month}</span>
                <span className="tabular-nums font-semibold">
                  {co.repeatCustomers}/{co.customers} repeat ({co.retentionPct}%)
                </span>
              </div>
            ))}
          </div>
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2">
            <h3 className="text-sm font-semibold">Marketing Channel Attribution</h3>
            {retention.attribution.length === 0 ? (
              <p className="text-[var(--adm-text-muted)] py-4 text-center">No attribution sessions recorded yet.</p>
            ) : (
              retention.attribution.map((a) => (
                <div key={a.channel} className="py-1.5 flex items-center justify-between border-b border-[var(--adm-border)]">
                  <span className="capitalize font-medium">{a.channel}</span>
                  <span className="tabular-nums">
                    {a.sessions} sessions · {a.views} views · {a.checkouts} checkouts
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 7. FEEDBACK & PRIVACY */}
      {tab === 'feedback-privacy' && (
        <div className="space-y-4 text-xs">
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
            <h3 className="text-sm font-semibold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#188038]" />
              Privacy & Retention Controls
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Raw Anonymous Events (Days)</label>
                <input
                  type="number"
                  value={privacyConfig.rawAnonymousRetentionDays}
                  onChange={(e) =>
                    onSavePrivacyConfig?.({ ...privacyConfig, rawAnonymousRetentionDays: Number(e.target.value) })
                  }
                  className="w-full px-2 py-1.5 rounded border border-[var(--adm-border)] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Aggregated Rollups (Months)</label>
                <input
                  type="number"
                  value={privacyConfig.aggregatedRollupMonths}
                  onChange={(e) =>
                    onSavePrivacyConfig?.({ ...privacyConfig, aggregatedRollupMonths: Number(e.target.value) })
                  }
                  className="w-full px-2 py-1.5 rounded border border-[var(--adm-border)] tabular-nums"
                />
              </div>
              <label className="flex items-center gap-2 cursor-pointer pt-4">
                <input
                  type="checkbox"
                  checked={privacyConfig.requireConsentForMarketingRecovery}
                  onChange={(e) =>
                    onSavePrivacyConfig?.({
                      ...privacyConfig,
                      requireConsentForMarketingRecovery: e.target.checked,
                    })
                  }
                />
                Require Consent for Recovery
              </label>
            </div>
          </div>

          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2">
            <h3 className="text-sm font-semibold">Customer Feedback & Moderation ({feedbackList.length})</h3>
            {feedbackList.length === 0 ? (
              <p className="text-[var(--adm-text-muted)] py-4 text-center">No customer feedback submitted yet.</p>
            ) : (
              feedbackList.map((fb) => (
                <div key={fb.id} className="py-2 flex items-center justify-between border-b border-[var(--adm-border)]">
                  <div>
                    <p className="font-semibold">{fb.customerName} · {fb.rating}/5 ({fb.category})</p>
                    <p className="text-[11px] text-[var(--adm-text-muted)]">{fb.comment}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge tone={fb.moderationStatus === 'approved' ? 'green' : 'amber'}>{fb.moderationStatus}</StatusBadge>
                    {fb.moderationStatus === 'pending' && onSaveFeedback && (
                      <button
                        type="button"
                        onClick={() => onSaveFeedback({ ...fb, moderationStatus: 'approved' })}
                        className="px-2 py-1 rounded border border-[var(--adm-border)] cursor-pointer"
                      >
                        Approve
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
