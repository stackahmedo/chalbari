import { FormEvent, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Columns3,
  FileText,
  List,
  Plus,
  Printer,
  Search,
  X,
} from 'lucide-react';
import {
  DeliveryZone,
  Lang,
  OrderReceipt,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  RiceProduct,
} from '../../types';
import { formatBDT, toLocaleDigits } from '../../data/translations';
import { getOrderStatusLabel } from '../../utils/commerce';
import { resolveCatalogUnitPrice } from '../../utils/pricing';
import { getAvailableStock } from '../../utils/inventorySync';
import { EmptyState, PaginationBar, StatusBadge } from './AdminUi';
import { DocumentKind, InvoiceModal } from './InvoiceModal';

interface OrdersModuleProps {
  lang: Lang;
  orders: OrderReceipt[];
  products: RiceProduct[];
  onUpdateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => void;
  onUpdateOrderMeta: (
    orderId: string,
    patch: Partial<Pick<OrderReceipt, 'paymentStatus' | 'assignedStaff' | 'internalNotes'>>
  ) => void;
  onApproveReturn: (orderId: string) => void;
  onCreateManualOrder: (order: OrderReceipt) => { ok: boolean; error?: string };
}

const ALL_STATUSES: OrderStatus[] = [
  'pending',
  'confirmed',
  'processing',
  'packed',
  'ready_for_dispatch',
  'shipped',
  'out_for_delivery',
  'delivered',
  'cancelled',
  'failed_delivery',
  'returned',
  'refunded',
];

const KANBAN_COLUMNS: OrderStatus[] = [
  'pending',
  'confirmed',
  'processing',
  'packed',
  'ready_for_dispatch',
  'out_for_delivery',
  'delivered',
];

export function OrdersModule({
  lang,
  orders,
  products,
  onUpdateOrderStatus,
  onUpdateOrderMeta,
  onApproveReturn,
  onCreateManualOrder,
}: OrdersModuleProps) {
  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('table');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [docModal, setDocModal] = useState<{ order: OrderReceipt; kind: DocumentKind } | null>(null);
  const [manualOpen, setManualOpen] = useState(false);

  // Manual order form state
  const [mName, setMName] = useState('');
  const [mPhone, setMPhone] = useState('');
  const [mAddress, setMAddress] = useState('');
  const [mZone, setMZone] = useState<DeliveryZone>('dhaka');
  const [mSource, setMSource] = useState<'manual_phone' | 'manual_whatsapp' | 'manual_shop'>(
    'manual_phone'
  );
  const [mPayMethod, setMPayMethod] = useState<PaymentMethod>('cod');
  const [mProductId, setMProductId] = useState(products[0]?.id ?? '');
  const [mWeightKg, setMWeightKg] = useState(products[0]?.packs[0]?.weightKg ?? 5);
  const [mQty, setMQty] = useState(1);
  const [mError, setMError] = useState<string | null>(null);

  const selectedOrder = orders.find((o) => o.id === selectedOrderId) ?? null;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.phone.includes(q)
      );
    });
  }, [orders, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleManualSubmit = (e: FormEvent) => {
    e.preventDefault();
    setMError(null);
    const prod = products.find((p) => p.id === mProductId);
    if (!prod) return;
    const unitPrice = resolveCatalogUnitPrice(prod, mWeightKg, mQty, false);
    const subtotal = unitPrice * mQty;
    const deliveryFee = mSource === 'manual_shop' ? 0 : mZone === 'dhaka' ? 60 : 130;
    const id = `CB-${Date.now().toString().slice(-6)}`;
    const now = new Date().toISOString();

    const newOrder: OrderReceipt = {
      id,
      createdAt: now,
      status: 'confirmed',
      statusUpdatedAt: now,
      customerName: mName.trim(),
      phone: mPhone.trim(),
      zone: mZone,
      address: mAddress.trim() || 'Physical Shop / Phone Order',
      paymentMethod: mPayMethod,
      paymentStatus: mPayMethod === 'cod' ? 'unpaid' : 'paid',
      fulfillmentStatus: 'reserved',
      source: mSource,
      invoiceNumber: `INV-${id}`,
      idempotencyKey: `manual-${id}`,
      items: [
        {
          key: `${prod.id}-${mWeightKg}-one-time`,
          productId: prod.id,
          weightKg: mWeightKg,
          unitPriceBdt: unitPrice,
          quantity: mQty,
          cadence: 'one-time',
        },
      ],
      subtotalBdt: subtotal,
      discountBdt: 0,
      deliveryFeeBdt: deliveryFee,
      totalBdt: subtotal + deliveryFee,
      estimatedDelivery: { en: '24–48 hours', bn: '২৪–৪৮ ঘণ্টা' },
      timeline: [
        {
          id: `tl-${Date.now()}`,
          status: 'confirmed',
          note: `Manual order (${mSource})`,
          actor: 'tohriyo',
          createdAt: now,
        },
      ],
    };

    const res = onCreateManualOrder(newOrder);
    if (!res.ok) {
      setMError(res.error ?? 'Could not create order.');
      return;
    }
    setManualOpen(false);
    setMName('');
    setMPhone('');
    setMAddress('');
    setMQty(1);
  };

  const statusTone = (st: OrderStatus) => {
    if (st === 'delivered') return 'green';
    if (st === 'cancelled' || st === 'failed_delivery' || st === 'refunded') return 'red';
    if (st === 'pending' || st === 'returned') return 'amber';
    return 'blue';
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[200px]">
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search className="w-3.5 h-3.5 text-[var(--adm-text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={lang === 'en' ? 'Search Order ID, name, phone...' : 'অর্ডার আইডি, নাম, ফোন...'}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[var(--adm-surface-alt)] border border-[var(--adm-border)] rounded-lg"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'all' | OrderStatus);
              setPage(1);
            }}
            className="px-2.5 py-1.5 text-xs bg-[var(--adm-surface-alt)] border border-[var(--adm-border)] rounded-lg"
          >
            <option value="all">All Statuses</option>
            {ALL_STATUSES.map((st) => (
              <option key={st} value={st}>
                {getOrderStatusLabel(st, lang)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded cursor-pointer ${
                viewMode === 'table' ? 'bg-[var(--adm-surface)] font-semibold shadow-xs' : 'text-[var(--adm-text-muted)]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded cursor-pointer ${
                viewMode === 'kanban' ? 'bg-[var(--adm-surface)] font-semibold shadow-xs' : 'text-[var(--adm-text-muted)]'
              }`}
            >
              <Columns3 className="w-3.5 h-3.5" />
              <span>Kanban</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setManualOpen(true)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--adm-primary)] hover:bg-[var(--adm-primary-hover)] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{lang === 'en' ? 'Manual Order' : 'ম্যানুয়াল অর্ডার'}</span>
          </button>
        </div>
      </div>

      {/* Table View */}
      {viewMode === 'table' && (
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg overflow-hidden">
          {paged.length === 0 ? (
            <EmptyState
              title={lang === 'en' ? 'No orders found' : 'কোনো অর্ডার পাওয়া যায়নি'}
              description={lang === 'en' ? 'Try another search query or status filter.' : 'অন্য ফিল্টার দিয়ে চেষ্টা করুন।'}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--adm-border)] text-[var(--adm-text-muted)]">
                    <th className="py-2.5 px-4 font-medium">Order</th>
                    <th className="py-2.5 px-4 font-medium">Customer</th>
                    <th className="py-2.5 px-4 font-medium">Date</th>
                    <th className="py-2.5 px-4 font-medium">Payment</th>
                    <th className="py-2.5 px-4 font-medium">Total</th>
                    <th className="py-2.5 px-4 font-medium">Order Status</th>
                    <th className="py-2.5 px-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--adm-border)]">
                  {paged.map((order) => (
                    <tr key={order.id} className="hover:bg-[var(--adm-surface-alt)]">
                      <td className="py-3 px-4 font-semibold tabular-nums whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedOrderId(order.id)}
                          className="text-[var(--adm-primary)] hover:underline cursor-pointer"
                        >
                          #{order.id}
                        </button>
                        {order.source && order.source !== 'storefront' && (
                          <span className="block text-[10px] text-[var(--adm-text-muted)]">
                            {order.source}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-medium">{order.customerName}</p>
                        <p className="text-[11px] text-[var(--adm-text-muted)] tabular-nums">
                          {order.phone}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-[var(--adm-text-muted)] tabular-nums whitespace-nowrap">
                        {new Date(order.createdAt).toLocaleDateString('en-GB')}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="uppercase font-medium">{order.paymentMethod}</span>
                        <span className="block text-[11px] text-[var(--adm-text-muted)]">
                          {order.paymentStatus ?? 'unpaid'}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-semibold tabular-nums whitespace-nowrap">
                        {formatBDT(order.totalBdt, lang)}
                      </td>
                      <td className="py-3 px-4">
                        <select
                          aria-label={`Status for ${order.id}`}
                          value={order.status}
                          onChange={(e) =>
                            onUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                          }
                          className="py-1 px-2 text-xs bg-[var(--adm-surface-alt)] border border-[var(--adm-border)] rounded-lg cursor-pointer"
                        >
                          {ALL_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {getOrderStatusLabel(st, lang)}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-1">
                        <button
                          type="button"
                          onClick={() => setSelectedOrderId(order.id)}
                          className="px-2 py-1 rounded border border-[var(--adm-border)] hover:border-[var(--adm-primary)] cursor-pointer"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() => setDocModal({ order, kind: 'invoice' })}
                          className="p-1.5 rounded border border-[var(--adm-border)] hover:border-[var(--adm-primary)] cursor-pointer"
                          title="Print Invoice"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <PaginationBar
            page={page}
            totalPages={totalPages}
            totalItems={filtered.length}
            onPageChange={setPage}
            lang={lang}
          />
        </div>
      )}

      {/* Kanban View */}
      {viewMode === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          {KANBAN_COLUMNS.map((colStatus) => {
            const colOrders = filtered.filter((o) => o.status === colStatus);
            return (
              <div
                key={colStatus}
                className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3 space-y-2.5"
              >
                <div className="flex items-center justify-between pb-2 border-b border-[var(--adm-border)]">
                  <span className="text-xs font-semibold">
                    {getOrderStatusLabel(colStatus, lang)}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-[var(--adm-surface-alt)] text-[11px] font-semibold tabular-nums">
                    {toLocaleDigits(colOrders.length, lang)}
                  </span>
                </div>
                <div className="space-y-2 max-h-[380px] overflow-y-auto">
                  {colOrders.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => setSelectedOrderId(o.id)}
                      className="w-full text-left p-2.5 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] hover:border-[var(--adm-primary)] space-y-1 cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span>#{o.id}</span>
                        <span className="tabular-nums">{formatBDT(o.totalBdt, lang)}</span>
                      </div>
                      <p className="text-xs truncate">{o.customerName}</p>
                      <p className="text-[11px] text-[var(--adm-text-muted)] tabular-nums">
                        {o.phone}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Order Detail Drawer */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/45"
          onClick={() => setSelectedOrderId(null)}
        >
          <div
            className="w-full max-w-lg bg-[var(--adm-surface)] border-l border-[var(--adm-border)] h-full flex flex-col shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-[var(--adm-border)] flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold">Order #{selectedOrder.id}</h2>
                <p className="text-[11px] text-[var(--adm-text-muted)]">
                  {new Date(selectedOrder.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setDocModal({ order: selectedOrder, kind: 'invoice' })}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[var(--adm-border)] text-xs cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Invoice</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDocModal({ order: selectedOrder, kind: 'packing_slip' })}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[var(--adm-border)] text-xs cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Slip</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrderId(null)}
                  className="p-1.5 rounded text-[var(--adm-text-muted)] hover:bg-[var(--adm-surface-alt)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge tone={statusTone(selectedOrder.status)}>
                  {getOrderStatusLabel(selectedOrder.status, lang)}
                </StatusBadge>
                {selectedOrder.inventoryReserved && (
                  <StatusBadge tone="blue">Stock Reserved</StatusBadge>
                )}
                {selectedOrder.inventoryDeducted && (
                  <StatusBadge tone="green">Stock Deducted</StatusBadge>
                )}
              </div>

              <div className="p-3 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] space-y-1">
                <p className="font-semibold text-[var(--adm-text)]">{selectedOrder.customerName}</p>
                <p className="tabular-nums">{selectedOrder.phone}</p>
                <p className="text-[var(--adm-text-muted)]">{selectedOrder.address}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">
                    Order Status
                  </label>
                  <select
                    value={selectedOrder.status}
                    onChange={(e) =>
                      onUpdateOrderStatus(selectedOrder.id, e.target.value as OrderStatus)
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
                  >
                    {ALL_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {getOrderStatusLabel(st, lang)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">
                    Payment Status
                  </label>
                  <select
                    value={selectedOrder.paymentStatus ?? 'unpaid'}
                    onChange={(e) =>
                      onUpdateOrderMeta(selectedOrder.id, {
                        paymentStatus: e.target.value as PaymentStatus,
                      })
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
                  >
                    <option value="unpaid">Unpaid</option>
                    <option value="partial">Partial</option>
                    <option value="paid">Paid</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </div>
              </div>

              {selectedOrder.status === 'returned' && !selectedOrder.returnApproved && (
                <button
                  type="button"
                  onClick={() => onApproveReturn(selectedOrder.id)}
                  className="w-full py-2 px-3 rounded-lg bg-[var(--adm-primary)] text-white font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Approve Return & Restore Stock to Inventory</span>
                </button>
              )}

              <div className="space-y-1.5">
                <p className="font-semibold">Ordered Items</p>
                <div className="divide-y divide-[var(--adm-border)] border border-[var(--adm-border)] rounded-lg">
                  {selectedOrder.items.map((item) => {
                    const prod = products.find((p) => p.id === item.productId);
                    return (
                      <div key={item.key} className="p-2.5 flex justify-between">
                        <div>
                          <p className="font-medium">{prod?.name[lang] ?? item.productId}</p>
                          <p className="text-[11px] text-[var(--adm-text-muted)]">
                            {item.weightKg}kg × {item.quantity}
                          </p>
                        </div>
                        <span className="font-semibold tabular-nums">
                          {formatBDT(item.unitPriceBdt * item.quantity, lang)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">
                  Internal Staff Notes
                </label>
                <textarea
                  rows={2}
                  value={selectedOrder.internalNotes ?? ''}
                  onChange={(e) =>
                    onUpdateOrderMeta(selectedOrder.id, { internalNotes: e.target.value })
                  }
                  placeholder="Delivery instructions or verification notes..."
                  className="w-full px-2.5 py-2 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Manual Order Modal */}
      {manualOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/50"
          onClick={() => setManualOpen(false)}
        >
          <form
            onSubmit={handleManualSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface)] p-5 space-y-3.5 text-xs"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Create Manual Order</h2>
              <button type="button" onClick={() => setManualOpen(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                value={mName}
                onChange={(e) => setMName(e.target.value)}
                placeholder="Customer Name"
                className="px-2.5 py-2 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
              />
              <input
                type="text"
                required
                value={mPhone}
                onChange={(e) => setMPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="px-2.5 py-2 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
              />
            </div>
            <input
              type="text"
              value={mAddress}
              onChange={(e) => setMAddress(e.target.value)}
              placeholder="Delivery Address"
              className="w-full px-2.5 py-2 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            />
            <div className="grid grid-cols-3 gap-2">
              <select
                value={mSource}
                onChange={(e) =>
                  setMSource(e.target.value as 'manual_phone' | 'manual_whatsapp' | 'manual_shop')
                }
                className="px-2 py-2 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
              >
                <option value="manual_phone">Phone</option>
                <option value="manual_whatsapp">WhatsApp</option>
                <option value="manual_shop">Shop POS</option>
              </select>
              <select
                value={mZone}
                onChange={(e) => setMZone(e.target.value as DeliveryZone)}
                className="px-2 py-2 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
              >
                <option value="dhaka">Local Zone</option>
                <option value="nationwide">Nationwide</option>
              </select>
              <select
                value={mPayMethod}
                onChange={(e) => setMPayMethod(e.target.value as PaymentMethod)}
                className="px-2 py-2 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
              >
                <option value="cod">COD</option>
                <option value="bkash">bKash</option>
                <option value="nagad">Nagad</option>
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <select
                value={mProductId}
                onChange={(e) => {
                  const p = products.find((x) => x.id === e.target.value);
                  setMProductId(e.target.value);
                  if (p) setMWeightKg(p.packs[0]?.weightKg ?? 5);
                }}
                className="col-span-2 px-2 py-2 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name.en} (Avail: {getAvailableStock(p)})
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                value={mQty}
                onChange={(e) => setMQty(Math.max(1, Number(e.target.value) || 1))}
                className="px-2 py-2 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] tabular-nums"
              />
            </div>
            {mError && <p className="text-[#D93025] font-medium">{mError}</p>}
            <button
              type="submit"
              className="w-full py-2 rounded-lg bg-[var(--adm-primary)] text-white font-semibold cursor-pointer"
            >
              Create & Reserve Stock
            </button>
          </form>
        </div>
      )}

      {docModal && (
        <InvoiceModal
          lang={lang}
          kind={docModal.kind}
          order={docModal.order}
          products={products}
          onClose={() => setDocModal(null)}
        />
      )}
    </div>
  );
}
