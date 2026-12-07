import { FormEvent, useState } from 'react';
import { ArrowLeft, Check, Copy, Printer, Tag } from 'lucide-react';
import {
  AppRoute,
  CartItem,
  CourierCode,
  CourierProviderConfig,
  DeliveryMethod,
  DeliveryZone,
  DeliveryZoneConfig,
  Lang,
  OrderReceipt,
  PaymentMethod,
  PromoCode,
  RiceProduct,
  SavedAddress,
} from '../types';
import {
  DEFAULT_COURIER_PROVIDERS,
  DEFAULT_DELIVERY_ZONES,
} from '../data/deliveryDefaults';
import { formatBDT, formatWeight, toLocaleDigits, UI_COPY } from '../data/translations';
import { calculateDeliveryQuote } from '../utils/deliveryPricing';
import { ProductImage } from './ProductImage';

interface CheckoutPageProps {
  lang: Lang;
  items: CartItem[];
  products: RiceProduct[];
  promos: PromoCode[];
  savedAddresses: SavedAddress[];
  deliveryZones?: DeliveryZoneConfig[];
  couriers?: CourierProviderConfig[];
  onOrderConfirmed: (receipt: OrderReceipt, saveNewAddress?: Omit<SavedAddress, 'id' | 'isDefault'>) => void;
  onNavigate: (route: AppRoute) => void;
}

export function CheckoutPage({
  lang,
  items,
  products,
  promos,
  savedAddresses,
  deliveryZones = DEFAULT_DELIVERY_ZONES,
  couriers = DEFAULT_COURIER_PROVIDERS,
  onOrderConfirmed,
  onNavigate,
}: CheckoutPageProps) {
  const defaultAddr = savedAddresses.find((a) => a.isDefault) ?? savedAddresses[0];

  const [customerName, setCustomerName] = useState(defaultAddr?.fullName ?? '');
  const [phone, setPhone] = useState(defaultAddr?.phone ?? '');
  const [zone, setZone] = useState<DeliveryZone>(defaultAddr?.zone === 'nationwide' ? 'nationwide' : 'saidpur');
  const [division, setDivision] = useState('Rangpur');
  const [district, setDistrict] = useState('Nilphamari');
  const [upazila, setUpazila] = useState('Saidpur');
  const [pourashava, setPourashava] = useState('Saidpur Pourashava');
  const [ward, setWard] = useState('Ward 05');
  const [address, setAddress] = useState(defaultAddr?.address ?? '');
  const [landmark, setLandmark] = useState('');
  const [deliveryInstructions, setDeliveryInstructions] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<DeliveryMethod>('local_home');
  const [selectedCourier, setSelectedCourier] = useState<CourierCode>('steadfast');
  const [saveAddressChecked, setSaveAddressChecked] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [walletNumber, setWalletNumber] = useState('');
  const [transactionId, setTransactionId] = useState('');

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<string>('');

  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedReceipt, setConfirmedReceipt] = useState<OrderReceipt | null>(null);
  const [copied, setCopied] = useState(false);

  const quote = calculateDeliveryQuote({
    items,
    products,
    district,
    upazila,
    pourashava,
    ward,
    selectedMethod,
    selectedCourierCode: selectedCourier,
    zones: deliveryZones,
    couriers,
    promoCode: appliedPromo,
    promos,
  });

  const totals = {
    subtotalBdt: quote.subtotalBdt,
    discountBdt: quote.discountBdt,
    deliveryFeeBdt: quote.deliveryFeeBdt,
    totalBdt: quote.totalBdt,
    freeByThreshold: quote.freeApplied,
    promoResult: { valid: quote.discountBdt > 0, discountBdt: quote.discountBdt, freeShipping: quote.freeApplied },
  };

  const applySavedAddress = (addr: SavedAddress) => {
    setCustomerName(addr.fullName);
    setPhone(addr.phone);
    if (addr.zone === 'nationwide') {
      setZone('nationwide');
      setDistrict('Dhaka');
      setUpazila('Dhaka');
      setPourashava('');
      setSelectedMethod('courier');
    } else {
      setZone('saidpur');
      setDivision('Rangpur');
      setDistrict('Nilphamari');
      setUpazila('Saidpur');
      setPourashava('Saidpur Pourashava');
      setSelectedMethod('local_home');
    }
    setAddress(addr.address);
  };

  const handleApplyPromo = (codeOverride?: string) => {
    const code = (codeOverride ?? promoInput).trim().toUpperCase();
    if (!code) return;
    setPromoInput(code);
    const check = calculateDeliveryQuote({
      items,
      products,
      district,
      upazila,
      pourashava,
      ward,
      selectedMethod,
      selectedCourierCode: selectedCourier,
      zones: deliveryZones,
      couriers,
      promoCode: code,
      promos,
    });
    if (check.discountBdt > 0 || check.freeApplied) {
      setAppliedPromo(code);
      setPromoFeedback(
        lang === 'en' ? `Promo ${code} applied.` : `প্রোমো কোড ${code} প্রয়োগ হয়েছে।`
      );
    } else {
      setAppliedPromo('');
      setPromoFeedback(
        lang === 'en' ? 'Invalid or inapplicable promo code.' : 'প্রোমো কোডটি সঠিক নয় বা প্রযোজ্য নয়।'
      );
    }
  };

  const handlePlaceOrder = (e: FormEvent) => {
    e.preventDefault();
    const cleanedPhone = phone.replace(/[\s-]/g, '');
    const bdPhoneRegex = /^01[3-9]\d{8}$/;

    if (customerName.trim().length < 2) {
      setErrorMsg(UI_COPY.cart.validation.name[lang]);
      return;
    }
    if (!bdPhoneRegex.test(cleanedPhone)) {
      setErrorMsg(UI_COPY.cart.validation.phone[lang]);
      return;
    }
    if (address.trim().length < 6) {
      setErrorMsg(UI_COPY.cart.validation.address[lang]);
      return;
    }
    if (paymentMethod !== 'cod') {
      const cleanedWallet = walletNumber.replace(/[\s-]/g, '');
      if (!bdPhoneRegex.test(cleanedWallet)) {
        setErrorMsg(UI_COPY.cart.validation.wallet[lang]);
        return;
      }
      if (transactionId.trim().length < 6) {
        setErrorMsg(UI_COPY.cart.validation.trxId[lang]);
        return;
      }
    }

    if (quote.minOrderError) {
      setErrorMsg(quote.minOrderError[lang]);
      return;
    }
    if (quote.weightLimitError) {
      setErrorMsg(quote.weightLimitError[lang]);
      return;
    }

    setErrorMsg('');
    const now = new Date().toISOString();
    const orderNum = `CB-${Math.floor(5000 + Math.random() * 4900)}`;
    const trackingToken = `TRK-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const effectiveMethod = quote.eligibleMethods.includes(selectedMethod)
      ? selectedMethod
      : quote.eligibleMethods[0];

    const receipt: OrderReceipt = {
      id: orderNum,
      createdAt: now,
      status: 'pending',
      statusUpdatedAt: now,
      customerName: customerName.trim(),
      phone: cleanedPhone,
      zone: quote.eligibleForLocalHome ? 'saidpur' : 'nationwide',
      division: division.trim(),
      district: district.trim(),
      upazila: upazila.trim(),
      ward: ward.trim(),
      address: address.trim(),
      landmark: landmark.trim() || undefined,
      deliveryInstructions: deliveryInstructions.trim() || undefined,
      deliveryMethod: effectiveMethod,
      packageWeightKg: quote.packageWeightKg,
      trackingToken,
      deliveryRuleSnapshot: {
        zoneId: quote.matchedZone.id,
        zoneName: quote.matchedZone.name.en,
        courierCode: effectiveMethod === 'courier' ? selectedCourier : undefined,
        baseFeeBdt: quote.matchedZone.baseFeeBdt,
        weightFeeBdt: Math.max(0, quote.deliveryFeeBdt - quote.matchedZone.baseFeeBdt),
        finalFeeBdt: quote.deliveryFeeBdt,
        freeApplied: quote.freeApplied,
      },
      paymentMethod,
      walletNumber: paymentMethod !== 'cod' ? walletNumber.replace(/[\s-]/g, '') : undefined,
      transactionId: paymentMethod !== 'cod' ? transactionId.trim().toUpperCase() : undefined,
      items: [...items],
      subtotalBdt: totals.subtotalBdt,
      discountBdt: totals.discountBdt,
      promoCode: totals.promoResult.valid ? appliedPromo : undefined,
      deliveryFeeBdt: totals.deliveryFeeBdt,
      totalBdt: totals.totalBdt,
      estimatedDelivery: quote.estimatedDelivery,
    };

    setConfirmedReceipt(receipt);
    onOrderConfirmed(
      receipt,
      saveAddressChecked
        ? {
            label: quote.eligibleForLocalHome ? `Saidpur (${ward})` : `${district} Address`,
            fullName: customerName.trim(),
            phone: cleanedPhone,
            zone: quote.eligibleForLocalHome ? 'saidpur' : 'nationwide',
            address: address.trim(),
          }
        : undefined
    );
  };

  if (confirmedReceipt) {
    return (
      <div className="py-10 sm:py-14">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <div className="bg-white rounded-xl border border-[#CCE5D4] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#CCE5D4]">
              <div>
                <p className="text-xs font-medium text-[#257D4C]">
                  {UI_COPY.cart.receiptTitle[lang]}
                </p>
                <h1 className="mt-1 font-serif text-3xl font-semibold text-[#12261B] tabular-nums">
                  #{confirmedReceipt.id}
                </h1>
                <p className="mt-1.5 text-sm text-[#4A6355]">
                  {UI_COPY.cart.preparingNote[lang]}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(confirmedReceipt.id);
                    } catch {
                      // ignore
                    }
                    setCopied(true);
                    window.setTimeout(() => setCopied(false), 1600);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#CCE5D4] text-xs font-medium text-[#12261B] hover:bg-[#E6F4EA] cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#257D4C]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? UI_COPY.cart.copied[lang] : UI_COPY.cart.copyId[lang]}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#CCE5D4] text-xs font-medium text-[#12261B] hover:bg-[#E6F4EA] cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{lang === 'en' ? 'Print Invoice' : 'ইনভয়েস প্রিন্ট'}</span>
                </button>
              </div>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs text-[#4A6355]">{UI_COPY.cart.fullName[lang]}</dt>
                <dd className="mt-0.5 font-medium text-[#12261B]">{confirmedReceipt.customerName}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#4A6355]">{UI_COPY.cart.phone[lang]}</dt>
                <dd className="mt-0.5 font-medium text-[#12261B] tabular-nums">{confirmedReceipt.phone}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#4A6355]">{UI_COPY.cart.paymentMethod[lang]}</dt>
                <dd className="mt-0.5 font-medium text-[#12261B]">
                  {confirmedReceipt.paymentMethod === 'cod'
                    ? UI_COPY.cart.codLabel[lang]
                    : `${confirmedReceipt.paymentMethod === 'bkash' ? 'bKash' : 'Nagad'} · ${confirmedReceipt.transactionId}`}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#4A6355]">{UI_COPY.cart.delivery[lang]}</dt>
                <dd className="mt-0.5 font-medium text-[#12261B]">
                  {confirmedReceipt.estimatedDelivery[lang]}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-[#4A6355]">{UI_COPY.cart.address[lang]}</dt>
                <dd className="mt-0.5 font-medium text-[#12261B]">{confirmedReceipt.address}</dd>
              </div>
            </dl>

            <div className="pt-5 border-t border-[#CCE5D4] space-y-2.5 text-sm">
              {confirmedReceipt.items.map((item) => {
                const prod = products.find((p) => p.id === item.productId);
                return (
                  <div key={item.key} className="flex justify-between gap-4">
                    <span className="text-[#12261B]">
                      {toLocaleDigits(item.quantity, lang)} × {prod?.name[lang] ?? item.productId} (
                      {formatWeight(item.weightKg, lang)})
                    </span>
                    <span className="font-medium tabular-nums">
                      {formatBDT(item.unitPriceBdt * item.quantity, lang)}
                    </span>
                  </div>
                );
              })}

              {confirmedReceipt.discountBdt > 0 && (
                <div className="flex justify-between text-[#257D4C]">
                  <span>
                    {lang === 'en' ? 'Promo Discount' : 'প্রোমো ছাড়'} ({confirmedReceipt.promoCode})
                  </span>
                  <span className="tabular-nums">
                    -{formatBDT(confirmedReceipt.discountBdt, lang)}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-[#4A6355]">
                <span>{UI_COPY.cart.delivery[lang]}</span>
                <span className="tabular-nums">
                  {confirmedReceipt.deliveryFeeBdt === 0
                    ? UI_COPY.cart.free[lang]
                    : formatBDT(confirmedReceipt.deliveryFeeBdt, lang)}
                </span>
              </div>

              <div className="pt-3 border-t border-[#CCE5D4] flex justify-between text-base font-semibold text-[#12261B]">
                <span>{UI_COPY.cart.total[lang]}</span>
                <span className="tabular-nums">{formatBDT(confirmedReceipt.totalBdt, lang)}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'track', orderId: confirmedReceipt.id })}
                className="flex-1 py-3 px-5 min-h-[44px] rounded-lg bg-[#257D4C] hover:bg-[#1D663D] text-white text-sm font-medium cursor-pointer"
              >
                {lang === 'en' ? 'Track This Order' : 'অর্ডার ট্র্যাক করুন'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'shop' })}
                className="flex-1 py-3 px-5 min-h-[44px] rounded-lg border border-[#CCE5D4] hover:border-[#257D4C]/40 text-sm font-medium text-[#12261B] cursor-pointer"
              >
                {UI_COPY.cart.continueShopping[lang]}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="py-20 text-center max-w-md mx-auto px-4">
        <h1 className="font-serif text-2xl font-semibold text-[#12261B]">
          {UI_COPY.cart.emptyTitle[lang]}
        </h1>
        <p className="mt-2 text-sm text-[#4A6355]">{UI_COPY.cart.emptyDesc[lang]}</p>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'shop' })}
          className="mt-6 px-6 py-3 rounded-lg bg-[#257D4C] hover:bg-[#1D663D] text-white text-sm font-medium cursor-pointer"
        >
          {UI_COPY.cart.browseBtn[lang]}
        </button>
      </div>
    );
  }

  return (
    <div className="py-8 sm:py-12">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate({ page: 'shop' })}
          className="inline-flex items-center gap-1.5 text-xs text-[#4A6355] hover:text-[#12261B] mb-5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{lang === 'en' ? 'Continue Shopping' : 'আরও কেনাকাটা করুন'}</span>
        </button>

        <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#12261B] mb-8">
          {UI_COPY.cart.checkoutTitle[lang]}
        </h1>

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Form Column */}
          <div className="lg:col-span-7 space-y-6">
            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
              >
                {errorMsg}
              </div>
            )}

            {/* Saved Addresses Quick Fill */}
            {savedAddresses.length > 0 && (
              <div className="bg-white rounded-xl border border-[#CCE5D4] p-5">
                <p className="text-xs font-semibold text-[#12261B] mb-3">
                  {lang === 'en' ? 'Use a Saved Address' : 'সংরক্ষিত ঠিকানা ব্যবহার করুন'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {savedAddresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => applySavedAddress(addr)}
                      className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                        address === addr.address
                          ? 'border-[#257D4C] bg-[#DFF2E5]/40'
                          : 'border-[#CCE5D4] hover:border-[#257D4C]/40'
                      }`}
                    >
                      <p className="text-xs font-semibold text-[#12261B]">{addr.label}</p>
                      <p className="mt-1 text-xs text-[#4A6355] line-clamp-2">{addr.address}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Shipping Details */}
            <div className="bg-white rounded-xl border border-[#CCE5D4] p-6 space-y-4">
              <h2 className="text-base font-semibold text-[#12261B]">
                {lang === 'en' ? '01. Delivery Details' : '০১. ডেলিভারির তথ্য'}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="chk-name" className="block text-xs font-medium text-[#4A6355] mb-1.5">
                    {UI_COPY.cart.fullName[lang]}
                  </label>
                  <input
                    id="chk-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={UI_COPY.cart.fullNamePlaceholder[lang]}
                    className="w-full px-3.5 py-2.5 min-h-[42px] text-sm bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg focus:outline-none focus:border-[#257D4C]"
                  />
                </div>
                <div>
                  <label htmlFor="chk-phone" className="block text-xs font-medium text-[#4A6355] mb-1.5">
                    {UI_COPY.cart.phone[lang]}
                  </label>
                  <input
                    id="chk-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="w-full px-3.5 py-2.5 min-h-[42px] text-sm bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg tabular-nums focus:outline-none focus:border-[#257D4C]"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <span className="block text-xs font-medium text-[#4A6355]">
                  {UI_COPY.cart.zoneLabel[lang]} · {quote.packageWeightKg} kg
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setZone('saidpur');
                      setDivision('Rangpur');
                      setDistrict('Nilphamari');
                      setUpazila('Saidpur');
                      setPourashava('Saidpur Pourashava');
                      setSelectedMethod('local_home');
                    }}
                    aria-pressed={quote.eligibleForLocalHome}
                    className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                      quote.eligibleForLocalHome
                        ? 'bg-[#DFF2E5]/50 border-[#257D4C] ring-1 ring-[#257D4C]'
                        : 'bg-[#F3FAF5] border-[#CCE5D4]'
                    }`}
                  >
                    <p className="text-sm font-semibold text-[#12261B]">
                      {UI_COPY.cart.dhakaZone[lang]}
                    </p>
                    <p className="mt-0.5 text-xs text-[#4A6355]">
                      {lang === 'en' ? 'Local Home Delivery' : 'হোম ডেলিভারি ও স্টোর পিকআপ'}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setZone('nationwide');
                      setDistrict('Dhaka');
                      setUpazila('Metro');
                      setPourashava('');
                      setSelectedMethod('courier');
                    }}
                    aria-pressed={!quote.eligibleForLocalHome}
                    className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                      !quote.eligibleForLocalHome
                        ? 'bg-[#DFF2E5]/50 border-[#257D4C] ring-1 ring-[#257D4C]'
                        : 'bg-[#F3FAF5] border-[#CCE5D4]'
                    }`}
                  >
                    <p className="text-sm font-semibold text-[#12261B]">
                      {UI_COPY.cart.nationwideZone[lang]}
                    </p>
                    <p className="mt-0.5 text-xs text-[#4A6355]">
                      {lang === 'en' ? 'Nationwide Courier' : 'সারাদেশে কুরিয়ার'}
                    </p>
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div>
                    <label className="block text-[11px] text-[#4A6355] mb-1">
                      {lang === 'en' ? 'Division' : 'বিভাগ'}
                    </label>
                    <input
                      type="text"
                      value={division}
                      onChange={(e) => setDivision(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#4A6355] mb-1">
                      {lang === 'en' ? 'District' : 'জেলা'}
                    </label>
                    <input
                      type="text"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#4A6355] mb-1">
                      {lang === 'en' ? 'Upazila' : 'উপজেলা'}
                    </label>
                    <input
                      type="text"
                      value={upazila}
                      onChange={(e) => setUpazila(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#4A6355] mb-1">
                      {lang === 'en' ? 'Ward / Area' : 'ওয়ার্ড / এলাকা'}
                    </label>
                    <input
                      type="text"
                      value={ward}
                      onChange={(e) => setWard(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg"
                    />
                  </div>
                </div>

                {/* Eligible Delivery Method Selector */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] text-[#4A6355] mb-1">
                      {lang === 'en' ? 'Delivery Method' : 'ডেলিভারি মাধ্যম'}
                    </label>
                    <select
                      value={
                        quote.eligibleMethods.includes(selectedMethod)
                          ? selectedMethod
                          : quote.eligibleMethods[0]
                      }
                      onChange={(e) => setSelectedMethod(e.target.value as DeliveryMethod)}
                      className="w-full px-3 py-2 text-xs bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg"
                    >
                      {quote.eligibleMethods.includes('local_home') && (
                        <option value="local_home">
                          {lang === 'en' ? 'Local Home Delivery (Saidpur)' : 'হোম ডেলিভারি (সৈয়দপুর)'}
                        </option>
                      )}
                      {quote.eligibleMethods.includes('store_pickup') && (
                        <option value="store_pickup">
                          {lang === 'en' ? 'Store Pickup (Saidpur)' : 'স্টোর পিকআপ (সৈয়দপুর)'}
                        </option>
                      )}
                      {quote.eligibleMethods.includes('courier') && (
                        <option value="courier">
                          {lang === 'en' ? 'Nationwide Courier' : 'সারাদেশে কুরিয়ার'}
                        </option>
                      )}
                    </select>
                  </div>

                  {(!quote.eligibleForLocalHome || selectedMethod === 'courier') && (
                    <div>
                      <label className="block text-[11px] text-[#4A6355] mb-1">
                        {lang === 'en' ? 'Courier Provider' : 'কুরিয়ার সার্ভিস'}
                      </label>
                      <select
                        value={selectedCourier}
                        onChange={(e) => setSelectedCourier(e.target.value as CourierCode)}
                        className="w-full px-3 py-2 text-xs bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg"
                      >
                        {couriers
                          .filter((c) => c.active)
                          .map((c) => (
                            <option key={c.code} value={c.code}>
                              {c.name}
                            </option>
                          ))}
                      </select>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="chk-address" className="block text-xs font-medium text-[#4A6355] mb-1.5">
                  {UI_COPY.cart.address[lang]}
                </label>
                <textarea
                  id="chk-address"
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={UI_COPY.cart.addressPlaceholder[lang]}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg focus:outline-none focus:border-[#257D4C]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder={lang === 'en' ? 'Nearby landmark (optional)' : 'নিকটস্থ পরিচিত স্থান (ঐচ্ছিক)'}
                  className="w-full px-3 py-2 text-xs bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg"
                />
                <input
                  type="text"
                  value={deliveryInstructions}
                  onChange={(e) => setDeliveryInstructions(e.target.value)}
                  placeholder={lang === 'en' ? 'Delivery instructions (optional)' : 'ডেলিভারি নির্দেশনা (ঐচ্ছিক)'}
                  className="w-full px-3 py-2 text-xs bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-[#4A6355] cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveAddressChecked}
                  onChange={(e) => setSaveAddressChecked(e.target.checked)}
                  className="accent-[#257D4C]"
                />
                <span>
                  {lang === 'en'
                    ? 'Save this address to my Account for faster next checkout'
                    : 'পরবর্তী দ্রুত অর্ডারের জন্য এই ঠিকানা সংরক্ষণ করুন'}
                </span>
              </label>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-xl border border-[#CCE5D4] p-6 space-y-4">
              <h2 className="text-base font-semibold text-[#12261B]">
                {lang === 'en' ? '02. Payment Method' : '০২. পেমেন্ট মাধ্যম'}
              </h2>

              <div className="grid grid-cols-3 gap-3">
                {(
                  [
                    { id: 'cod', label: UI_COPY.cart.codLabel[lang] },
                    { id: 'bkash', label: 'bKash' },
                    { id: 'nagad', label: 'Nagad' },
                  ] as { id: PaymentMethod; label: string }[]
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    aria-pressed={paymentMethod === m.id}
                    className={`py-3 px-3 min-h-[44px] rounded-lg border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                      paymentMethod === m.id
                        ? 'bg-[#257D4C] text-white border-[#257D4C]'
                        : 'bg-[#F3FAF5] text-[#12261B] border-[#CCE5D4] hover:border-[#257D4C]/40'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {paymentMethod === 'cod' ? (
                <p className="text-xs text-[#4A6355]">{UI_COPY.cart.codHint[lang]}</p>
              ) : (
                <div className="p-4 rounded-xl bg-[#F3FAF5] border border-[#CCE5D4] space-y-3">
                  <p className="text-xs leading-relaxed text-[#12261B]">
                    {UI_COPY.cart.walletGuide[lang]
                      .replace('{amount}', formatBDT(totals.totalBdt, lang))
                      .replace('{method}', paymentMethod === 'bkash' ? 'bKash' : 'Nagad')}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="chk-wallet" className="block text-xs text-[#4A6355] mb-1">
                        {UI_COPY.cart.senderNumber[lang]}
                      </label>
                      <input
                        id="chk-wallet"
                        type="tel"
                        required
                        value={walletNumber}
                        onChange={(e) => setWalletNumber(e.target.value)}
                        placeholder="01XXXXXXXXX"
                        className="w-full px-3 py-2 text-sm bg-white border border-[#CCE5D4] rounded-lg tabular-nums focus:outline-none focus:border-[#257D4C]"
                      />
                    </div>
                    <div>
                      <label htmlFor="chk-trx" className="block text-xs text-[#4A6355] mb-1">
                        {UI_COPY.cart.trxId[lang]}
                      </label>
                      <input
                        id="chk-trx"
                        type="text"
                        required
                        value={transactionId}
                        onChange={(e) => setTransactionId(e.target.value)}
                        placeholder="e.g. BKA89X42LM"
                        className="w-full px-3 py-2 text-sm uppercase bg-white border border-[#CCE5D4] rounded-lg focus:outline-none focus:border-[#257D4C]"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Sticky Order Summary & Promo Code Column */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 bg-white rounded-xl border border-[#CCE5D4] p-6 space-y-5">
            <h2 className="text-base font-semibold text-[#12261B]">
              {lang === 'en' ? 'Order Summary' : 'অর্ডার সারাংশ'}
            </h2>

            <ul className="divide-y divide-[#CCE5D4] max-h-72 overflow-y-auto pr-1">
              {items.map((item) => {
                const product = products.find((p) => p.id === item.productId);
                if (!product) return null;
                return (
                  <li key={item.key} className="py-3 flex items-center gap-3">
                    <ProductImage
                      src={product.image}
                      alt={product.name[lang]}
                      title={product.name[lang]}
                      className="w-14 h-14 rounded-lg shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#12261B] truncate">
                        {product.name[lang]}
                      </p>
                      <p className="text-xs text-[#4A6355] tabular-nums">
                        {toLocaleDigits(item.quantity, lang)} × {formatWeight(item.weightKg, lang)}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-[#12261B] tabular-nums">
                      {formatBDT(item.unitPriceBdt * item.quantity, lang)}
                    </span>
                  </li>
                );
              })}
            </ul>

            {/* Promo Code Box */}
            <div className="pt-4 border-t border-[#CCE5D4] space-y-2.5">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Tag
                    className="w-3.5 h-3.5 text-[#4A6355] absolute left-3 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    placeholder={lang === 'en' ? 'Promo code (e.g. CHALBARI10)' : 'প্রোমো কোড দিন'}
                    className="w-full pl-8 pr-3 py-2 text-xs uppercase bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg focus:outline-none focus:border-[#257D4C]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleApplyPromo()}
                  className="px-4 py-2 rounded-lg border border-[#12261B] text-xs font-semibold text-[#12261B] hover:bg-[#12261B] hover:text-white transition-colors cursor-pointer"
                >
                  {lang === 'en' ? 'Apply' : 'প্রয়োগ'}
                </button>
              </div>

              {promoFeedback && (
                <p
                  className={`text-xs ${
                    totals.promoResult.valid ? 'text-[#257D4C] font-medium' : 'text-red-700'
                  }`}
                >
                  {promoFeedback}
                </p>
              )}

              {/* Quick-Apply Active Promos */}
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#4A6355]">
                <span>{lang === 'en' ? 'Try:' : 'কোড:'}</span>
                {promos
                  .filter((p) => p.active)
                  .map((p) => (
                    <button
                      key={p.code}
                      type="button"
                      onClick={() => handleApplyPromo(p.code)}
                      className="underline underline-offset-2 hover:text-[#257D4C] font-medium cursor-pointer"
                    >
                      {p.code}
                    </button>
                  ))}
              </div>
            </div>

            {/* Totals Breakdown */}
            <div className="pt-4 border-t border-[#CCE5D4] space-y-2 text-sm">
              <div className="flex justify-between text-[#4A6355]">
                <span>{UI_COPY.cart.subtotal[lang]}</span>
                <span className="tabular-nums text-[#12261B]">
                  {formatBDT(totals.subtotalBdt, lang)}
                </span>
              </div>
              {totals.discountBdt > 0 && (
                <div className="flex justify-between text-[#257D4C] font-medium">
                  <span>
                    {lang === 'en' ? 'Discount' : 'ছাড়'} ({appliedPromo})
                  </span>
                  <span className="tabular-nums">-{formatBDT(totals.discountBdt, lang)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#4A6355]">
                <span>{UI_COPY.cart.delivery[lang]}</span>
                <span className="tabular-nums text-[#12261B]">
                  {totals.deliveryFeeBdt === 0
                    ? UI_COPY.cart.free[lang]
                    : formatBDT(totals.deliveryFeeBdt, lang)}
                </span>
              </div>
              <div className="pt-3 border-t border-[#CCE5D4] flex justify-between items-baseline">
                <span className="font-semibold text-[#12261B]">{UI_COPY.cart.total[lang]}</span>
                <span className="text-2xl font-semibold text-[#12261B] tabular-nums">
                  {formatBDT(totals.totalBdt, lang)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-5 min-h-[48px] rounded-lg bg-[#257D4C] hover:bg-[#1D663D] text-white text-sm font-medium transition-colors cursor-pointer tabular-nums"
            >
              {UI_COPY.cart.placeOrder[lang]} · {formatBDT(totals.totalBdt, lang)}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
