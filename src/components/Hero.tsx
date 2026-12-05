import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { AppRoute, Lang, SiteCmsContent } from '../types';
import { formatBDT, UI_COPY } from '../data/translations';
import { ProductImage } from './ProductImage';

interface HeroProps {
  lang: Lang;
  cms: SiteCmsContent;
  onChangeLang: (lang: Lang) => void;
  onNavigate: (route: AppRoute) => void;
}

export function Hero({ lang, cms, onChangeLang, onNavigate }: HeroProps) {
  return (
    <section id="top" className="pt-5 pb-8 sm:pt-7 sm:pb-10">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Compact Top Utility Strip: Origin + Instant EN / বাংলা Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <p className="text-xs font-medium text-[#5F6368]">
            {cms.hero.kicker[lang]}
          </p>

          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center p-0.5 rounded-lg bg-[#F0F4F9] border border-[#DADCE0]"
          >
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              aria-pressed={lang === 'en'}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'en'
                  ? 'bg-white text-[#202124] shadow-xs'
                  : 'text-[#5F6368] hover:text-[#202124]'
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
                  ? 'bg-white text-[#202124] shadow-xs'
                  : 'text-[#5F6368] hover:text-[#202124]'
              }`}
            >
              বাংলা
            </button>
          </div>
        </div>

        {/* Warm Cream Editorial Hero Banner (Material 3 Feature Container) */}
        <div className="relative overflow-hidden rounded-[24px] border border-[#DADCE0] min-h-[360px] sm:min-h-[410px] flex flex-col justify-between bg-[#F8F6F0]">
          {/* Studio Background Photo */}
          <div className="absolute inset-0">
            <ProductImage
              src={cms.hero.image}
              alt="Three stoneware bowls of Chalbari red fiber rice, fine white Miniket rice, and aromatic Chinigura rice on sunlit travertine"
              title={cms.brand[lang]}
              className="w-full h-full"
              imgClassName="object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[#F8F6F0]/88 lg:bg-gradient-to-r lg:from-[#F8F6F0]/95 lg:via-[#F8F6F0]/85 lg:to-[#F8F6F0]/35"
            />
          </div>

          {/* Foreground Content Layer */}
          <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end p-6 sm:p-10 lg:p-12">
            {/* Left Dominant Copy & Primary Actions */}
            <div className="lg:col-span-7 flex flex-col justify-center self-center">
              <h1 className="text-[clamp(1.75rem,3.2vw,2.75rem)] font-semibold leading-[1.2] tracking-tight text-[#202124] max-w-xl">
                {cms.hero.title[lang]}
              </h1>

              <p className="mt-3.5 text-sm sm:text-base leading-[1.65] text-[#5F6368] max-w-lg">
                {cms.hero.subtitle[lang]}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'shop' })}
                  className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-full bg-[#1A73E8] hover:bg-[#1557B0] text-white text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1A73E8]"
                >
                  <span>{cms.hero.primaryCta[lang]}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'wholesale' })}
                  className="inline-flex items-center px-6 py-3 min-h-[44px] rounded-full bg-[#E8F0FE] hover:bg-[#D2E3FC] text-[#174EA6] text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {cms.hero.secondaryCta[lang]}
                </button>
              </div>
            </div>

            {/* Right Quick-Jump Mill Rates Panel */}
            <div className="lg:col-span-5 lg:justify-self-end w-full lg:max-w-sm">
              <div className="rounded-2xl bg-[#FFFFFF] border border-[#DADCE0] p-4 sm:p-5 text-[#202124] shadow-xs">
                <p className="text-xs font-semibold text-[#174EA6] pb-2.5 border-b border-[#DADCE0]">
                  {cms.hero.millRatesTitle[lang]}
                </p>

                <div className="divide-y divide-[#F0F4F9]">
                  {cms.hero.featuredPicks.map((item, idx) => (
                    <button
                      key={`${item.category}-${idx}`}
                      type="button"
                      onClick={() =>
                        onNavigate({ page: 'shop', initialCategory: item.category })
                      }
                      className="w-full py-2.5 min-h-[44px] flex items-center justify-between gap-3 text-left group cursor-pointer"
                    >
                      <span className="text-xs sm:text-sm font-medium text-[#202124] group-hover:text-[#1A73E8] transition-colors">
                        {item.name[lang]}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1A73E8] tabular-nums shrink-0">
                        <span>
                          {formatBDT(item.rateBdt, lang)}
                          {UI_COPY.catalog.perKg[lang]}
                        </span>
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

        {/* Clean 4-Column Hairline Value Strip Below Banner */}
        <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 bg-white rounded-xl border border-[#DADCE0] divide-y lg:divide-y-0 lg:divide-x divide-[#DADCE0]">
          {cms.hero.trustStrip.map((item, idx) => (
            <div key={idx} className="py-3.5 px-4 sm:px-5">
              <p className="text-xs sm:text-[13px] font-semibold text-[#202124]">
                {item.label[lang]}
              </p>
              <p className="mt-0.5 text-[11px] sm:text-xs text-[#5F6368]">
                {item.detail[lang]}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
