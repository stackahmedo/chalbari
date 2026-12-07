import { ArrowRight, CheckCircle2, CreditCard, PackageCheck, ShoppingBag, Truck } from 'lucide-react';
import { AppRoute, Lang, SiteCmsContent } from '../types';

interface HowToOrderPageProps {
  lang: Lang;
  cms: SiteCmsContent;
  onNavigate: (route: AppRoute) => void;
}

const STEP_ICONS = [ShoppingBag, PackageCheck, CreditCard, Truck];

export function HowToOrderPage({ lang, cms, onNavigate }: HowToOrderPageProps) {
  const steps = cms.howToOrder.steps;

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#257D4C]">
          {cms.howToOrder.eyebrow[lang]}
        </p>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#12261B] tracking-tight">
          {cms.howToOrder.heading[lang]}
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#4A6355] leading-relaxed">
          {cms.howToOrder.subtitle[lang]}
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
        {steps.map((step, idx) => {
          const Icon = STEP_ICONS[idx % STEP_ICONS.length];
          const numEn = String(idx + 1).padStart(2, '0');
          const numBn = numEn.replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
          return (
            <div
              key={idx}
              className="rounded-xl border border-[#CCE5D4] bg-white p-6 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#E6F4EA] text-[#257D4C]">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="text-xs font-semibold text-[#4A6355] tabular-nums">
                  {lang === 'en' ? `STEP ${numEn}` : `ধাপ ${numBn}`}
                </span>
              </div>
              <h2 className="text-lg font-semibold text-[#12261B]">{step.title[lang]}</h2>
              <p className="text-sm text-[#4A6355] leading-relaxed">{step.desc[lang]}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-8 rounded-xl border border-[#CCE5D4] bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#257D4C] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-[#12261B]">
              {lang === 'en'
                ? 'Prefer ordering by phone or WhatsApp?'
                : 'ফোন বা হোয়াটসঅ্যাপে অর্ডার করতে চান?'}
            </p>
            <p className="text-xs sm:text-sm text-[#4A6355] mt-0.5 tabular-nums">
              {lang === 'en'
                ? 'Call or message 01302-059685 daily from 8:00 AM – 9:00 PM.'
                : 'প্রতিদিন সকাল ৮টা – রাত ৯টা পর্যন্ত ০১৩০২-০৫৯৬৮৫ নম্বরে কল বা মেসেজ করুন।'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'shop' })}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#257D4C] hover:bg-[#1D663D] text-white text-sm font-medium transition-colors cursor-pointer"
          >
            <span>{lang === 'en' ? 'Browse All Products' : 'সকল পণ্য দেখুন'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'track' })}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#CCE5D4] bg-[#F3FAF5] hover:bg-[#E6F4EA] text-[#12261B] text-sm font-medium transition-colors cursor-pointer"
          >
            <span>{lang === 'en' ? 'Track an Order' : 'অর্ডার ট্র্যাক করুন'}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
