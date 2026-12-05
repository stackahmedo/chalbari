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
          <p className="text-xs font-medium text-[#655A52]">
            {cms.hero.kicker[lang]}
          </p>

          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center p-0.5 rounded-lg bg-[#F3EDE2] border border-[#E5DDD0]"
          >
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              aria-pressed={lang === 'en'}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'en'
                  ? 'bg-white text-[#1E1916] shadow-xs'
                  : 'text-[#655A52] hover:text-[#1E1916]'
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
                  ? 'bg-white text-[#1E1916] shadow-xs'
                  : 'text-[#655A52] hover:text-[#1E1916]'
              }`}
            >
              বাংলা
            </button>
          </div>
        </div>

        {/* Luminous Light-Green Panoramic Editorial Hero Banner */}
        <div className="relative overflow-hidden rounded-2xl border border-[#E5DDD0] min-h-[380px] sm:min-h-[430px] flex flex-col justify-between bg-[#F3EDE2]">
          {/* Full-Bleed Studio Background Photo */}
          <div className="absolute inset-0">
            <ProductImage
              src={cms.hero.image}
              alt="Three stoneware bowls of Chalbari red fiber rice, fine white Miniket rice, and aromatic Chinigura rice on sunlit travertine"
              title={cms.brand[lang]}
              className="w-full h-full"
              imgClassName="object-center"
            />
            {/* Measured Light-Green Luminous Scrim for Crisp High-Contrast Dark Ink */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#F5EFE6]/96 via-[#FAF7F2]/88 to-[#FAF7F2]/30"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#F5EFE6]/85 via-transparent to-transparent lg:hidden"
            />
          </div>

          {/* Foreground Content Layer */}
          <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end p-6 sm:p-10 lg:p-12">
            {/* Left Dominant Copy & Primary Actions */}
            <div className="lg:col-span-7 flex flex-col justify-center self-center">
              <h1 className="font-serif text-[clamp(2rem,3.6vw,3.3rem)] font-semibold leading-[1.1] tracking-tight text-[#1E1916] max-w-xl">
                {cms.hero.title[lang]}
              </h1>

              <p className="mt-4 text-sm sm:text-[15px] leading-[1.65] text-[#443831] max-w-lg">
                {cms.hero.subtitle[lang]}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'shop' })}
                  className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-lg bg-[#3B281E] hover:bg-[#261912] text-white text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#3B281E]"
                >
                  <span>{cms.hero.primaryCta[lang]}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'wholesale' })}
                  className="inline-flex items-center px-5 py-3 min-h-[44px] rounded-lg border border-[#D6CBB8] bg-white/85 hover:bg-white text-[#1E1916] text-sm font-medium backdrop-blur-xs transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {cms.hero.secondaryCta[lang]}
                </button>
              </div>
            </div>

            {/* Right Quick-Jump Mill Rates Panel */}
            <div className="lg:col-span-5 lg:justify-self-end w-full lg:max-w-sm">
              <div className="rounded-xl bg-white/90 backdrop-blur-md border border-[#E5DDD0] p-4 text-[#1E1916] shadow-xs">
                <p className="text-[11px] font-semibold text-[#3B281E] pb-2.5 border-b border-[#E5DDD0]">
                  {cms.hero.millRatesTitle[lang]}
                </p>

                <div className="divide-y divide-[#F3EDE2]">
                  {cms.hero.featuredPicks.map((item, idx) => (
                    <button
                      key={`${item.category}-${idx}`}
                      type="button"
                      onClick={() =>
                        onNavigate({ page: 'shop', initialCategory: item.category })
                      }
                      className="w-full py-2.5 flex items-center justify-between gap-3 text-left group cursor-pointer"
                    >
                      <span className="text-xs sm:text-sm font-medium text-[#1E1916] group-hover:text-[#3B281E] group-hover:underline underline-offset-4 transition-colors">
                        {item.name[lang]}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B281E] tabular-nums shrink-0">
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
        <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 bg-white rounded-xl border border-[#E5DDD0] divide-y lg:divide-y-0 lg:divide-x divide-[#E5DDD0]">
          {cms.hero.trustStrip.map((item, idx) => (
            <div key={idx} className="py-3.5 px-4 sm:px-5">
              <p className="text-xs sm:text-[13px] font-semibold text-[#1E1916]">
                {item.label[lang]}
              </p>
              <p className="mt-0.5 text-[11px] sm:text-xs text-[#655A52]">
                {item.detail[lang]}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
