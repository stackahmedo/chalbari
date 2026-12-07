import { useState } from 'react';
import { Printer, X } from 'lucide-react';
import { Lang, OrderReceipt, PurchaseOrder, RiceProduct, WholesaleQuotation } from '../../types';
import { formatBDT } from '../../data/translations';

export type DocumentKind = 'invoice' | 'packing_slip' | 'quotation' | 'purchase_order';

interface InvoiceModalProps {
  lang: Lang;
  kind: DocumentKind;
  order?: OrderReceipt;
  quotation?: WholesaleQuotation;
  purchaseOrder?: PurchaseOrder;
  products: RiceProduct[];
  onClose: () => void;
}

export function InvoiceModal({
  lang,
  kind,
  order,
  quotation,
  purchaseOrder,
  products,
  onClose,
}: InvoiceModalProps) {
  const [paperSize, setPaperSize] = useState<'a4' | '80mm'>('a4');

  const docTitle =
    kind === 'invoice'
      ? lang === 'en'
        ? 'SALES INVOICE'
        : 'বিক্রয় চালান'
      : kind === 'packing_slip'
      ? lang === 'en'
        ? 'PACKING SLIP'
        : 'প্যাকিং স্লিপ'
      : kind === 'quotation'
      ? lang === 'en'
        ? 'WHOLESALE QUOTATION'
        : 'পাইকারি কোটেশন'
      : lang === 'en'
      ? 'PURCHASE ORDER'
      : 'ক্রয় আদেশ (PO)';

  const docNumber =
    order?.invoiceNumber ??
    (order ? `INV-${order.id}` : quotation?.quoteNumber ?? purchaseOrder?.poNumber ?? 'DOC-001');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/50"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-lg border border-[var(--adm-border)] bg-white text-[#202124] shadow-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Toolbar (hidden when printing) */}
        <div className="print:hidden px-4 py-3 border-b border-[#DADCE0] bg-[#F5F7F6] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#202124]">{docTitle}</span>
            <span className="text-xs text-[#5F6368] tabular-nums">#{docNumber}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-[#DADCE0] bg-white p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setPaperSize('a4')}
                className={`px-2.5 py-1 rounded cursor-pointer ${
                  paperSize === 'a4' ? 'bg-[#188038] text-white font-medium' : 'text-[#5F6368]'
                }`}
              >
                A4 Print
              </button>
              <button
                type="button"
                onClick={() => setPaperSize('80mm')}
                className={`px-2.5 py-1 rounded cursor-pointer ${
                  paperSize === '80mm' ? 'bg-[#188038] text-white font-medium' : 'text-[#5F6368]'
                }`}
              >
                80mm Thermal
              </button>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#188038] hover:bg-[#137333] text-white text-xs font-semibold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'Print / PDF' : 'প্রিন্ট / PDF'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close document"
              className="p-1.5 rounded-lg text-[#5F6368] hover:bg-gray-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-gray-100 print:bg-white print:p-0">
          <div
            className={`mx-auto bg-white border border-[#DADCE0] print:border-0 p-5 sm:p-7 space-y-5 ${
              paperSize === '80mm' ? 'max-w-[320px] text-xs p-3 sm:p-4' : 'max-w-[740px] text-sm'
            }`}
          >
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#DADCE0]">
              <div>
                <p className="text-base font-bold text-[#188038]">চালবাড়ি · Chal Bari</p>
                <p className="text-xs text-[#5F6368]">
                  Direct Mill Bangladeshi Rice · 01302-059685
                </p>
                <p className="text-[11px] text-[#5F6368]">Saidpur Pourashava & Nationwide</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-bold uppercase tracking-wider text-[#202124]">
                  {docTitle}
                </p>
                <p className="text-xs font-semibold tabular-nums">#{docNumber}</p>
                <p className="text-[11px] text-[#5F6368] tabular-nums">
                  {new Date(
                    order?.createdAt ?? quotation?.createdAt ?? purchaseOrder?.createdAt ?? Date.now()
                  ).toLocaleDateString('en-GB')}
                </p>
              </div>
            </div>

            {/* Recipient Details */}
            {order && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="font-semibold text-[#5F6368] uppercase text-[10px]">
                    {lang === 'en' ? 'Customer' : 'গ্রাহক'}
                  </p>
                  <p className="font-semibold text-[#202124]">{order.customerName}</p>
                  <p className="tabular-nums">{order.phone}</p>
                  <p className="text-[#5F6368]">{order.address}</p>
                </div>
                <div className="sm:text-right">
                  <p className="font-semibold text-[#5F6368] uppercase text-[10px]">
                    {lang === 'en' ? 'Payment & Dispatch' : 'পেমেন্ট ও ডেলিভারি'}
                  </p>
                  <p className="font-medium uppercase">
                    {order.paymentMethod} ({order.paymentStatus ?? 'unpaid'})
                  </p>
                  <p className="text-[#5F6368] capitalize">{order.zone}</p>
                </div>
              </div>
            )}

            {quotation && (
              <div className="text-xs space-y-0.5">
                <p className="font-semibold">{quotation.businessName}</p>
                <p>
                  {quotation.contactName} · {quotation.phone} · {quotation.city}
                </p>
                <p className="text-[#5F6368]">
                  Valid until: {quotation.validUntil} · Terms: {quotation.paymentTerms}
                </p>
              </div>
            )}

            {purchaseOrder && (
              <div className="text-xs space-y-0.5">
                <p className="font-semibold">Supplier: {purchaseOrder.supplierName}</p>
                <p className="text-[#5F6368]">
                  Batch: {purchaseOrder.batchRef} · Status: {purchaseOrder.status}
                </p>
              </div>
            )}

            {/* Line Items Table */}
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#DADCE0] text-[#5F6368]">
                  <th className="py-2 font-semibold">Item</th>
                  <th className="py-2 font-semibold text-right">Qty</th>
                  {kind !== 'packing_slip' && (
                    <>
                      <th className="py-2 font-semibold text-right">Unit</th>
                      <th className="py-2 font-semibold text-right">Total</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DADCE0]">
                {order?.items.map((item) => {
                  const prod = products.find((p) => p.id === item.productId);
                  return (
                    <tr key={item.key}>
                      <td className="py-2 pr-2">
                        <span className="font-medium">{prod?.name[lang] ?? item.productId}</span>
                        <span className="block text-[11px] text-[#5F6368]">
                          {item.weightKg}kg sack
                        </span>
                      </td>
                      <td className="py-2 text-right tabular-nums">{item.quantity}</td>
                      {kind !== 'packing_slip' && (
                        <>
                          <td className="py-2 text-right tabular-nums">
                            {formatBDT(item.unitPriceBdt, lang)}
                          </td>
                          <td className="py-2 text-right font-semibold tabular-nums">
                            {formatBDT(item.unitPriceBdt * item.quantity, lang)}
                          </td>
                        </>
                      )}
                    </tr>
                  );
                })}

                {quotation?.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-2 pr-2">
                      <span className="font-medium">{item.productName}</span>
                      <span className="block text-[11px] text-[#5F6368]">{item.weightKg}kg</span>
                    </td>
                    <td className="py-2 text-right tabular-nums">{item.quantity}</td>
                    <td className="py-2 text-right tabular-nums">
                      {formatBDT(item.unitPriceBdt, lang)}
                    </td>
                    <td className="py-2 text-right font-semibold tabular-nums">
                      {formatBDT(item.unitPriceBdt * item.quantity, lang)}
                    </td>
                  </tr>
                ))}

                {purchaseOrder?.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-2 pr-2 font-medium">{item.productName}</td>
                    <td className="py-2 text-right tabular-nums">{item.quantitySacks} sacks</td>
                    <td className="py-2 text-right tabular-nums">
                      {formatBDT(item.unitCostBdt, lang)}
                    </td>
                    <td className="py-2 text-right font-semibold tabular-nums">
                      {formatBDT(item.unitCostBdt * item.quantitySacks, lang)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals */}
            {kind !== 'packing_slip' && (
              <div className="pt-3 border-t border-[#DADCE0] space-y-1 text-xs max-w-[240px] ml-auto">
                {order && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-[#5F6368]">Subtotal</span>
                      <span className="tabular-nums">{formatBDT(order.subtotalBdt, lang)}</span>
                    </div>
                    {order.discountBdt > 0 && (
                      <div className="flex justify-between text-[#188038]">
                        <span>Discount</span>
                        <span className="tabular-nums">-{formatBDT(order.discountBdt, lang)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-[#5F6368]">Delivery</span>
                      <span className="tabular-nums">{formatBDT(order.deliveryFeeBdt, lang)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-sm pt-1 border-t border-[#DADCE0]">
                      <span>Total</span>
                      <span className="tabular-nums">{formatBDT(order.totalBdt, lang)}</span>
                    </div>
                  </>
                )}
                {quotation && (
                  <div className="flex justify-between font-bold text-sm pt-1">
                    <span>Quotation Total</span>
                    <span className="tabular-nums">{formatBDT(quotation.totalBdt, lang)}</span>
                  </div>
                )}
                {purchaseOrder && (
                  <div className="flex justify-between font-bold text-sm pt-1">
                    <span>Total Cost (incl. transport)</span>
                    <span className="tabular-nums">{formatBDT(purchaseOrder.totalCostBdt, lang)}</span>
                  </div>
                )}
              </div>
            )}

            <p className="pt-4 border-t border-[#DADCE0] text-center text-[11px] text-[#5F6368]">
              Thank you for choosing Chal Bari · Freshly milled Bangladeshi rice.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
