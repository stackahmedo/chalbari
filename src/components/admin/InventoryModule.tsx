import { FormEvent, useMemo, useState } from 'react';
import { ArrowDownUp } from 'lucide-react';
import {
  InventoryMovement,
  InventoryMovementType,
  Lang,
  RiceProduct,
} from '../../types';
import { formatBDT, toLocaleDigits } from '../../data/translations';
import { getEstimatedPurchasePrice } from '../../utils/pricing';
import { getAvailableStock } from '../../utils/inventorySync';
import { PaginationBar, StatusBadge } from './AdminUi';

interface InventoryModuleProps {
  lang: Lang;
  products: RiceProduct[];
  movements: InventoryMovement[];
  onRecordMovement: (params: {
    productId: string;
    type: InventoryMovementType;
    quantityDelta: number;
    referenceId: string;
    reason: string;
  }) => { ok: boolean; error?: string };
}

export function InventoryModule({
  lang,
  products,
  movements,
  onRecordMovement,
}: InventoryModuleProps) {
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id ?? '');
  const [moveType, setMoveType] = useState<InventoryMovementType>('purchase_in');
  const [qty, setQty] = useState(10);
  const [reason, setReason] = useState('Mill batch restock');
  const [refId, setRefId] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const summary = useMemo(() => {
    let totalSacks = 0;
    let totalWeightKg = 0;
    let purchaseValueBdt = 0;
    let availableSacks = 0;
    let reservedSacks = 0;
    let damagedSacks = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;

    for (const p of products) {
      if (p.status === 'archived') continue;
      const w = p.packs[0]?.weightKg ?? 5;
      const avail = getAvailableStock(p);
      totalSacks += p.stockSacks;
      totalWeightKg += p.stockSacks * w;
      purchaseValueBdt += p.stockSacks * getEstimatedPurchasePrice(p, w);
      availableSacks += avail;
      reservedSacks += p.reservedSacks ?? 0;
      damagedSacks += p.damagedSacks ?? 0;
      if (avail === 0) outOfStockCount++;
      else if (avail <= (p.lowStockThreshold ?? 10)) lowStockCount++;
    }

    return {
      totalSacks,
      totalWeightKg,
      purchaseValueBdt,
      availableSacks,
      reservedSacks,
      damagedSacks,
      lowStockCount,
      outOfStockCount,
    };
  }, [products]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!selectedProductId || qty <= 0) return;

    const isSubtraction =
      moveType === 'sales_out' || moveType === 'damaged' || moveType === 'supplier_return';
    const delta = isSubtraction ? -Math.abs(qty) : Math.abs(qty);

    const res = onRecordMovement({
      productId: selectedProductId,
      type: moveType,
      quantityDelta: delta,
      referenceId: refId.trim() || `ADJ-${Date.now().toString().slice(-4)}`,
      reason: reason.trim() || moveType,
    });

    if (!res.ok) {
      setErrorMsg(res.error ?? 'Operation rejected.');
    } else {
      setRefId('');
    }
  };

  const totalPages = Math.max(1, Math.ceil(movements.length / pageSize));
  const pagedMovements = movements.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-5">
      {/* Inventory KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3">
        {[
          { label: 'Total Sacks', val: toLocaleDigits(summary.totalSacks, lang) },
          { label: 'Est. Weight', val: `${toLocaleDigits(summary.totalWeightKg, lang)} kg` },
          { label: 'Stock Value', val: formatBDT(summary.purchaseValueBdt, lang) },
          { label: 'Available', val: toLocaleDigits(summary.availableSacks, lang), tone: 'text-[var(--adm-primary)]' },
          { label: 'Reserved', val: toLocaleDigits(summary.reservedSacks, lang), tone: 'text-[#1A73E8]' },
          { label: 'Damaged', val: toLocaleDigits(summary.damagedSacks, lang), tone: 'text-[#D93025]' },
          { label: 'Low Stock', val: toLocaleDigits(summary.lowStockCount, lang), tone: 'text-[#F9AB00]' },
          { label: 'Out of Stock', val: toLocaleDigits(summary.outOfStockCount, lang), tone: 'text-[#D93025]' },
        ].map((k) => (
          <div
            key={k.label}
            className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3"
          >
            <p className="text-[11px] text-[var(--adm-text-muted)] truncate">{k.label}</p>
            <p className={`mt-1 text-base font-semibold tabular-nums ${k.tone ?? 'text-[var(--adm-text)]'}`}>
              {k.val}
            </p>
          </div>
        ))}
      </div>

      {/* Stock Operation Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3"
      >
        <h2 className="text-sm font-semibold text-[var(--adm-text)] flex items-center gap-1.5">
          <ArrowDownUp className="w-4 h-4 text-[var(--adm-primary)]" />
          <span>{lang === 'en' ? 'Record Inventory Movement' : 'স্টক পরিবর্তন রেকর্ড করুন'}</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 items-end text-xs">
          <div className="lg:col-span-2">
            <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Product</label>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full px-2.5 py-2 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name[lang]} (Avail: {getAvailableStock(p)})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Operation</label>
            <select
              value={moveType}
              onChange={(e) => setMoveType(e.target.value as InventoryMovementType)}
              className="w-full px-2.5 py-2 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            >
              <option value="purchase_in">Purchase Stock-In (+)</option>
              <option value="manual_adjustment">Manual Adjustment (+)</option>
              <option value="damaged">Damaged Stock (-)</option>
              <option value="supplier_return">Supplier Return (-)</option>
              <option value="warehouse_transfer">Warehouse Transfer (+)</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Quantity (sacks)</label>
            <input
              type="number"
              min={1}
              value={qty}
              onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
              className="w-full px-2.5 py-2 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] tabular-nums"
            />
          </div>
          <button
            type="submit"
            className="py-2 px-4 rounded-lg bg-[var(--adm-primary)] hover:bg-[var(--adm-primary-hover)] text-white font-semibold cursor-pointer"
          >
            {lang === 'en' ? 'Apply Movement' : 'সংরক্ষণ করুন'}
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Reason (e.g. Dinajpur Mill Batch #12)"
            className="px-2.5 py-1.5 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
          />
          <input
            type="text"
            value={refId}
            onChange={(e) => setRefId(e.target.value)}
            placeholder="Reference ID (optional)"
            className="px-2.5 py-1.5 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
          />
        </div>
        {errorMsg && <p className="text-xs font-medium text-[#D93025]">{errorMsg}</p>}
      </form>

      {/* Inventory Movement Ledger */}
      <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--adm-border)]">
          <h2 className="text-sm font-semibold text-[var(--adm-text)]">
            {lang === 'en' ? 'Inventory Movement Ledger' : 'ইনভেন্টরি মুভমেন্ট লেজার'}
          </h2>
        </div>
        {pagedMovements.length === 0 ? (
          <p className="p-6 text-center text-xs text-[var(--adm-text-muted)]">
            {lang === 'en'
              ? 'No inventory movements recorded in this session yet.'
              : 'এখনো কোনো ইনভেন্টরি মুভমেন্ট রেকর্ড হয়নি।'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--adm-border)] text-[var(--adm-text-muted)]">
                  <th className="py-2.5 px-4 font-medium">Product</th>
                  <th className="py-2.5 px-4 font-medium">Type</th>
                  <th className="py-2.5 px-4 font-medium">Qty</th>
                  <th className="py-2.5 px-4 font-medium">Prev → New</th>
                  <th className="py-2.5 px-4 font-medium">Reference / Reason</th>
                  <th className="py-2.5 px-4 font-medium">Staff</th>
                  <th className="py-2.5 px-4 font-medium">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--adm-border)]">
                {pagedMovements.map((m) => {
                  const prod = products.find((p) => p.id === m.productId);
                  return (
                    <tr key={m.id}>
                      <td className="py-2.5 px-4 font-medium">{prod?.name[lang] ?? m.productId}</td>
                      <td className="py-2.5 px-4">
                        <StatusBadge
                          tone={
                            m.quantity > 0
                              ? 'green'
                              : m.type === 'reservation'
                              ? 'blue'
                              : 'amber'
                          }
                        >
                          {m.type}
                        </StatusBadge>
                      </td>
                      <td className="py-2.5 px-4 font-semibold tabular-nums">
                        {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                      </td>
                      <td className="py-2.5 px-4 tabular-nums">
                        {m.previousStock} → <strong>{m.newStock}</strong>
                      </td>
                      <td className="py-2.5 px-4 text-[var(--adm-text-muted)]">
                        {m.referenceId} · {m.reason}
                      </td>
                      <td className="py-2.5 px-4">{m.staffMember}</td>
                      <td className="py-2.5 px-4 text-[var(--adm-text-muted)] tabular-nums whitespace-nowrap">
                        {new Date(m.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <PaginationBar
          page={page}
          totalPages={totalPages}
          totalItems={movements.length}
          onPageChange={setPage}
          lang={lang}
        />
      </div>
    </div>
  );
}
