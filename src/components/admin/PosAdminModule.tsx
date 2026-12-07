import { FormEvent, useState } from 'react';
import { Barcode, ExternalLink, Printer, RefreshCw } from 'lucide-react';
import {
  InventoryTransformation,
  Lang,
  LooseRiceStock,
  OrderReceipt,
  PosRegister,
  PosShift,
  RiceProduct,
} from '../../types';
import { formatBDT } from '../../data/translations';
import { generateInternalBarcode, gramsToKg } from '../../utils/posEngine';
import { StatusBadge } from './AdminUi';

interface PosAdminModuleProps {
  lang: Lang;
  products: RiceProduct[];
  orders: OrderReceipt[];
  registers: PosRegister[];
  shifts: PosShift[];
  looseStock: LooseRiceStock[];
  transformations: InventoryTransformation[];
  onTransformSackToLoose: (params: {
    productId: string;
    sacksToOpen: number;
    verifiedNetKg: number;
    batchRef: string;
  }) => { ok: boolean; error?: string };
  onOpenPosTerminal: () => void;
}

export function PosAdminModule({
  lang,
  products,
  orders,
  registers,
  shifts,
  looseStock,
  transformations,
  onTransformSackToLoose,
  onOpenPosTerminal,
}: PosAdminModuleProps) {
  const [subTab, setSubTab] = useState<'overview' | 'repackaging' | 'shifts' | 'barcodes'>('overview');

  // Repackaging state
  const [srcProdId, setSrcProdId] = useState(products[0]?.id ?? '');
  const [sacksToOpen, setSacksToOpen] = useState(1);
  const [netKg, setNetKg] = useState(25);
  const [batchRef, setBatchRef] = useState(`LOOSE-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}`);
  const [trfError, setTrfError] = useState<string | null>(null);

  const posOrders = orders.filter((o) => o.source === 'manual_shop');
  const posRevenue = posOrders
    .filter((o) => o.status !== 'cancelled')
    .reduce((s, o) => s + o.totalBdt, 0);
  const openShifts = shifts.filter((s) => s.status === 'open');

  const handleRepackage = (e: FormEvent) => {
    e.preventDefault();
    setTrfError(null);
    const res = onTransformSackToLoose({
      productId: srcProdId,
      sacksToOpen,
      verifiedNetKg: netKg,
      batchRef,
    });
    if (!res.ok) setTrfError(res.error ?? 'Transformation failed.');
  };

  return (
    <div className="space-y-4 text-xs">
      <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1">
          {(
            [
              { id: 'overview', label: 'POS Dashboard' },
              { id: 'repackaging', label: 'Loose Rice & Repackaging' },
              { id: 'shifts', label: 'Registers & Shifts' },
              { id: 'barcodes', label: 'Barcode Labels' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3 py-1.5 rounded font-medium cursor-pointer ${
                subTab === t.id
                  ? 'bg-[var(--adm-primary)] text-white'
                  : 'text-[var(--adm-text-muted)] hover:text-[var(--adm-text)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onOpenPosTerminal}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[var(--adm-primary)] hover:bg-[var(--adm-primary-hover)] text-white font-semibold cursor-pointer"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>Open POS Terminal (/pos)</span>
        </button>
      </div>

      {subTab === 'overview' && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3.5">
            <p className="text-[11px] text-[var(--adm-text-muted)]">Physical Shop Sales</p>
            <p className="mt-1 text-lg font-semibold tabular-nums">{formatBDT(posRevenue, lang)}</p>
          </div>
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3.5">
            <p className="text-[11px] text-[var(--adm-text-muted)]">POS Transactions</p>
            <p className="mt-1 text-lg font-semibold tabular-nums">{posOrders.length}</p>
          </div>
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3.5">
            <p className="text-[11px] text-[var(--adm-text-muted)]">Active Registers / Shifts</p>
            <p className="mt-1 text-lg font-semibold tabular-nums">
              {openShifts.length} / {registers.length}
            </p>
          </div>
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3.5">
            <p className="text-[11px] text-[var(--adm-text-muted)]">Loose Rice Varieties</p>
            <p className="mt-1 text-lg font-semibold tabular-nums">{looseStock.length}</p>
          </div>
        </div>
      )}

      {subTab === 'repackaging' && (
        <div className="space-y-4">
          <form
            onSubmit={handleRepackage}
            className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3"
          >
            <h2 className="text-sm font-semibold flex items-center gap-1.5">
              <RefreshCw className="w-4 h-4 text-[var(--adm-primary)]" />
              <span>Open Packaged Sack → Loose Rice Inventory</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 items-end">
              <div className="sm:col-span-2">
                <label className="block text-[10px] text-[var(--adm-text-muted)] mb-1">
                  Source Packaged Product
                </label>
                <select
                  value={srcProdId}
                  onChange={(e) => {
                    const p = products.find((x) => x.id === e.target.value);
                    setSrcProdId(e.target.value);
                    if (p) setNetKg((p.packs[0]?.weightKg ?? 25) * sacksToOpen);
                  }}
                  className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name.en} ({p.stockSacks} sacks)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] text-[var(--adm-text-muted)] mb-1">Sacks</label>
                <input
                  type="number"
                  min={1}
                  value={sacksToOpen}
                  onChange={(e) => setSacksToOpen(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[var(--adm-text-muted)] mb-1">
                  Verified Net Kg
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={0.5}
                  value={netKg}
                  onChange={(e) => setNetKg(Math.max(0.5, Number(e.target.value) || 0.5))}
                  className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] tabular-nums"
                />
              </div>
              <button
                type="submit"
                className="py-1.5 px-3 rounded bg-[var(--adm-primary)] text-white font-semibold cursor-pointer"
              >
                Transform Stock
              </button>
            </div>
            <input
              type="text"
              value={batchRef}
              onChange={(e) => setBatchRef(e.target.value)}
              placeholder="Batch Reference"
              className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            />
            {trfError && <p className="text-[#D93025] font-medium">{trfError}</p>}
          </form>

          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2">
            <h3 className="font-semibold">Current Loose Stock & Transformations</h3>
            {looseStock.map((l) => (
              <div key={l.productId} className="py-1.5 flex justify-between border-b border-[var(--adm-border)]">
                <span>
                  {l.productName[lang]} (Batch: {l.batchRef})
                </span>
                <span className="font-semibold tabular-nums">
                  {gramsToKg(l.availableGrams)} kg · ৳{l.sellingPerKgBdt}/kg
                </span>
              </div>
            ))}
            {transformations.length > 0 && (
              <p className="text-[11px] text-[var(--adm-text-muted)] pt-1">
                {transformations.length} sack-to-loose transformations logged.
              </p>
            )}
          </div>
        </div>
      )}

      {subTab === 'shifts' && (
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[var(--adm-border)] text-[var(--adm-text-muted)]">
                <th className="py-2.5 px-4 font-medium">Register / Cashier</th>
                <th className="py-2.5 px-4 font-medium">Status</th>
                <th className="py-2.5 px-4 font-medium">Opening</th>
                <th className="py-2.5 px-4 font-medium">Expected Cash</th>
                <th className="py-2.5 px-4 font-medium">Actual / Diff</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--adm-border)]">
              {shifts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-[var(--adm-text-muted)]">
                    No shifts opened yet. Open a shift inside /pos.
                  </td>
                </tr>
              ) : (
                shifts.map((s) => (
                  <tr key={s.id}>
                    <td className="py-2.5 px-4 font-medium">
                      {s.registerName} · {s.cashierName}
                    </td>
                    <td className="py-2.5 px-4">
                      <StatusBadge tone={s.status === 'open' ? 'green' : 'neutral'}>
                        {s.status}
                      </StatusBadge>
                    </td>
                    <td className="py-2.5 px-4 tabular-nums">{formatBDT(s.openingCashBdt, lang)}</td>
                    <td className="py-2.5 px-4 tabular-nums font-semibold">
                      {formatBDT(s.expectedCashBdt, lang)}
                    </td>
                    <td className="py-2.5 px-4 tabular-nums">
                      {s.actualCashBdt !== undefined
                        ? `${formatBDT(s.actualCashBdt, lang)} (Diff: ${formatBDT(s.discrepancyBdt ?? 0, lang)})`
                        : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {subTab === 'barcodes' && (
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold flex items-center gap-1.5">
              <Barcode className="w-4 h-4 text-[var(--adm-primary)]" />
              <span>Internal Product Barcodes (Code 128 Format)</span>
            </h2>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-[var(--adm-border)] cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Label Sheet</span>
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {products.map((p) => {
              const code = p.barcode || generateInternalBarcode(p.sku ?? p.id);
              return (
                <div
                  key={p.id}
                  className="p-2.5 rounded border border-[#DADCE0] bg-white text-[#202124] space-y-1"
                >
                  <p className="font-semibold truncate">{p.name[lang]}</p>
                  <p className="font-mono text-[11px] tracking-widest bg-[#F5F7F6] px-2 py-1 rounded text-center border border-[#DADCE0]">
                    {code}
                  </p>
                  <p className="text-[11px] text-[#5F6368] tabular-nums">
                    {formatBDT(p.packs[0]?.priceBdt ?? 0, lang)} / {p.packs[0]?.weightKg ?? 5}kg
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
