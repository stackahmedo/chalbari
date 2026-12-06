import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { AppRoute, Lang, RiceCategory } from '../types';
import { HERO_IMAGE_PATH } from '../data/products';
import { formatBDT, UI_COPY } from '../data/translations';
import { ProductImage } from './ProductImage';

interface HeroProps {
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  onNavigate: (route: AppRoute) => void;
}

const FEATURED_PICKS: {
  category: RiceCategory;
  name: { en: string; bn: string };
  sackPriceBdt: number;
}[] = [
  {
    category: 'miniket',
    name: { en: 'Johura Miniket (25kg)', bn: 'জহুরা মিনিকেট (২৫ কেজি)' },
    sackPriceBdt: 1700,
  },
  {
    category: 'basmati',
    name: { en: 'Johura Basmati (25kg)', bn: 'জহুরা বাসমতি (২৫ কেজি)' },
    sackPriceBdt: 2100,
  },
  {
    category: 'chinigura',
    name: { en: 'Pusti Chinigura (25kg)', bn: 'পুষ্টি চিনিগুঁড়া (২৫ কেজি)' },
    sackPriceBdt: 4500,
  },
];

export function TrustStrip({ lang }: { lang: Lang }) {
  return (
    <section aria-label={lang === 'en' ? 'Delivery and quality promises' : 'ডেলিভারি ও মানের নিশ্চয়তা'} className="py-6 sm:py-8">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 bg-white rounded-xl border border-[#CCE5D4] divide-y lg:divide-y-0 lg:divide-x divide-[#CCE5D4]">
          {UI_COPY.hero.trustStrip.map((item, idx) => (
            <div key={idx} className="py-3.5 px-4 sm:px-5">
              <p className="text-xs sm:text-[13px] font-semibold text-[#12261B]">
                {item.label[lang]}
              </p>
              <p className="mt-0.5 text-[11px] sm:text-xs text-[#4A6355]">
                {item.detail[lang]}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Hero({ lang, onChangeLang, onNavigate }: HeroProps) {
  return (
    <section id="top" className="pt-4 pb-3 sm:pt-6 sm:pb-4">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Compact Top Utility Strip: Origin + Instant EN / বাংলা Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <p className="text-xs font-medium text-[#4A6355]">
            {UI_COPY.hero.kicker[lang]}
          </p>

          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center p-0.5 rounded-lg bg-[#E6F4EA] border border-[#CCE5D4]"
          >
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              aria-pressed={lang === 'en'}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'en'
                  ? 'bg-white text-[#12261B] shadow-xs'
                  : 'text-[#4A6355] hover:text-[#12261B]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('bn')}
              aria-pressed={lang === 'bn'}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'bn'
                  ? 'bg-white text-[#12261B] shadow-xs'
                  : 'text-[#4A6355] hover:text-[#12261B]'
              }`}
            >
              বাংলা
            </button>
          </div>
        </div>

        {/* Luminous Light-Green Panoramic Editorial Hero Banner */}
        <div className="relative overflow-hidden rounded-2xl border border-[#CCE5D4] min-h-[380px] sm:min-h-[430px] flex flex-col justify-between bg-[#E6F4EA]">
          {/* Full-Bleed Studio Background Photo */}
          <div className="absolute inset-0">
            <ProductImage
              src={HERO_IMAGE_PATH}
              alt="Three stoneware bowls of চালবাড়ি red fiber rice, fine white Miniket rice, and aromatic Chinigura rice on sunlit travertine"
              title={UI_COPY.brand[lang]}
              priority
              className="w-full h-full"
              imgClassName="object-center"
            />
            {/* Measured Light-Green Luminous Scrim for Crisp High-Contrast Dark Ink */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#E3F5E8]/96 via-[#EDF8F0]/88 to-[#EDF8F0]/30"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#E3F5E8]/85 via-transparent to-transparent lg:hidden"
            />
          </div>

          {/* Foreground Content Layer */}
          <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end p-6 sm:p-10 lg:p-12">
            {/* Left Dominant Copy & Primary Actions */}
            <div className="lg:col-span-7 flex flex-col justify-center self-center">
              <h1 className="font-serif text-[clamp(2rem,3.6vw,3.3rem)] font-semibold leading-[1.1] tracking-tight text-[#12261B] max-w-xl">
                {UI_COPY.hero.title[lang]}
              </h1>

              <p className="mt-4 text-sm sm:text-[15px] leading-[1.65] text-[#2F4A3B] max-w-lg">
                {UI_COPY.hero.subtitle[lang]}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'shop' })}
                  className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-lg bg-[#257D4C] hover:bg-[#1D663D] text-white text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#257D4C]"
                >
                  <span>{lang === 'en' ? 'Shop All Rice' : 'সব চাল দেখুন'}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'wholesale' })}
                  className="inline-flex items-center px-5 py-3 min-h-[44px] rounded-lg border border-[#B4DBC0] bg-white/85 hover:bg-white text-[#12261B] text-sm font-medium backdrop-blur-xs transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {lang === 'en' ? 'Bulk & Wholesale' : 'পাইকারি অর্ডার'}
                </button>
              </div>
            </div>

            {/* Right Quick-Jump Mill Rates Panel */}
            <div className="lg:col-span-5 lg:justify-self-end w-full lg:max-w-sm">
              <div className="rounded-xl bg-white/90 backdrop-blur-md border border-[#CCE5D4] p-4 text-[#12261B] shadow-xs">
                <p className="text-[11px] font-semibold text-[#257D4C] pb-2.5 border-b border-[#CCE5D4]">
                  {lang === 'en'
                    ? 'Chal Bari BD · Official 25kg Sack Rates'
                    : 'চাল বাড়ি বিডি · আজকের ২৫ কেজি বস্তার দর'}
                </p>

                <div className="divide-y divide-[#E6F4EA]">
                  {FEATURED_PICKS.map((item) => (
                    <button
                      key={item.category}
                      type="button"
                      onClick={() =>
                        onNavigate({ page: 'shop', initialCategory: item.category })
                      }
                      className="w-full py-2.5 flex items-center justify-between gap-3 text-left group cursor-pointer"
                    >
                      <span className="text-xs sm:text-sm font-medium text-[#12261B] group-hover:text-[#257D4C] group-hover:underline underline-offset-4 transition-colors">
                        {item.name[lang]}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#257D4C] tabular-nums shrink-0">
                        <span>{formatBDT(item.sackPriceBdt, lang)}</span>
                        <ArrowUpRight
                          className="w-3.5 h-3.5 opacity-75 group-hover:opacity-100 transition-opacity"
                          aria-hidden="true"
                        />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
