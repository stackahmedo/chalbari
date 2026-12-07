import {
  Lang,
  LocalizedText,
  RiceProduct,
  StudioSectionConfig,
  StudioThemeSettings,
} from '../types';
import { formatBDT } from '../data/translations';

interface StudioSectionRendererProps {
  lang: Lang;
  sections: StudioSectionConfig[];
  products: RiceProduct[];
  theme?: StudioThemeSettings;
  previewDevice?: 'desktop' | 'tablet' | 'mobile';
  selectedSectionId?: string | null;
  onSelectSection?: (sectionId: string) => void;
}

function pickLocalized(val: unknown, lang: Lang, fallback = ''): string {
  if (typeof val === 'string') return val;
  if (val && typeof val === 'object' && 'en' in val && 'bn' in val) {
    return (val as LocalizedText)[lang] || (val as LocalizedText).en || fallback;
  }
  return fallback;
}

export function StudioSectionRenderer({
  lang,
  sections,
  products,
  theme,
  previewDevice = 'desktop',
  selectedSectionId,
  onSelectSection,
}: StudioSectionRendererProps) {
  const bgMap: Record<StudioSectionConfig['design']['bgToken'], string> = {
    canvas: theme?.backgroundColor ?? '#F3FAF5',
    surface: theme?.surfaceColor ?? '#FFFFFF',
    soft_green: '#E6F4EA',
    deep_green: theme?.primaryColor ?? '#188038',
  };

  const padMap: Record<StudioSectionConfig['layout']['paddingY'], string> = {
    sm: 'py-4',
    md: 'py-8',
    lg: 'py-12',
  };

  return (
    <div className="space-y-0">
      {sections.map((sec) => {
        const isVisible =
          previewDevice === 'desktop'
            ? sec.visible.desktop
            : previewDevice === 'tablet'
            ? sec.visible.tablet
            : sec.visible.mobile;

        if (!isVisible && !onSelectSection) return null;

        const isSelected = selectedSectionId === sec.id;
        const bgColor = bgMap[sec.design.bgToken];
        const textColor =
          sec.design.textToken === 'white' || sec.design.bgToken === 'deep_green'
            ? '#FFFFFF'
            : theme?.textColor ?? '#12261B';

        const activeProducts = products.filter(
          (p) => p.status !== 'archived' && p.status !== 'draft'
        );

        return (
          <section
            key={sec.id}
            onClick={onSelectSection ? () => onSelectSection(sec.id) : undefined}
            style={{ backgroundColor: bgColor, color: textColor }}
            className={`relative transition-all ${padMap[sec.layout.paddingY]} ${
              onSelectSection ? 'cursor-pointer hover:outline hover:outline-1 hover:outline-[#188038]/50' : ''
            } ${isSelected ? 'outline-2 outline-[#188038] z-10' : ''} ${
              !isVisible ? 'opacity-45' : ''
            }`}
          >
            {onSelectSection && (
              <span
                className={`absolute top-1.5 left-2 px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                  isSelected
                    ? 'bg-[#188038] text-white'
                    : 'bg-black/60 text-white opacity-0 hover:opacity-100'
                }`}
              >
                {sec.name} {!isVisible ? '(Hidden)' : ''}
              </span>
            )}

            <div
              className={`mx-auto px-4 sm:px-6 ${
                sec.layout.container === 'full' ? 'w-full' : 'max-w-[1200px]'
              } ${sec.layout.align === 'center' ? 'text-center' : 'text-left'}`}
            >
              {sec.type === 'announcement_bar' && (
                <p className="text-xs font-medium text-center">
                  {pickLocalized(sec.content.text, lang)}
                </p>
              )}

              {sec.type === 'hero_banner' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  <div className="space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-wider opacity-80">
                      {pickLocalized(sec.content.kicker, lang)}
                    </p>
                    <h2 className="font-serif text-2xl sm:text-3xl font-semibold leading-tight">
                      {pickLocalized(sec.content.title, lang)}
                    </h2>
                    <p className="text-sm opacity-85">
                      {pickLocalized(sec.content.subtitle, lang)}
                    </p>
                    <span
                      style={{ backgroundColor: theme?.primaryColor ?? '#188038' }}
                      className="inline-block px-4 py-2 rounded-lg text-white text-xs font-semibold"
                    >
                      {pickLocalized(sec.content.ctaLabel, lang, 'Shop Now')}
                    </span>
                  </div>
                  {typeof sec.content.image === 'string' && sec.content.image && (
                    <div className="aspect-[16/10] rounded-lg overflow-hidden border border-black/10">
                      <img
                        src={sec.content.image}
                        alt={pickLocalized(sec.content.title, lang)}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>
              )}

              {(sec.type === 'featured_products' || sec.type === 'product_grid') && (
                <div className="space-y-4">
                  <div className="flex items-baseline justify-between">
                    <h3 className="font-serif text-xl font-semibold">
                      {pickLocalized(sec.content.heading, lang, 'Rice Catalog')}
                    </h3>
                    <span className="text-xs opacity-75">
                      {activeProducts.length} {lang === 'en' ? 'items' : 'টি পণ্য'}
                    </span>
                  </div>
                  <div
                    className={`grid gap-3 ${
                      previewDevice === 'mobile'
                        ? 'grid-cols-2'
                        : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'
                    }`}
                  >
                    {activeProducts
                      .slice(0, Number(sec.content.count) || 4)
                      .map((p) => (
                        <div
                          key={p.id}
                          className="rounded-lg border border-black/10 bg-white text-[#12261B] overflow-hidden"
                        >
                          <div className="aspect-square bg-[#E6F4EA] overflow-hidden">
                            <img
                              src={p.image}
                              alt={p.name[lang]}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="p-2.5 space-y-1">
                            <p className="text-xs font-semibold truncate">{p.name[lang]}</p>
                            {sec.content.showPrice !== false && (
                              <p className="text-xs font-bold text-[#188038] tabular-nums">
                                {formatBDT(p.packs[0]?.priceBdt ?? 0, lang)} · {p.packs[0]?.weightKg ?? 5}kg
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {sec.type === 'mill_rates' && (
                <div className="space-y-3">
                  <h3 className="font-serif text-lg font-semibold">
                    {pickLocalized(sec.content.heading, lang)}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {activeProducts.slice(0, 3).map((p) => (
                      <div
                        key={p.id}
                        className="p-3 rounded-lg border border-black/10 bg-white text-[#12261B] flex items-center justify-between text-xs"
                      >
                        <span className="font-medium truncate">{p.name[lang]}</span>
                        <span className="font-bold text-[#188038] tabular-nums shrink-0">
                          {formatBDT(p.packs[0]?.priceBdt ?? 0, lang)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {sec.type === 'trust_strip' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-lg border border-black/10 bg-white/80 text-[#12261B] font-medium">
                    {pickLocalized(sec.content.item1, lang)}
                  </div>
                  <div className="p-3 rounded-lg border border-black/10 bg-white/80 text-[#12261B] font-medium">
                    {pickLocalized(sec.content.item2, lang)}
                  </div>
                </div>
              )}

              {(sec.type === 'sourcing_story' || sec.type === 'rich_text') && (
                <div className="space-y-2 max-w-2xl">
                  <h3 className="font-serif text-xl font-semibold">
                    {pickLocalized(sec.content.heading, lang)}
                  </h3>
                  <p className="text-sm opacity-85 leading-relaxed">
                    {pickLocalized(sec.content.body, lang)}
                  </p>
                </div>
              )}

              {(sec.type === 'campaign_banner' || sec.type === 'cta_banner') && (
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="font-serif text-lg font-semibold">
                      {pickLocalized(sec.content.heading, lang)}
                    </h3>
                    {sec.content.subtitle && (
                      <p className="text-xs opacity-85">
                        {pickLocalized(sec.content.subtitle, lang)}
                      </p>
                    )}
                  </div>
                  <span className="px-4 py-2 rounded-lg bg-[#188038] text-white text-xs font-semibold">
                    {pickLocalized(sec.content.ctaLabel, lang, 'Learn More')}
                  </span>
                </div>
              )}

              {sec.type === 'faq_accordion' && (
                <div className="space-y-2.5 max-w-2xl">
                  <h3 className="font-serif text-lg font-semibold">
                    {pickLocalized(sec.content.heading, lang)}
                  </h3>
                  <div className="p-3 rounded-lg border border-black/10 bg-white text-[#12261B] space-y-1 text-xs">
                    <p className="font-semibold">{pickLocalized(sec.content.q1, lang)}</p>
                    <p className="opacity-80">{pickLocalized(sec.content.a1, lang)}</p>
                  </div>
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
