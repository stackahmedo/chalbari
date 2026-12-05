import { useState } from 'react';
import { ArrowRight, Check, Copy, Tag } from 'lucide-react';
import { AppRoute, Lang, PromoCode } from '../types';
import { formatBDT, toLocaleDigits } from '../data/translations';

interface OffersPageProps {
  lang: Lang;
  promos: PromoCode[];
  onNavigate: (route: AppRoute) => void;
}

export function OffersPage({ lang, promos, onNavigate }: OffersPageProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const activePromos = promos.filter((p) => p.active);

  const handleCopy = (code: string) => {
    try {
      navigator.clipboard?.writeText(code);
    } catch {
      // ignore clipboard errors
    }
    setCopiedCode(code);
    window.setTimeout(() => setCopiedCode(null), 1500);
  };

  return (
    <div className="py-10 sm:py-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold text-[#C49A45] uppercase tracking-wider">
            {lang === 'en' ? 'Special Offers' : 'বিশেষ অফার'}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#202124]">
            {lang === 'en' ? 'Current Promo Codes & Pack Savings' : 'চলমান প্রোমো কোড ও সাশ্রয়'}
          </h1>
          <p className="text-sm sm:text-base text-[#5F6368]">
            {lang === 'en'
              ? 'Apply any active promo code at checkout or choose 25 kg sacks for the lowest per-kg rate.'
              : 'চেকআউটে প্রোমো কোড ব্যবহার করুন অথবা সবচেয়ে কম কেজি দরের জন্য ২৫ কেজি বস্তা বেছে নিন।'}
          </p>
        </div>

        {activePromos.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#DADCE0] p-10 text-center text-sm text-[#5F6368]">
            {lang === 'en'
              ? 'No active promo codes at the moment.'
              : 'এই মুহূর্তে কোনো সক্রিয় প্রোমো কোড নেই।'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {activePromos.map((promo) => (
              <div
                key={promo.code}
                className="bg-white rounded-xl border border-[#DADCE0] p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F0F4F9] text-xs font-semibold text-[#1A73E8]">
                    <Tag className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
                    <span>{promo.code}</span>
                  </div>
                  <p className="text-sm font-medium text-[#202124]">{promo.description[lang]}</p>
                  <p className="text-xs text-[#5F6368] tabular-nums">
                    {lang === 'en'
                      ? `Minimum order: ${formatBDT(promo.minSubtotalBdt, lang)}`
                      : `ন্যূনতম অর্ডার: ${formatBDT(promo.minSubtotalBdt, lang)}`}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy(promo.code)}
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] hover:bg-[#F0F4F9] text-xs font-semibold text-[#202124] cursor-pointer"
                >
                  {copiedCode === promo.code ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#1A73E8]" strokeWidth={1.6} aria-hidden="true" />
                      <span>{lang === 'en' ? 'Copied' : 'কপি হয়েছে'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
                      <span>{lang === 'en' ? 'Copy Code' : 'কোড কপি করুন'}</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="bg-white rounded-xl border border-[#DADCE0] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#202124]">
              {lang === 'en'
                ? `Free Dhaka delivery on orders ${formatBDT(2500, lang)}+`
                : `${toLocaleDigits(2500, lang)}৳+ অর্ডারে ঢাকায় ফ্রি ডেলিভারি`}
            </h2>
            <p className="mt-1 text-sm text-[#5F6368]">
              {lang === 'en'
                ? 'Combine daily staples and aromatic rice in one order to unlock free delivery.'
                : 'প্রতিদিনের চাল ও পোলাও চাল একসাথে অর্ডার করে ফ্রি ডেলিভারি সুবিধা নিন।'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'shop' })}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1A73E8] hover:bg-[#1557B0] text-[#F8F9FA] text-sm font-semibold cursor-pointer"
          >
            <span>{lang === 'en' ? 'Shop All Rice' : 'সকল চাল দেখুন'}</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
