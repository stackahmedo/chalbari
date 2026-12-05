import { FormEvent, useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { Lang, RiceProduct, WholesaleInquiry } from '../types';
import { formatBDT, toLocaleDigits } from '../data/translations';
import { getWholesaleDiscountPercent } from '../utils/commerce';

interface WholesalePageProps {
  lang: Lang;
  products: RiceProduct[];
  onSubmitInquiry: (inquiry: Omit<WholesaleInquiry, 'id' | 'createdAt' | 'status'>) => WholesaleInquiry;
}

const QUANTITY_TIERS = [50, 100, 250, 500, 1000];

export function WholesalePage({ lang, products, onSubmitInquiry }: WholesalePageProps) {
  const [productId, setProductId] = useState(products[2]?.id ?? products[0]?.id ?? '');
  const [quantityKg, setQuantityKg] = useState(250);
  const [businessName, setBusinessName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Dhaka');
  const [notes, setNotes] = useState('');
  const [submittedQuote, setSubmittedQuote] = useState<WholesaleInquiry | null>(null);

  const selectedProduct = products.find((p) => p.id === productId) ?? products[0];

  const pricing = useMemo(() => {
    const sack25 = selectedProduct.packs.find((p) => p.weightKg === 25) ?? selectedProduct.packs[0];
    const basePerKg = sack25.priceBdt / sack25.weightKg;
    const discountPct = getWholesaleDiscountPercent(quantityKg);
    const perKgQuote = Math.round(basePerKg * (1 - discountPct / 100));
    const total = perKgQuote * quantityKg;
    const saved = Math.round((basePerKg - perKgQuote) * quantityKg);
    return { basePerKg: Math.round(basePerKg), discountPct, perKgQuote, total, saved };
  }, [selectedProduct, quantityKg]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!businessName.trim() || !contactName.trim() || !phone.trim()) return;
    const created = onSubmitInquiry({
      businessName: businessName.trim(),
      contactName: contactName.trim(),
      phone: phone.trim(),
      city: city.trim() || 'Dhaka',
      productId: selectedProduct.id,
      quantityKg,
      perKgQuoteBdt: pricing.perKgQuote,
      estimatedTotalBdt: pricing.total,
      notes: notes.trim(),
    });
    setSubmittedQuote(created);
    setBusinessName('');
    setContactName('');
    setPhone('');
    setNotes('');
  };

  return (
    <div className="py-10 sm:py-14">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#3B281E]">
            {lang === 'en' ? 'Restaurants · Catering · Corporate Pantries' : 'রেস্টুরেন্ট · ক্যাটারিং · কর্পোরেট'}
          </p>
          <h1 className="mt-1.5 font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1E1916]">
            {lang === 'en'
              ? 'Mill-direct wholesale rice supply.'
              : 'সরাসরি মিল থেকে পাইকারি চাল সরবরাহ।'}
          </h1>
          <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#655A52]">
            {lang === 'en'
              ? 'Order sealed 25kg or 50kg sacks starting at 50kg with guaranteed consistent crop lots, GST/VAT invoices, and scheduled Dhaka truck dispatch.'
              : '৫০ কেজি থেকে শুরু করে ২৫ বা ৫০ কেজির সিল করা বস্তায় পাইকারি মূল্যে চাল নিন—একই ব্যাচের মান, ইনভয়েস এবং নির্দিষ্ট সময়ে ডেলিভারি।'}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Tier Calculator & Live Rate Card */}
          <div className="lg:col-span-6 bg-white rounded-xl border border-[#E5DDD0] p-6 sm:p-7 space-y-6">
            <div>
              <label htmlFor="wh-product" className="block text-xs font-medium text-[#655A52] mb-2">
                {lang === 'en' ? 'Select Rice Variety' : 'চালের জাত বেছে নিন'}
              </label>
              <select
                id="wh-product"
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg focus:outline-none focus:border-[#3B281E]"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name[lang]} ({p.origin[lang]})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-medium text-[#655A52] mb-2">
                {lang === 'en' ? 'Order Volume (kg)' : 'পরিমাণ (কেজি)'}
              </span>
              <div className="grid grid-cols-5 gap-1.5 p-1 rounded-lg bg-[#F3EDE2]">
                {QUANTITY_TIERS.map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setQuantityKg(tier)}
                    aria-pressed={quantityKg === tier}
                    className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer tabular-nums ${
                      quantityKg === tier
                        ? 'bg-white text-[#1E1916] shadow-xs'
                        : 'text-[#655A52] hover:text-[#1E1916]'
                    }`}
                  >
                    {toLocaleDigits(tier, lang)}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-5 border-t border-[#E5DDD0] grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-[#655A52]">
                  {lang === 'en' ? 'Wholesale Rate' : 'পাইকারি দর'}
                </p>
                <p className="mt-1 font-serif text-3xl font-semibold text-[#1E1916] tabular-nums">
                  {formatBDT(pricing.perKgQuote, lang)}
                  <span className="text-sm font-sans font-normal text-[#655A52]">
                    {lang === 'en' ? '/kg' : '/কেজি'}
                  </span>
                </p>
                <p className="mt-1 text-xs font-medium text-[#3B281E] tabular-nums">
                  {toLocaleDigits(pricing.discountPct, lang)}%{' '}
                  {lang === 'en' ? 'below retail 25kg rate' : 'কম ২৫ কেজি খুচরা দরের চেয়ে'}
                </p>
              </div>

              <div className="text-right">
                <p className="text-xs text-[#655A52]">
                  {lang === 'en' ? 'Estimated Total' : 'আনুমানিক মোট'}
                </p>
                <p className="mt-1 font-serif text-3xl font-semibold text-[#1E1916] tabular-nums">
                  {formatBDT(pricing.total, lang)}
                </p>
                <p className="mt-1 text-xs font-medium text-[#8C6239] tabular-nums">
                  {lang === 'en' ? 'Save' : 'সাশ্রয়'} {formatBDT(pricing.saved, lang)}
                </p>
              </div>
            </div>

            <dl className="pt-5 border-t border-[#E5DDD0] grid grid-cols-3 gap-3 text-xs">
              <div>
                <dt className="text-[#655A52]">{lang === 'en' ? '50–99 kg' : '৫০–৯৯ কেজি'}</dt>
                <dd className="mt-0.5 font-semibold text-[#1E1916] tabular-nums">5% off</dd>
              </div>
              <div>
                <dt className="text-[#655A52]">{lang === 'en' ? '100–249 kg' : '১০০–২৪৯ কেজি'}</dt>
                <dd className="mt-0.5 font-semibold text-[#1E1916] tabular-nums">8% off</dd>
              </div>
              <div>
                <dt className="text-[#655A52]">{lang === 'en' ? '500+ kg' : '৫০০+ কেজি'}</dt>
                <dd className="mt-0.5 font-semibold text-[#1E1916] tabular-nums">14% off</dd>
              </div>
            </dl>
          </div>

          {/* Request Wholesale Quote Form */}
          <div className="lg:col-span-6 bg-white rounded-xl border border-[#E5DDD0] p-6 sm:p-7">
            {submittedQuote ? (
              <div className="py-6 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#3B281E]">
                  <Check className="w-4 h-4" />
                  <span>{lang === 'en' ? 'Wholesale Quote Logged' : 'পাইকারি অনুরোধ গৃহীত'}</span>
                </div>
                <h2 className="font-serif text-2xl font-semibold text-[#1E1916] tabular-nums">
                  #{submittedQuote.id}
                </h2>
                <p className="text-sm text-[#655A52]">
                  {lang === 'en'
                    ? `Our B2B dispatch desk will call ${submittedQuote.phone} within 2 hours to confirm delivery schedule and invoice.`
                    : `আমাদের পাইকারি বিভাগ ২ ঘণ্টার মধ্যে ${submittedQuote.phone} নম্বরে কল করে ডেলিভারি নিশ্চিত করবে।`}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedQuote(null)}
                  className="px-5 py-2.5 rounded-lg bg-[#3B281E] hover:bg-[#261912] text-white text-sm font-medium cursor-pointer"
                >
                  {lang === 'en' ? 'Request Another Quote' : 'আরেকটি কোটেশন নিন'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="text-base font-semibold text-[#1E1916]">
                  {lang === 'en' ? 'Request Formal B2B Quote' : 'পাইকারি কোটেশন অনুরোধ করুন'}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="wh-biz" className="block text-xs text-[#655A52] mb-1">
                      {lang === 'en' ? 'Business / Restaurant Name' : 'প্রতিষ্ঠানের নাম'}
                    </label>
                    <input
                      id="wh-biz"
                      type="text"
                      required
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="e.g. Dhaka Spice House"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg focus:outline-none focus:border-[#3B281E]"
                    />
                  </div>
                  <div>
                    <label htmlFor="wh-contact" className="block text-xs text-[#655A52] mb-1">
                      {lang === 'en' ? 'Contact Person' : 'যোগাযোগকারীর নাম'}
                    </label>
                    <input
                      id="wh-contact"
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg focus:outline-none focus:border-[#3B281E]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="wh-phone" className="block text-xs text-[#655A52] mb-1">
                      {lang === 'en' ? 'Phone / WhatsApp' : 'মোবাইল / হোয়াটসঅ্যাপ'}
                    </label>
                    <input
                      id="wh-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="017XXXXXXXX"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg tabular-nums focus:outline-none focus:border-[#3B281E]"
                    />
                  </div>
                  <div>
                    <label htmlFor="wh-city" className="block text-xs text-[#655A52] mb-1">
                      {lang === 'en' ? 'City / Area' : 'শহর / এলাকা'}
                    </label>
                    <input
                      id="wh-city"
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg focus:outline-none focus:border-[#3B281E]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="wh-notes" className="block text-xs text-[#655A52] mb-1">
                    {lang === 'en' ? 'Delivery Frequency & Sack Notes' : 'ডেলিভারি ও বস্তার নির্দেশনা'}
                  </label>
                  <textarea
                    id="wh-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={
                      lang === 'en'
                        ? 'e.g. Need 10 × 25kg sacks delivered on the 1st of every month...'
                        : 'যেমন: প্রতি মাসের ১ তারিখে ১০ বস্তা ২৫ কেজি চাল প্রয়োজন...'
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E5DDD0] rounded-lg focus:outline-none focus:border-[#3B281E]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-5 min-h-[46px] rounded-lg bg-[#3B281E] hover:bg-[#261912] text-white text-sm font-medium cursor-pointer tabular-nums"
                >
                  {lang === 'en'
                    ? `Submit Quote · ${quantityKg}kg (${formatBDT(pricing.total, lang)})`
                    : `কোটেশন পাঠান · ${toLocaleDigits(quantityKg, lang)} কেজি (${formatBDT(pricing.total, lang)})`}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
