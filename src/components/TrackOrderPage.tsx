import { FormEvent, useEffect, useState } from 'react';
import { Check, Printer, RotateCcw, Search } from 'lucide-react';
import { AppRoute, DeliveryAssignment, Lang, OrderReceipt, OrderStatus, RiceProduct } from '../types';
import { formatBDT, formatWeight, toLocaleDigits, UI_COPY } from '../data/translations';
import { getOrderStatusLabel, getOrderStatusStepIndex } from '../utils/commerce';

interface TrackOrderPageProps {
  lang: Lang;
  initialOrderId?: string;
  orders: OrderReceipt[];
  products: RiceProduct[];
  deliveryAssignments?: DeliveryAssignment[];
  onReorder: (order: OrderReceipt) => void;
  onNavigate: (route: AppRoute) => void;
}

function maskPhone(phone: string): string {
  const clean = phone.trim();
  if (clean.length < 7) return '***';
  return `${clean.slice(0, 3)}*****${clean.slice(-3)}`;
}

const TIMELINE_STEPS: OrderStatus[] = ['pending', 'packed', 'shipped', 'delivered'];

export function TrackOrderPage({
  lang,
  initialOrderId,
  orders,
  products,
  deliveryAssignments = [],
  onReorder,
  onNavigate,
}: TrackOrderPageProps) {
  const [query, setQuery] = useState(initialOrderId ?? orders[0]?.id ?? '');
  const [activeOrderId, setActiveOrderId] = useState<string>(
    initialOrderId ?? orders[0]?.id ?? ''
  );
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (initialOrderId) {
      setQuery(initialOrderId);
      setActiveOrderId(initialOrderId);
      setNotFound(false);
    }
  }, [initialOrderId]);

  const activeOrder = orders.find(
    (o) =>
      o.id.toUpperCase() === activeOrderId.trim().replace(/^#/, '').toUpperCase() ||
      (o.trackingToken && o.trackingToken.toUpperCase() === activeOrderId.trim().toUpperCase())
  );
  const activeAssignment = activeOrder
    ? deliveryAssignments.find((a) => a.orderId === activeOrder.id)
    : undefined;

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim().replace(/^#/, '').toUpperCase();
    const match = orders.find(
      (o) =>
        o.id.toUpperCase() === cleaned ||
        (o.trackingToken && o.trackingToken.toUpperCase() === cleaned)
    );
    if (match) {
      setActiveOrderId(match.id);
      setNotFound(false);
    } else {
      setActiveOrderId('');
      setNotFound(true);
    }
  };

  const currentStepIdx = activeOrder ? getOrderStatusStepIndex(activeOrder.status) : -1;

  return (
    <div className="py-10 sm:py-14">
      <div className="max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <p className="text-xs font-medium text-[#257D4C]">
            {lang === 'en' ? 'Live Dispatch Status' : 'লাইভ ডেলিভারি স্ট্যাটাস'}
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-[#12261B]">
            {lang === 'en' ? 'Track Your Order' : 'আপনার অর্ডার ট্র্যাক করুন'}
          </h1>
          <p className="mt-2 text-sm text-[#4A6355]">
            {lang === 'en'
              ? 'Enter your Chalbari order ID (e.g. CB-4821) or mobile number to see live milling and delivery progress.'
              : 'আপনার অর্ডার আইডি (যেমন CB-4821) বা মোবাইল নম্বর দিয়ে ডেলিভারির সর্বশেষ অবস্থা জানুন।'}
          </p>
        </div>

        {/* Lookup Form */}
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#4A6355] absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                lang === 'en' ? 'Order ID (CB-4821) or 017XXXXXXXX' : 'অর্ডার আইডি বা মোবাইল নম্বর'
              }
              className="w-full pl-10 pr-4 py-3 min-h-[46px] text-sm bg-white border border-[#CCE5D4] rounded-lg focus:outline-none focus:border-[#257D4C]"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 min-h-[46px] rounded-lg bg-[#257D4C] hover:bg-[#1D663D] text-white text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
          >
            {lang === 'en' ? 'Track Order' : 'খুঁজুন'}
          </button>
        </form>

        {/* Quick Select Recent Orders */}
        {orders.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A6355]">
            <span>{lang === 'en' ? 'Recent orders:' : 'সাম্প্রতিক অর্ডার:'}</span>
            {orders.slice(0, 5).map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => {
                  setQuery(o.id);
                  setActiveOrderId(o.id);
                  setNotFound(false);
                }}
                className={`px-2.5 py-1 rounded-md border tabular-nums transition-colors cursor-pointer ${
                  activeOrder?.id === o.id
                    ? 'bg-[#257D4C] text-white border-[#257D4C]'
                    : 'bg-white border-[#CCE5D4] text-[#12261B] hover:border-[#257D4C]'
                }`}
              >
                #{o.id}
              </button>
            ))}
          </div>
        )}

        {notFound && (
          <div className="bg-white rounded-xl border border-[#CCE5D4] p-8 text-center">
            <p className="font-serif text-lg font-semibold text-[#12261B]">
              {lang === 'en' ? 'Order not found.' : 'এই নম্বরে কোনো অর্ডার পাওয়া যায়নি।'}
            </p>
            <p className="mt-1.5 text-sm text-[#4A6355]">
              {lang === 'en'
                ? 'Check the order ID or try one of the recent orders listed above.'
                : 'অর্ডার আইডি পুনরায় যাচাই করুন অথবা উপরের সাম্প্রতিক অর্ডার থেকে বেছে নিন।'}
            </p>
          </div>
        )}

        {activeOrder && (
          <div className="bg-white rounded-xl border border-[#CCE5D4] p-6 sm:p-8 space-y-7">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#CCE5D4]">
              <div>
                <p className="text-xs text-[#4A6355]">
                  {new Date(activeOrder.createdAt).toLocaleDateString(
                    lang === 'bn' ? 'bn-BD' : 'en-GB',
                    { day: 'numeric', month: 'short', year: 'numeric' }
                  )}{' '}
                  ·{' '}
                  {activeOrder.paymentMethod === 'cod'
                    ? UI_COPY.cart.codLabel[lang]
                    : `${activeOrder.paymentMethod === 'bkash' ? 'bKash' : 'Nagad'}${
                        activeOrder.transactionId ? ` (${activeOrder.transactionId})` : ''
                      }`}
                </p>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-[#12261B] tabular-nums">
                  #{activeOrder.id}
                </h2>
                <p className="mt-1 text-sm font-medium text-[#257D4C]">
                  {getOrderStatusLabel(activeOrder.status, lang)} ·{' '}
                  {activeOrder.estimatedDelivery[lang]}
                </p>
                <p className="mt-1 text-xs text-[#4A6355] tabular-nums">
                  {maskPhone(activeOrder.phone)} ·{' '}
                  {activeOrder.district
                    ? `${activeOrder.upazila ?? ''}, ${activeOrder.district}`
                    : activeOrder.zone === 'nationwide'
                    ? 'Nationwide Courier'
                    : 'Saidpur Pourashava'}
                  {activeAssignment?.trackingNumber && (
                    <>
                      {' '}
                      · {activeAssignment.courierCode?.toUpperCase()} #{activeAssignment.trackingNumber}
                    </>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#CCE5D4] text-xs font-medium text-[#12261B] hover:bg-[#E6F4EA] cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{lang === 'en' ? 'Print' : 'প্রিন্ট'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onReorder(activeOrder)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#257D4C] hover:bg-[#1D663D] text-white text-xs font-medium cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{UI_COPY.ordersDrawer.reorder[lang]}</span>
                </button>
              </div>
            </div>

            {/* 4-Stage Fulfillment Stepper */}
            {activeOrder.status === 'cancelled' ? (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
                {lang === 'en'
                  ? 'This order was cancelled. Contact 01302-059685 for assistance.'
                  : 'এই অর্ডারটি বাতিল করা হয়েছে। সহায়তার জন্য ০১৩০২-০৫৯৬৮৫ নম্বরে যোগাযোগ করুন।'}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {TIMELINE_STEPS.map((st, idx) => {
                  const done = idx <= currentStepIdx;
                  const current = idx === currentStepIdx;
                  return (
                    <div
                      key={st}
                      className={`p-3.5 rounded-lg border ${
                        current
                          ? 'border-[#257D4C] bg-[#DFF2E5]/50'
                          : done
                          ? 'border-[#CCE5D4] bg-[#F3FAF5]'
                          : 'border-[#CCE5D4] bg-white opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-[#4A6355] tabular-nums">
                          0{idx + 1}
                        </span>
                        {done && <Check className="w-4 h-4 text-[#257D4C]" aria-hidden="true" />}
                      </div>
                      <p className="mt-2 text-sm font-semibold text-[#12261B]">
                        {getOrderStatusLabel(st, lang)}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Shipping & Items */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-[#CCE5D4]">
              <dl className="space-y-2 text-sm">
                <div>
                  <dt className="text-xs text-[#4A6355]">{UI_COPY.cart.fullName[lang]}</dt>
                  <dd className="font-medium text-[#12261B]">{activeOrder.customerName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#4A6355]">{UI_COPY.cart.phone[lang]}</dt>
                  <dd className="font-medium text-[#12261B] tabular-nums">{activeOrder.phone}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#4A6355]">{UI_COPY.cart.address[lang]}</dt>
                  <dd className="font-medium text-[#12261B]">{activeOrder.address}</dd>
                </div>
              </dl>

              <div className="space-y-2 text-sm">
                {activeOrder.items.map((item) => {
                  const prod = products.find((p) => p.id === item.productId);
                  return (
                    <div key={item.key} className="flex justify-between gap-3">
                      <span className="text-[#12261B]">
                        {toLocaleDigits(item.quantity, lang)} × {prod?.name[lang] ?? item.productId}{' '}
                        ({formatWeight(item.weightKg, lang)})
                      </span>
                      <span className="font-medium tabular-nums shrink-0">
                        {formatBDT(item.unitPriceBdt * item.quantity, lang)}
                      </span>
                    </div>
                  );
                })}
                {activeOrder.discountBdt > 0 && (
                  <div className="flex justify-between text-[#257D4C]">
                    <span>
                      {lang === 'en' ? 'Discount' : 'ছাড়'} ({activeOrder.promoCode})
                    </span>
                    <span className="tabular-nums">
                      -{formatBDT(activeOrder.discountBdt, lang)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#4A6355]">
                  <span>{UI_COPY.cart.delivery[lang]}</span>
                  <span className="tabular-nums">
                    {activeOrder.deliveryFeeBdt === 0
                      ? UI_COPY.cart.free[lang]
                      : formatBDT(activeOrder.deliveryFeeBdt, lang)}
                  </span>
                </div>
                <div className="pt-2.5 border-t border-[#CCE5D4] flex justify-between font-semibold text-[#12261B]">
                  <span>{UI_COPY.cart.total[lang]}</span>
                  <span className="tabular-nums">{formatBDT(activeOrder.totalBdt, lang)}</span>
                </div>
              </div>
            </div>

            <p className="text-xs text-[#4A6355]">
              {lang === 'en' ? 'Tip: Store owners can update live fulfillment status inside ' : 'টিপ: স্টোর ম্যানেজার থেকে অর্ডার স্ট্যাটাস আপডেট করা যায় — '}
              <button
                type="button"
                onClick={() => onNavigate({ page: 'admin' })}
                className="text-[#257D4C] font-medium underline underline-offset-2 cursor-pointer"
              >
                {lang === 'en' ? 'Store Manager' : 'স্টোর ম্যানেজার'}
              </button>
              .
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
