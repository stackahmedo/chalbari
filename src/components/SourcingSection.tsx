import { Lang } from '../types';
import { toLocaleDigits, UI_COPY } from '../data/translations';

interface SourcingSectionProps {
  lang: Lang;
}

export function SourcingSection({ lang }: SourcingSectionProps) {
  return (
    <section id="sourcing" className="py-14 sm:py-18 border-t border-[#CCE5D4]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <p className="text-xs font-medium text-[#257D4C]">{UI_COPY.sourcing.eyebrow[lang]}</p>
          <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-[#12261B]">
            {UI_COPY.sourcing.heading[lang]}
          </h2>
        </div>

        <div className="mt-9 grid grid-cols-1 md:grid-cols-3 gap-8 pb-10 border-b border-[#CCE5D4]">
          {UI_COPY.sourcing.steps.map((step) => (
            <div key={step.index} className="space-y-2">
              <p className="text-xs font-medium text-[#9A6B2F] tabular-nums">
                {toLocaleDigits(step.index, lang)}.
              </p>
              <h3 className="text-base font-semibold text-[#12261B]">{step.title[lang]}</h3>
              <p className="text-sm leading-relaxed text-[#4A6355]">{step.desc[lang]}</p>
            </div>
          ))}
        </div>

        {/* Adjacent Proof: Attributable Customer Testimonials */}
        <div className="mt-9 grid grid-cols-1 md:grid-cols-2 gap-6">
          {UI_COPY.sourcing.testimonials.map((t, i) => (
            <figure
              key={i}
              className="bg-white rounded-xl border border-[#CCE5D4] p-6 flex flex-col justify-between"
            >
              <blockquote className="text-[15px] leading-relaxed text-[#12261B]">
                “{t.quote[lang]}”
              </blockquote>
              <figcaption className="mt-5 pt-4 border-t border-[#CCE5D4]">
                <p className="text-sm font-semibold text-[#12261B]">{t.author[lang]}</p>
                <p className="text-xs text-[#4A6355] mt-0.5">{t.meta[lang]}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
