import { FormEvent, useState } from 'react';
import { CheckCircle2, Plus, Printer } from 'lucide-react';
import { Lang, PurchaseOrder, RiceProduct, Supplier } from '../../types';
import { formatBDT } from '../../data/translations';
import { StatusBadge } from './AdminUi';
import { InvoiceModal } from './InvoiceModal';

interface SuppliersModuleProps {
  lang: Lang;
  products: RiceProduct[];
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  onAddSupplier: (supplier: Supplier) => void;
  onAddPurchaseOrder: (po: PurchaseOrder) => void;
  onReceivePurchaseOrder: (poId: string) => void;
}

export function SuppliersModule({
  lang,
  products,
  suppliers,
  purchaseOrders,
  onAddSupplier,
  onAddPurchaseOrder,
  onReceivePurchaseOrder,
}: SuppliersModuleProps) {
  const [printPo, setPrintPo] = useState<PurchaseOrder | null>(null);

  // Add Supplier state
  const [sName, setSName] = useState('');
  const [sMill, setSMill] = useState('');
  const [sPhone, setSPhone] = useState('');
  const [sAddr, setSAddr] = useState('Dinajpur');

  // Add PO state
  const [poSupplierId, setPoSupplierId] = useState(suppliers[0]?.id ?? '');
  const [poProductId, setPoProductId] = useState(products[0]?.id ?? '');
  const [poQty, setPoQty] = useState(25);
  const [poUnitCost, setPoUnitCost] = useState(380);
  const [poTransport, setPoTransport] = useState(1200);
  const [poBatch, setPoBatch] = useState(`BATCH-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}`);

  const handleCreateSupplier = (e: FormEvent) => {
    e.preventDefault();
    if (!sName.trim()) return;
    onAddSupplier({
      id: `sup-${Date.now().toString().slice(-5)}`,
      name: sName.trim(),
      millName: sMill.trim() || sName.trim(),
      contactPerson: sName.trim(),
      phone: sPhone.trim(),
      address: sAddr.trim(),
      suppliedProducts: [],
      outstandingBalanceBdt: 0,
      notes: '',
      createdAt: new Date().toISOString(),
    });
    setSName('');
    setSMill('');
    setSPhone('');
  };

  const handleCreatePo = (e: FormEvent) => {
    e.preventDefault();
    const sup = suppliers.find((s) => s.id === poSupplierId) ?? suppliers[0];
    const prod = products.find((p) => p.id === poProductId) ?? products[0];
    if (!sup || !prod) return;

    const totalCost = poQty * poUnitCost + poTransport;
    onAddPurchaseOrder({
      id: `po-${Date.now().toString().slice(-5)}`,
      poNumber: `PO-${Date.now().toString().slice(-5)}`,
      supplierId: sup.id,
      supplierName: `${sup.name} (${sup.millName})`,
      items: [
        {
          productId: prod.id,
          productName: prod.name[lang],
          quantitySacks: poQty,
          unitCostBdt: poUnitCost,
          receivedSacks: 0,
        },
      ],
      transportCostBdt: poTransport,
      totalCostBdt: totalCost,
      paymentStatus: 'unpaid',
      batchRef: poBatch,
      status: 'ordered',
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Supplier Directory + Quick Add */}
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
          <h2 className="text-sm font-semibold">
            {lang === 'en' ? 'Suppliers & Rice Mills' : 'সরবরাহকারী ও রাইস মিল'}
          </h2>
          <form onSubmit={handleCreateSupplier} className="grid grid-cols-2 gap-2 text-xs">
            <input
              type="text"
              required
              value={sName}
              onChange={(e) => setSName(e.target.value)}
              placeholder="Supplier / Owner Name"
              className="px-2.5 py-1.5 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            />
            <input
              type="text"
              value={sMill}
              onChange={(e) => setSMill(e.target.value)}
              placeholder="Rice Mill Name"
              className="px-2.5 py-1.5 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            />
            <input
              type="text"
              value={sPhone}
              onChange={(e) => setSPhone(e.target.value)}
              placeholder="Phone"
              className="px-2.5 py-1.5 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            />
            <div className="flex gap-1.5">
              <input
                type="text"
                value={sAddr}
                onChange={(e) => setSAddr(e.target.value)}
                placeholder="District"
                className="flex-1 px-2.5 py-1.5 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
              />
              <button
                type="submit"
                className="px-2.5 py-1.5 rounded-lg bg-[var(--adm-primary)] text-white font-medium cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>

          <div className="divide-y divide-[var(--adm-border)] text-xs">
            {suppliers.map((s) => (
              <div key={s.id} className="py-2.5 flex justify-between gap-2">
                <div>
                  <p className="font-semibold">{s.millName}</p>
                  <p className="text-[11px] text-[var(--adm-text-muted)]">
                    {s.contactPerson} · {s.phone} · {s.address}
                  </p>
                </div>
                <span className="text-[11px] text-[var(--adm-text-muted)] tabular-nums">
                  Due: {formatBDT(s.outstandingBalanceBdt, lang)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Create Purchase Order */}
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
          <h2 className="text-sm font-semibold">
            {lang === 'en' ? 'Create Purchase Order (Mill Restock)' : 'নতুন ক্রয় আদেশ (PO)'}
          </h2>
          <form onSubmit={handleCreatePo} className="space-y-2.5 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <select
                value={poSupplierId}
                onChange={(e) => setPoSupplierId(e.target.value)}
                className="px-2.5 py-2 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
              >
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.millName}
                  </option>
                ))}
              </select>
              <select
                value={poProductId}
                onChange={(e) => setPoProductId(e.target.value)}
                className="px-2.5 py-2 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name.en}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[10px] text-[var(--adm-text-muted)] mb-1">Sacks</label>
                <input
                  type="number"
                  min={1}
                  value={poQty}
                  onChange={(e) => setPoQty(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[var(--adm-text-muted)] mb-1">Unit Cost ৳</label>
                <input
                  type="number"
                  min={10}
                  value={poUnitCost}
                  onChange={(e) => setPoUnitCost(Math.max(10, Number(e.target.value) || 10))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[var(--adm-text-muted)] mb-1">Transport ৳</label>
                <input
                  type="number"
                  min={0}
                  value={poTransport}
                  onChange={(e) => setPoTransport(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] tabular-nums"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={poBatch}
                onChange={(e) => setPoBatch(e.target.value)}
                placeholder="Batch Reference"
                className="flex-1 px-2.5 py-1.5 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
              />
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-[var(--adm-primary)] text-white font-semibold cursor-pointer"
              >
                Create PO
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Purchase Orders Table */}
      <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--adm-border)]">
          <h2 className="text-sm font-semibold">Purchase Orders ({purchaseOrders.length})</h2>
        </div>
        {purchaseOrders.length === 0 ? (
          <p className="p-6 text-center text-xs text-[var(--adm-text-muted)]">
            No purchase orders created yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--adm-border)] text-[var(--adm-text-muted)]">
                  <th className="py-2.5 px-4 font-medium">PO #</th>
                  <th className="py-2.5 px-4 font-medium">Supplier</th>
                  <th className="py-2.5 px-4 font-medium">Items</th>
                  <th className="py-2.5 px-4 font-medium">Total Cost</th>
                  <th className="py-2.5 px-4 font-medium">Status</th>
                  <th className="py-2.5 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--adm-border)]">
                {purchaseOrders.map((po) => (
                  <tr key={po.id}>
                    <td className="py-2.5 px-4 font-semibold tabular-nums">{po.poNumber}</td>
                    <td className="py-2.5 px-4">{po.supplierName}</td>
                    <td className="py-2.5 px-4">
                      {po.items.map((it) => `${it.productName} (${it.quantitySacks})`).join(', ')}
                    </td>
                    <td className="py-2.5 px-4 font-semibold tabular-nums">
                      {formatBDT(po.totalCostBdt, lang)}
                    </td>
                    <td className="py-2.5 px-4">
                      <StatusBadge tone={po.status === 'received' ? 'green' : 'blue'}>
                        {po.status}
                      </StatusBadge>
                    </td>
                    <td className="py-2.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setPrintPo(po)}
                        className="p-1.5 rounded border border-[var(--adm-border)] cursor-pointer"
                        title="Print PO"
                      >
                        <Printer className="w-3.5 h-3.5" />
                      </button>
                      {po.status !== 'received' && (
                        <button
                          type="button"
                          onClick={() => onReceivePurchaseOrder(po.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--adm-primary)] text-white font-medium cursor-pointer"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Receive Stock</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {printPo && (
        <InvoiceModal
          lang={lang}
          kind="purchase_order"
          purchaseOrder={printPo}
          products={products}
          onClose={() => setPrintPo(null)}
        />
      )}
    </div>
  );
}
