import { FormEvent, useMemo, useState } from 'react';
import {
  ClipboardCheck,
  PackageCheck,
  Power,
  ShieldAlert,
} from 'lucide-react';
import {
  BusinessOperatingMode,
  CustomerRecord,
  ExpenseRecord,
  InventoryMovementType,
  JournalEntry,
  Lang,
  LaunchApprovalGate,
  LaunchEmergencyControls,
  OrderReceipt,
  PackagingQcChecklistRecord,
  PhysicalInventoryCountRecord,
  RiceProduct,
  SoftLaunchConfig,
} from '../../types';
import {
  classifyOperationalRecords,
  computeDailyClosingSummaryDhaka,
  computeInventoryReconciliation,
  verifyProductLaunchReadiness,
} from '../../utils/launchReadinessEngine';
import { StatusBadge } from './AdminUi';

interface LaunchControlModuleProps {
  lang: Lang;
  isOwnerOrAdmin: boolean;
  operatingMode: BusinessOperatingMode;
  softLaunch: SoftLaunchConfig;
  emergency: LaunchEmergencyControls;
  gates: LaunchApprovalGate[];
  physicalCounts: PhysicalInventoryCountRecord[];
  qcLogs: PackagingQcChecklistRecord[];
  products: RiceProduct[];
  orders: OrderReceipt[];
  customers: CustomerRecord[];
  expenses: ExpenseRecord[];
  journalEntries: JournalEntry[];
  onChangeOperatingMode: (mode: BusinessOperatingMode) => void;
  onSaveSoftLaunch: (cfg: SoftLaunchConfig) => void;
  onSaveEmergency: (next: LaunchEmergencyControls) => void;
  onApproveGate: (gateId: LaunchApprovalGate['id'], evidenceNote: string) => { ok: boolean; error?: string };
  onRecordPhysicalCount: (count: PhysicalInventoryCountRecord) => void;
  onApproveInventoryAdjustment: (params: {
    productId: string;
    type: InventoryMovementType;
    quantityDelta: number;
    referenceId: string;
    reason: string;
  }) => { ok: boolean; error?: string };
  onSaveQcLog: (log: PackagingQcChecklistRecord) => void;
}

export function LaunchControlModule({
  isOwnerOrAdmin,
  operatingMode,
  softLaunch,
  emergency,
  gates,
  physicalCounts,
  qcLogs,
  products,
  orders,
  customers,
  expenses,
  journalEntries,
  onChangeOperatingMode,
  onSaveSoftLaunch,
  onSaveEmergency,
  onApproveGate,
  onRecordPhysicalCount,
  onApproveInventoryAdjustment,
  onSaveQcLog,
}: LaunchControlModuleProps) {
  const [subTab, setSubTab] = useState<
    'readiness' | 'modes-soft-launch' | 'inventory-pricing' | 'data-qc-sop' | 'closing-emergency'
  >('readiness');
  const [notice, setNotice] = useState<string | null>(null);
  const [gateEvidence, setGateEvidence] = useState<Record<string, string>>({});

  // Physical count input
  const [countProdId, setCountProdId] = useState(products[0]?.id ?? '');
  const [countQty, setCountQty] = useState(products[0]?.stockSacks ?? 0);
  const [countDamaged, setCountDamaged] = useState(0);
  const [countLoc, setCountLoc] = useState('Saidpur Main Store');

  // QC checklist
  const [qcOrderId, setQcOrderId] = useState(orders[0]?.id ?? '');
  const [qcPackages, setQcPackages] = useState(1);

  const productReadiness = useMemo(() => verifyProductLaunchReadiness(products), [products]);
  const reconciliation = useMemo(
    () => computeInventoryReconciliation({ products, physicalCounts }),
    [physicalCounts, products]
  );
  const recordClassification = useMemo(
    () =>
      classifyOperationalRecords({
        orders,
        customers,
        products,
        expenses,
        journalEntries,
      }),
    [customers, expenses, journalEntries, orders, products]
  );
  const dailyClosing = useMemo(
    () => computeDailyClosingSummaryDhaka({ orders, expenses, products }),
    [expenses, orders, products]
  );

  const approvedGatesCount = gates.filter((g) => g.status === 'approved').length;
  const readyProductsCount = productReadiness.filter((p) => p.ready).length;

  const handlePhysicalCountSubmit = (e: FormEvent) => {
    e.preventDefault();
    const prod = products.find((p) => p.id === countProdId);
    if (!prod) return;
    const packKg = prod.packs[0]?.weightKg ?? 25;
    const unitCost = prod.purchasePriceBdt ?? Math.round((prod.packs[0]?.priceBdt ?? 0) * 0.78);
    const diff = countQty - prod.stockSacks;
    onRecordPhysicalCount({
      id: `phys-${Date.now()}`,
      productId: prod.id,
      sku: prod.sku ?? prod.id,
      productName: prod.name.en,
      unit: packKg <= 10 ? 'pack' : 'sack',
      packWeightKg: packKg,
      systemQty: prod.stockSacks,
      physicalQty: countQty,
      reservedQty: prod.reservedSacks ?? 0,
      damagedQty: countDamaged,
      availableQty: Math.max(0, countQty - (prod.reservedSacks ?? 0) - countDamaged),
      discrepancyQty: diff,
      unitCostBdt: unitCost,
      valuationDiffBdt: diff * unitCost,
      storageLocation: countLoc,
      countedBy: 'tohriyo',
      status: diff === 0 ? 'approved' : 'pending_review',
      countedAt: new Date().toISOString(),
    });
    setNotice(`Physical count recorded for ${prod.name.en} (discrepancy: ${diff}).`);
  };

  return (
    <div className="space-y-4 text-xs">
      {/* Header Banner */}
      <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <PackageCheck className="w-4 h-4 text-[#188038]" />
          <span className="font-semibold text-sm">Launch Control Center (Phase 7.7)</span>
          <StatusBadge tone={operatingMode === 'public_launch' ? 'green' : 'amber'}>
            {`Mode: ${operatingMode}`}
          </StatusBadge>
          <StatusBadge tone={approvedGatesCount === gates.length ? 'green' : 'neutral'}>
            {`Gates Approved: ${approvedGatesCount}/${gates.length}`}
          </StatusBadge>
        </div>
        <span className="text-[11px] text-[var(--adm-text-muted)]">
          Phase 8 POS: Paused · Home Delivery: Saidpur Pourashava Only
        </span>
      </div>

      {/* Sub-tabs */}
      <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-2 flex flex-wrap gap-1">
        {(
          [
            { id: 'readiness', label: 'Approval Gates (A–J)' },
            { id: 'modes-soft-launch', label: 'Operating Modes & Soft Launch' },
            { id: 'inventory-pricing', label: 'Catalog, Pricing & Physical Stock' },
            { id: 'data-qc-sop', label: 'Test Data, QC & Bengali SOPs' },
            { id: 'closing-emergency', label: 'Daily Closing & Emergency Controls' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`px-2.5 py-1.5 rounded-lg font-medium cursor-pointer ${
              subTab === t.id
                ? 'bg-[#E6F4EA] text-[#137333] font-semibold'
                : 'text-[var(--adm-text-muted)] hover:bg-[var(--adm-surface-alt)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {notice && (
        <div className="bg-[#E6F4EA] border border-[#188038]/30 text-[#137333] px-3 py-2 rounded-lg flex items-center justify-between">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)} className="underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* 1. LAUNCH APPROVAL GATES */}
      {subTab === 'readiness' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3">
              <p className="text-[11px] text-[var(--adm-text-muted)]">Verified Catalog Products</p>
              <p className="text-lg font-semibold mt-1 tabular-nums">{readyProductsCount} / {products.length}</p>
            </div>
            <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3">
              <p className="text-[11px] text-[var(--adm-text-muted)]">Gates Approved</p>
              <p className="text-lg font-semibold mt-1 tabular-nums">{approvedGatesCount} / {gates.length}</p>
            </div>
            <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3">
              <p className="text-[11px] text-[var(--adm-text-muted)]">Soft Launch Cap</p>
              <p className="text-lg font-semibold mt-1 tabular-nums">{softLaunch.maxDailyOrders} orders/day</p>
            </div>
            <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3">
              <p className="text-[11px] text-[var(--adm-text-muted)]">Demo/Test Orders Flagged</p>
              <p className="text-lg font-semibold mt-1 tabular-nums">{recordClassification.orders.testDemo}</p>
            </div>
          </div>

          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg divide-y divide-[var(--adm-border)]">
            {gates.map((g) => (
              <div key={g.id} className="p-3 flex flex-wrap items-center justify-between gap-3">
                <div className="max-w-xl">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{g.code}: {g.title}</span>
                    <StatusBadge tone={g.status === 'approved' ? 'green' : 'amber'}>{g.status}</StatusBadge>
                  </div>
                  <p className="text-[11px] text-[var(--adm-text-muted)] mt-0.5">{g.description}</p>
                  {g.evidenceNote && (
                    <p className="text-[11px] text-[#188038] mt-0.5">
                      Evidence ({g.approvedBy}): {g.evidenceNote}
                    </p>
                  )}
                </div>
                {g.status !== 'approved' && isOwnerOrAdmin && (
                  <div className="flex items-center gap-1.5">
                    <input
                      value={gateEvidence[g.id] ?? ''}
                      onChange={(e) => setGateEvidence((prev) => ({ ...prev, [g.id]: e.target.value }))}
                      placeholder="Verification evidence note..."
                      className="px-2 py-1 rounded border border-[var(--adm-border)] w-48"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const res = onApproveGate(g.id, gateEvidence[g.id] ?? '');
                        setNotice(res.ok ? `${g.code} approved & logged.` : res.error ?? 'Evidence required');
                      }}
                      className="px-2.5 py-1 rounded bg-[#188038] text-white font-semibold cursor-pointer"
                    >
                      Approve Gate
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. OPERATING MODES & SOFT LAUNCH */}
      {subTab === 'modes-soft-launch' && (
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-4">
          <div className="space-y-2">
            <h3 className="text-sm font-semibold">Centralized Business Operating Mode (Audit Logged)</h3>
            <select
              disabled={!isOwnerOrAdmin}
              value={operatingMode}
              onChange={(e) => {
                onChangeOperatingMode(e.target.value as BusinessOperatingMode);
                setNotice(`Operating mode updated to "${e.target.value}" and recorded in audit logs.`);
              }}
              className="px-3 py-1.5 rounded border border-[var(--adm-border)]"
            >
              <option value="development">Development</option>
              <option value="staging">Staging</option>
              <option value="coming_soon">Coming Soon (Checkout Blocked)</option>
              <option value="catalog_only">Catalog Only (Checkout Blocked)</option>
              <option value="internal_testing">Internal Testing</option>
              <option value="soft_launch">Controlled Soft Launch (Saidpur Local Only)</option>
              <option value="public_launch">Public Launch (https://chalbari.com)</option>
              <option value="maintenance">Maintenance Mode (Existing Orders Preserved)</option>
              <option value="checkout_suspended">Emergency Checkout Suspension</option>
            </select>
          </div>

          <div className="pt-3 border-t border-[var(--adm-border)] space-y-3">
            <h4 className="font-semibold">Soft Launch Capacity & Restrictions</h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Max Daily Orders</label>
                <input
                  type="number"
                  min={1}
                  value={softLaunch.maxDailyOrders}
                  onChange={(e) => onSaveSoftLaunch({ ...softLaunch, maxDailyOrders: Number(e.target.value) })}
                  className="w-full px-2 py-1.5 rounded border border-[var(--adm-border)] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Max Order Weight (kg)</label>
                <input
                  type="number"
                  min={1}
                  value={softLaunch.maxOrderWeightKg}
                  onChange={(e) => onSaveSoftLaunch({ ...softLaunch, maxOrderWeightKg: Number(e.target.value) })}
                  className="w-full px-2 py-1.5 rounded border border-[var(--adm-border)] tabular-nums"
                />
              </div>
              <label className="flex items-center gap-2 pt-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={softLaunch.localDeliveryOnly}
                  onChange={(e) => onSaveSoftLaunch({ ...softLaunch, localDeliveryOnly: e.target.checked })}
                />
                Saidpur Local Only (Pause Courier)
              </label>
            </div>
          </div>
        </div>
      )}

      {/* 3. CATALOG, PRICING & PHYSICAL INVENTORY RECONCILIATION */}
      {subTab === 'inventory-pricing' && (
        <div className="space-y-4">
          <form
            onSubmit={handlePhysicalCountSubmit}
            className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 grid grid-cols-1 sm:grid-cols-5 gap-2 items-end"
          >
            <div>
              <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Product / SKU</label>
              <select
                value={countProdId}
                onChange={(e) => setCountProdId(e.target.value)}
                className="w-full px-2 py-1.5 rounded border border-[var(--adm-border)]"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name.en}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Physical Qty</label>
              <input type="number" min={0} value={countQty} onChange={(e) => setCountQty(Number(e.target.value))} className="w-full px-2 py-1.5 rounded border border-[var(--adm-border)] tabular-nums" />
            </div>
            <div>
              <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Damaged Qty</label>
              <input type="number" min={0} value={countDamaged} onChange={(e) => setCountDamaged(Number(e.target.value))} className="w-full px-2 py-1.5 rounded border border-[var(--adm-border)] tabular-nums" />
            </div>
            <div>
              <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Storage Location</label>
              <input value={countLoc} onChange={(e) => setCountLoc(e.target.value)} className="w-full px-2 py-1.5 rounded border border-[var(--adm-border)]" />
            </div>
            <button type="submit" className="py-1.5 px-3 rounded bg-[#188038] text-white font-semibold cursor-pointer">
              Record Count
            </button>
          </form>

          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--adm-border)] bg-[var(--adm-surface-alt)] text-[11px] text-[var(--adm-text-muted)]">
                  <th className="py-2 px-3">Product (Unit)</th>
                  <th className="py-2 px-3 text-right">System</th>
                  <th className="py-2 px-3 text-right">Physical</th>
                  <th className="py-2 px-3 text-right">Diff</th>
                  <th className="py-2 px-3 text-right">Val. Diff</th>
                  <th className="py-2 px-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--adm-border)]">
                {reconciliation.slice(0, 12).map((r) => (
                  <tr key={r.productId}>
                    <td className="py-2 px-3 font-medium">
                      {r.productName} ({r.packWeightKg}kg {r.unit})
                    </td>
                    <td className="py-2 px-3 text-right tabular-nums">{r.systemQty}</td>
                    <td className="py-2 px-3 text-right tabular-nums">{r.physicalQty}</td>
                    <td className={`py-2 px-3 text-right tabular-nums font-semibold ${r.discrepancyQty !== 0 ? 'text-[#D93025]' : ''}`}>
                      {r.discrepancyQty}
                    </td>
                    <td className="py-2 px-3 text-right tabular-nums">৳{r.valuationDiffBdt}</td>
                    <td className="py-2 px-3">
                      {r.discrepancyQty !== 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            const res = onApproveInventoryAdjustment({
                              productId: r.productId,
                              type: 'manual_adjustment',
                              quantityDelta: r.discrepancyQty,
                              referenceId: `OPENING-RECON-${r.sku}`,
                              reason: 'Approved physical opening stock reconciliation',
                            });
                            setNotice(res.ok ? `Adjusted ${r.productName} by ${r.discrepancyQty}.` : res.error ?? 'Failed');
                          }}
                          className="px-2 py-0.5 rounded border border-[var(--adm-border)] text-[11px] cursor-pointer"
                        >
                          Approve Adjustment
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. TEST DATA, PACKAGING QC & BENGALI SOPs */}
      {subTab === 'data-qc-sop' && (
        <div className="space-y-4">
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2">
            <h3 className="text-sm font-semibold">Test / Demo Data Classification (Read-Only Audit — Never Auto-Deleted)</h3>
            <p className="text-[11px] text-[var(--adm-text-muted)]">
              Orders: {recordClassification.orders.testDemo} test/demo · {recordClassification.orders.verifiedOrUnknown} business/unknown · Customers: {recordClassification.customers.testDemo} test/demo · Products: {recordClassification.products.verifiedCatalog} · Journals: {recordClassification.journalEntries.total}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2">
              <h4 className="font-semibold flex items-center gap-1.5">
                <ClipboardCheck className="w-4 h-4 text-[#188038]" /> Packaging & QC Sign-off ({qcLogs.length})
              </h4>
              <div className="flex gap-2">
                <select value={qcOrderId} onChange={(e) => setQcOrderId(e.target.value)} className="flex-1 px-2 py-1 rounded border border-[var(--adm-border)]">
                  {orders.slice(0, 10).map((o) => (
                    <option key={o.id} value={o.id}>#{o.id} — {o.customerName}</option>
                  ))}
                </select>
                <input type="number" min={1} value={qcPackages} onChange={(e) => setQcPackages(Number(e.target.value))} className="w-16 px-2 py-1 rounded border border-[var(--adm-border)] tabular-nums" />
                <button
                  type="button"
                  onClick={() => {
                    onSaveQcLog({
                      id: `qc-${Date.now()}`,
                      orderId: qcOrderId || 'CB-QC',
                      productVerified: true,
                      brandVerified: true,
                      weightVerified: true,
                      packagingIntact: true,
                      labelAttached: true,
                      qualityConcernFlagged: false,
                      packageCount: qcPackages,
                      checkedBy: 'tohriyo',
                      checkedAt: new Date().toISOString(),
                    });
                    setNotice(`Packaging QC verified for #${qcOrderId}.`);
                  }}
                  className="px-2.5 py-1 rounded bg-[#188038] text-white font-semibold cursor-pointer"
                >
                  Sign QC
                </button>
              </div>
            </div>

            <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-1.5">
              <h4 className="font-semibold">দৈনিক স্টাফ অপারেটিং নির্দেশিকা (Bengali SOP Summary)</h4>
              <ul className="list-disc pl-4 space-y-1 text-[11px] text-[var(--adm-text-muted)]">
                <li><strong>অর্ডার প্রসেসিং:</strong> অর্ডার যাচাই → কনফার্ম → স্টক রিজার্ভ → প্যাকিং QC → ডেলিভারি।</li>
                <li><strong>পেমেন্ট যাচাই:</strong> বিকাশ/নগদ রেফারেন্স যাচাই না করে পেমেন্ট পেইড করবেন না।</li>
                <li><strong>ডেইলি ক্লোজিং:</strong> রাত ১০টায় (Asia/Dhaka) ক্যাশ, COD ও স্টক মিলিয়ে রিপোর্ট নিন।</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* 5. DAILY CLOSING & EMERGENCY CONTROLS */}
      {subTab === 'closing-emergency' && (
        <div className="space-y-4">
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2">
            <h3 className="text-sm font-semibold">Daily Operations & Closing Summary ({dailyClosing.dateDhaka} Asia/Dhaka)</h3>
            <p className="text-[11px] text-[var(--adm-text-muted)] tabular-nums">
              Today Orders: {dailyClosing.ordersTodayCount} (Pending: {dailyClosing.awaitingConfirmation}, Completed: {dailyClosing.completedCount}, Cancelled: {dailyClosing.cancelledCount}) · Order Value: ৳{dailyClosing.orderValueTotalBdt} · Recognized Revenue (Delivered): ৳{dailyClosing.recognizedRevenueBdt} · Cash Collected: ৳{dailyClosing.cashCollectedBdt} · Merchant Collected: ৳{dailyClosing.merchantCollectedBdt} · COD Outstanding: ৳{dailyClosing.codOutstandingBdt} · Est. Gross Profit: ৳{dailyClosing.grossProfitBdt}
            </p>
          </div>

          <div className="bg-[var(--adm-surface)] border border-red-200 rounded-lg p-4 space-y-3">
            <h3 className="text-sm font-semibold text-[#D93025] flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" /> Authorized Emergency Business Controls (Audit Logged)
            </h3>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { key: 'checkoutPaused', label: 'Pause Checkout' },
                  { key: 'localDeliveryPaused', label: 'Pause Saidpur Local Delivery' },
                  { key: 'nationwideCourierPaused', label: 'Pause Nationwide Courier' },
                  { key: 'promotionalDiscountsPaused', label: 'Disable Promo Discounts' },
                  { key: 'externalMessagingPaused', label: 'Disable External Messaging' },
                  { key: 'maintenanceMode', label: 'Maintenance Mode' },
                ] as { key: keyof LaunchEmergencyControls; label: string }[]
              ).map((ctrl) => {
                const active = emergency[ctrl.key];
                return (
                  <button
                    key={ctrl.key}
                    type="button"
                    disabled={!isOwnerOrAdmin}
                    onClick={() => {
                      onSaveEmergency({ ...emergency, [ctrl.key]: !active });
                      setNotice(`Emergency control "${ctrl.label}" set to ${!active ? 'ON' : 'OFF'}.`);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-medium cursor-pointer ${
                      active ? 'bg-red-50 border-red-300 text-[#D93025]' : 'border-[var(--adm-border)]'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                    {ctrl.label}: {active ? 'ON' : 'OFF'}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
