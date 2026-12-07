import { FormEvent, useState } from 'react';
import { ArrowRightCircle, Plus, Printer, X } from 'lucide-react';
import {
  Lang,
  OrderReceipt,
  QuotationStatus,
  RiceProduct,
  WholesaleInquiry,
  WholesaleQuotation,
} from '../../types';
import { formatBDT } from '../../data/translations';
import { StatusBadge } from './AdminUi';
import { InvoiceModal } from './InvoiceModal';

interface WholesaleModuleProps {
  lang: Lang;
  products: RiceProduct[];
  inquiries: WholesaleInquiry[];
  quotations: WholesaleQuotation[];
  onUpdateInquiryStatus: (id: string, status: WholesaleInquiry['status']) => void;
  onAddQuotation: (quote: WholesaleQuotation) => void;
  onUpdateQuotationStatus: (id: string, status: QuotationStatus) => void;
  onConvertQuotationToOrder: (quote: WholesaleQuotation, order: OrderReceipt) => { ok: boolean; error?: string };
}

export function WholesaleModule({
  lang,
  products,
  inquiries,
  quotations,
  onUpdateInquiryStatus,
  onAddQuotation,
  onUpdateQuotationStatus,
  onConvertQuotationToOrder,
}: WholesaleModuleProps) {
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [printQuote, setPrintQuote] = useState<WholesaleQuotation | null>(null);
  const [convertError, setConvertError] = useState<string | null>(null);

  const [bName, setBName] = useState('');
  const [cName, setCName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Saidpur');
  const [productId, setProductId] = useState(products[0]?.id ?? '');
  const [qtySacks, setQtySacks] = useState(10);
  const [unitPrice, setUnitPrice] = useState(1950);
  const [terms, setTerms] = useState('50% Advance, 50% on Delivery');

  const openQuoteFromInquiry = (inq: WholesaleInquiry) => {
    const prod = products.find((p) => p.id === inq.productId) ?? products[0];
    const w = prod?.packs[prod.packs.length - 1]?.weightKg ?? 25;
    const sacks = Math.max(1, Math.round(inq.quantityKg / w));
    setBName(inq.businessName);
    setCName(inq.contactName);
    setPhone(inq.phone);
    setCity(inq.city);
    setProductId(prod?.id ?? '');
    setQtySacks(sacks);
    setUnitPrice(Math.round(inq.perKgQuoteBdt * w));
    setQuoteModalOpen(true);
  };

  const handleCreateQuote = (e: FormEvent) => {
    e.preventDefault();
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;
    const w = prod.packs[prod.packs.length - 1]?.weightKg ?? 25;
    const subtotal = unitPrice * qtySacks;
    const quote: WholesaleQuotation = {
      id: `q-${Date.now().toString().slice(-6)}`,
      quoteNumber: `QT-${Date.now().toString().slice(-5)}`,
      businessName: bName.trim(),
      contactName: cName.trim(),
      phone: phone.trim(),
      city: city.trim(),
      items: [
        {
          productId: prod.id,
          productName: prod.name[lang],
          weightKg: w,
          quantity: qtySacks,
          unitPriceBdt: unitPrice,
        },
      ],
      subtotalBdt: subtotal,
      discountBdt: 0,
      totalBdt: subtotal,
      paymentTerms: terms,
      validUntil: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
      status: 'quoted',
      notes: '',
      createdAt: new Date().toISOString(),
    };
    onAddQuotation(quote);
    setQuoteModalOpen(false);
    setBName('');
    setCName('');
    setPhone('');
  };

  const handleConvert = (q: WholesaleQuotation) => {
    setConvertError(null);
    const id = `CB-W${Date.now().toString().slice(-5)}`;
    const now = new Date().toISOString();
    const order: OrderReceipt = {
      id,
      createdAt: now,
      status: 'confirmed',
      statusUpdatedAt: now,
      customerName: `${q.businessName} (${q.contactName})`,
      phone: q.phone,
      zone: 'nationwide',
      address: q.city,
      paymentMethod: 'cod',
      paymentStatus: 'unpaid',
      fulfillmentStatus: 'reserved',
      source: 'wholesale_conversion',
      invoiceNumber: `INV-${id}`,
      idempotencyKey: `quote-${q.id}`,
      items: q.items.map((it) => ({
        key: `${it.productId}-${it.weightKg}-one-time`,
        productId: it.productId,
        weightKg: it.weightKg,
        unitPriceBdt: it.unitPriceBdt,
        quantity: it.quantity,
        cadence: 'one-time',
      })),
      subtotalBdt: q.subtotalBdt,
      discountBdt: q.discountBdt,
      deliveryFeeBdt: 0,
      totalBdt: q.totalBdt,
      estimatedDelivery: { en: '48 hours wholesale dispatch', bn: '৪৮ ঘণ্টায় পাইকারি ডেলিভারি' },
    };
    const res = onConvertQuotationToOrder(q, order);
    if (!res.ok) setConvertError(res.error ?? 'Conversion failed.');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[var(--adm-text)]">
          {lang === 'en' ? 'Wholesale Inquiries & Quotations' : 'পাইকারি অনুরোধ ও কোটেশন'}
        </h2>
        <button
          type="button"
          onClick={() => setQuoteModalOpen(true)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--adm-primary)] text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{lang === 'en' ? 'New Quotation' : 'নতুন কোটেশন'}</span>
        </button>
      </div>

      {convertError && (
        <p className="px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-xs text-[#D93025]">
          {convertError}
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Inquiries */}
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--adm-text-muted)]">
            Incoming Inquiries ({inquiries.length})
          </h3>
          <div className="divide-y divide-[var(--adm-border)]">
            {inquiries.map((inq) => {
              const prod = products.find((p) => p.id === inq.productId);
              return (
                <div key={inq.id} className="py-3 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">{inq.businessName}</span>
                    <select
                      value={inq.status}
                      onChange={(e) =>
                        onUpdateInquiryStatus(inq.id, e.target.value as WholesaleInquiry['status'])
                      }
                      className="px-2 py-1 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
                    >
                      <option value="new">New</option>
                      <option value="quoted">Quoted</option>
                      <option value="approved">Approved</option>
                    </select>
                  </div>
                  <p className="text-[var(--adm-text-muted)] tabular-nums">
                    {inq.contactName} ({inq.phone}) · {inq.quantityKg}kg {prod?.name[lang] ?? ''} ·{' '}
                    {formatBDT(inq.estimatedTotalBdt, lang)}
                  </p>
                  <button
                    type="button"
                    onClick={() => openQuoteFromInquiry(inq)}
                    className="text-[11px] font-semibold text-[var(--adm-primary)] hover:underline cursor-pointer"
                  >
                    + Create Formal Quotation
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quotations */}
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--adm-text-muted)]">
            Formal Quotations ({quotations.length})
          </h3>
          {quotations.length === 0 ? (
            <p className="text-xs text-[var(--adm-text-muted)] py-4">
              No quotations created yet. Click “New Quotation” or create from an inquiry.
            </p>
          ) : (
            <div className="divide-y divide-[var(--adm-border)]">
              {quotations.map((q) => (
                <div key={q.id} className="py-3 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="font-semibold">
                        #{q.quoteNumber} · {q.businessName}
                      </span>
                      <span className="block text-[11px] text-[var(--adm-text-muted)]">
                        {formatBDT(q.totalBdt, lang)} · Valid until {q.validUntil}
                      </span>
                    </div>
                    <StatusBadge
                      tone={
                        q.status === 'converted' || q.status === 'accepted'
                          ? 'green'
                          : q.status === 'rejected' || q.status === 'expired'
                          ? 'red'
                          : 'blue'
                      }
                    >
                      {q.status}
                    </StatusBadge>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={q.status}
                      disabled={q.status === 'converted'}
                      onChange={(e) =>
                        onUpdateQuotationStatus(q.id, e.target.value as QuotationStatus)
                      }
                      className="px-2 py-1 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
                    >
                      <option value="new">New</option>
                      <option value="reviewing">Reviewing</option>
                      <option value="quoted">Quoted</option>
                      <option value="accepted">Accepted</option>
                      <option value="rejected">Rejected</option>
                      <option value="expired">Expired</option>
                      {q.status === 'converted' && <option value="converted">Converted</option>}
                    </select>
                    <button
                      type="button"
                      onClick={() => setPrintQuote(q)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--adm-border)] cursor-pointer"
                    >
                      <Printer className="w-3 h-3" />
                      <span>Print</span>
                    </button>
                    {q.status !== 'converted' && (
                      <button
                        type="button"
                        onClick={() => handleConvert(q)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--adm-primary)] text-white font-medium cursor-pointer"
                      >
                        <ArrowRightCircle className="w-3 h-3" />
                        <span>Convert to Order</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* New Quotation Modal */}
      {quoteModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/50"
          onClick={() => setQuoteModalOpen(false)}
        >
          <form
            onSubmit={handleCreateQuote}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface)] p-5 space-y-3 text-xs"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Create Wholesale Quotation</h3>
              <button type="button" onClick={() => setQuoteModalOpen(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              required
              value={bName}
              onChange={(e) => setBName(e.target.value)}
              placeholder="Business / Hotel Name"
              className="w-full px-2.5 py-2 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={cName}
                onChange={(e) => setCName(e.target.value)}
                placeholder="Contact Person"
                className="px-2.5 py-2 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
              />
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone"
                className="px-2.5 py-2 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
              />
            </div>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City / District"
              className="w-full px-2.5 py-2 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            />
            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="w-full px-2.5 py-2 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name.en}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] text-[var(--adm-text-muted)] mb-1">Sacks</label>
                <input
                  type="number"
                  min={1}
                  value={qtySacks}
                  onChange={(e) => setQtySacks(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-2.5 py-2 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[var(--adm-text-muted)] mb-1">
                  Negotiated Price / Sack (৳)
                </label>
                <input
                  type="number"
                  min={50}
                  value={unitPrice}
                  onChange={(e) => setUnitPrice(Math.max(50, Number(e.target.value) || 50))}
                  className="w-full px-2.5 py-2 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] tabular-nums"
                />
              </div>
            </div>
            <input
              type="text"
              value={terms}
              onChange={(e) => setTerms(e.target.value)}
              placeholder="Payment Terms"
              className="w-full px-2.5 py-2 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            />
            <button
              type="submit"
              className="w-full py-2 rounded-lg bg-[var(--adm-primary)] text-white font-semibold cursor-pointer"
            >
              Save Quotation
            </button>
          </form>
        </div>
      )}

      {printQuote && (
        <InvoiceModal
          lang={lang}
          kind="quotation"
          quotation={printQuote}
          products={products}
          onClose={() => setPrintQuote(null)}
        />
      )}
    </div>
  );
}
