import { Lang, SiteCmsContent } from '../types';
import { toLocaleDigits } from '../data/translations';

interface SourcingSectionProps {
  lang: Lang;
  cms: SiteCmsContent;
}

export function SourcingSection({ lang, cms }: SourcingSectionProps) {
  return (
    <section id="sourcing" className="py-14 sm:py-18 border-t border-[#DADCE0] bg-[#F8F9FA]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <p className="text-xs font-semibold text-[#137333]">{cms.sourcing.eyebrow[lang]}</p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-[#202124]">
            {cms.sourcing.heading[lang]}
          </h2>
        </div>

        <div className="mt-9 grid grid-cols-1 md:grid-cols-3 gap-8 pb-10 border-b border-[#DADCE0]">
          {cms.sourcing.steps.map((step, idx) => (
            <div key={`${step.index}-${idx}`} className="space-y-2">
              <p className="text-xs font-semibold text-[#137333] tabular-nums">
                {toLocaleDigits(step.index, lang)}.
              </p>
              <h3 className="text-base font-semibold text-[#202124]">{step.title[lang]}</h3>
              <p className="text-sm leading-relaxed text-[#5F6368]">{step.desc[lang]}</p>
            </div>
          ))}
        </div>

        {/* Adjacent Proof: Attributable Customer Testimonials */}
        <div className="mt-9 grid grid-cols-1 md:grid-cols-2 gap-6">
          {cms.sourcing.testimonials.map((t, i) => (
            <figure
              key={i}
              className="bg-white rounded-xl border border-[#DADCE0] p-6 flex flex-col justify-between"
            >
              <blockquote className="text-[15px] leading-relaxed text-[#202124]">
                “{t.quote[lang]}”
              </blockquote>
              <figcaption className="mt-5 pt-4 border-t border-[#DADCE0]">
                <p className="text-sm font-semibold text-[#202124]">{t.author[lang]}</p>
                <p className="text-xs text-[#5F6368] mt-0.5">{t.meta[lang]}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
