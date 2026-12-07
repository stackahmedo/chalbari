import { ChangeEvent, useEffect, useState } from 'react';
import { Download, RotateCcw, Save, Upload } from 'lucide-react';
import { Lang, LocalizedText, RiceCategory, SiteCmsContent } from '../types';
import { CmsImagePicker } from './CmsImagePicker';

export type CmsSection = 'hero' | 'pages' | 'sourcing' | 'footer' | 'backup';

interface CmsControlPanelProps {
  lang: Lang;
  cms: SiteCmsContent;
  initialSection?: CmsSection;
  onSaveCms: (next: SiteCmsContent) => void;
  onResetCms: () => void;
}

const RICE_CATEGORIES: { value: RiceCategory; label: string }[] = [
  { value: 'miniket', label: 'Miniket' },
  { value: 'nazirshail', label: 'Nazirshail' },
  { value: 'basmati', label: 'Basmati' },
  { value: 'fiber', label: 'Brown / Fiber' },
  { value: 'black', label: 'Black Rice' },
  { value: 'aromatic', label: 'Aromatic' },
  { value: 'katari', label: 'Kataribhog' },
  { value: 'chinigura', label: 'Chinigura' },
  { value: 'specialty', label: 'Specialty' },
  { value: 'khud', label: 'Khud' },
];

function LocalizedInputs({
  label,
  value,
  multiline = false,
  onChange,
}: {
  label: string;
  value: LocalizedText;
  multiline?: boolean;
  onChange: (next: LocalizedText) => void;
}) {
  const inputClass =
    'w-full px-3 py-2 text-sm bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg text-[#12261B] focus:outline-none focus:border-[#257D4C]';

  return (
    <div className="space-y-1.5">
      <p className="text-xs font-medium text-[#4A6355]">{label}</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <span className="block text-[11px] text-[#4A6355] mb-1">English</span>
          {multiline ? (
            <textarea
              rows={2}
              value={value.en}
              onChange={(e) => onChange({ ...value, en: e.target.value })}
              className={inputClass}
            />
          ) : (
            <input
              type="text"
              value={value.en}
              onChange={(e) => onChange({ ...value, en: e.target.value })}
              className={inputClass}
            />
          )}
        </div>
        <div>
          <span className="block text-[11px] text-[#4A6355] mb-1">বাংলা</span>
          {multiline ? (
            <textarea
              rows={2}
              value={value.bn}
              onChange={(e) => onChange({ ...value, bn: e.target.value })}
              className={inputClass}
            />
          ) : (
            <input
              type="text"
              value={value.bn}
              onChange={(e) => onChange({ ...value, bn: e.target.value })}
              className={inputClass}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export function CmsControlPanel({
  lang,
  cms,
  initialSection = 'hero',
  onSaveCms,
  onResetCms,
}: CmsControlPanelProps) {
  const [draft, setDraft] = useState<SiteCmsContent>(cms);
  const [section, setSection] = useState<CmsSection>(initialSection);
  const [importError, setImportError] = useState<string | null>(null);

  useEffect(() => {
    setDraft(cms);
  }, [cms]);

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  const isDirty = JSON.stringify(draft) !== JSON.stringify(cms);

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chalbari-cms-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as SiteCmsContent;
        if (!parsed?.hero?.title || !parsed?.nav?.home || !parsed?.footer?.tagline) {
          setImportError(
            lang === 'en' ? 'Invalid CMS JSON structure.' : 'সঠিক সিএমএস JSON ফাইল নয়।'
          );
          return;
        }
        setDraft(parsed);
        onSaveCms(parsed);
      } catch {
        setImportError(
          lang === 'en' ? 'Could not parse JSON file.' : 'JSON ফাইল পড়া যায়নি।'
        );
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="bg-white rounded-xl border border-[#CCE5D4] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'hero', label: lang === 'en' ? 'Slogan & Hero' : 'স্লোগান ও হিরো' },
              { id: 'pages', label: lang === 'en' ? 'Nav Menu & Pages' : 'মেনু ও সব পেজ' },
              { id: 'sourcing', label: lang === 'en' ? 'Announcement & Sourcing' : 'ঘোষণা ও উৎস' },
              { id: 'footer', label: lang === 'en' ? 'Footer & Support' : 'ফুটার ও যোগাযোগ' },
              { id: 'backup', label: lang === 'en' ? 'Backup JSON' : 'ব্যাকআপ' },
            ] as { id: CmsSection; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                section === item.id
                  ? 'bg-[#E6F4EA] text-[#137333] border border-[#34A853]/40'
                  : 'text-[#4A6355] hover:bg-[#F3FAF5]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResetCms}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#CCE5D4] bg-[#F3FAF5] hover:bg-[#E6F4EA] text-xs font-medium text-[#4A6355] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{lang === 'en' ? 'Reset Defaults' : 'ডিফল্ট'}</span>
          </button>
          <button
            type="button"
            onClick={() => onSaveCms(draft)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white transition-colors cursor-pointer ${
              isDirty ? 'bg-[#137333] hover:bg-[#0D652D]' : 'bg-[#137333]/85 hover:bg-[#137333]'
            }`}
          >
            <Save className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {isDirty
                ? lang === 'en'
                  ? 'Publish Changes'
                  : 'পরিবর্তন প্রকাশ করুন'
                : lang === 'en'
                ? 'Published'
                : 'প্রকাশিত'}
            </span>
          </button>
        </div>
      </div>

      {/* SECTION: SLOGAN & HERO */}
      {section === 'hero' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-[#CCE5D4] p-6 space-y-5">
            <h2 className="text-base font-semibold text-[#12261B]">
              {lang === 'en' ? 'Brand, Slogan & Hero Banner' : 'ব্র্যান্ড, স্লোগান ও হিরো ব্যানার'}
            </h2>
            <LocalizedInputs
              label={lang === 'en' ? 'Store Brand Name' : 'স্টোরের নাম'}
              value={draft.brand}
              onChange={(brand) => setDraft({ ...draft, brand })}
            />
            <LocalizedInputs
              label={lang === 'en' ? 'Hero Slogan / Headline' : 'মূল স্লোগান / শিরোনাম'}
              value={draft.hero.title}
              onChange={(title) => setDraft({ ...draft, hero: { ...draft.hero, title } })}
            />
            <LocalizedInputs
              label={lang === 'en' ? 'Hero Subtitle' : 'উপ-শিরোনাম'}
              value={draft.hero.subtitle}
              multiline
              onChange={(subtitle) => setDraft({ ...draft, hero: { ...draft.hero, subtitle } })}
            />
            <LocalizedInputs
              label={lang === 'en' ? 'Top Origin Kicker' : 'শীর্ষ কিকার'}
              value={draft.hero.kicker}
              onChange={(kicker) => setDraft({ ...draft, hero: { ...draft.hero, kicker } })}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <LocalizedInputs
                label={lang === 'en' ? 'Primary CTA Button' : 'প্রাথমিক বাটন'}
                value={draft.hero.primaryCta}
                onChange={(primaryCta) =>
                  setDraft({ ...draft, hero: { ...draft.hero, primaryCta } })
                }
              />
              <LocalizedInputs
                label={lang === 'en' ? 'Secondary CTA Button' : 'দ্বিতীয় বাটন'}
                value={draft.hero.secondaryCta}
                onChange={(secondaryCta) =>
                  setDraft({ ...draft, hero: { ...draft.hero, secondaryCta } })
                }
              />
            </div>
            <CmsImagePicker
              lang={lang}
              label={lang === 'en' ? 'Hero Background Image' : 'হিরো ব্যাকগ্রাউন্ড ছবি'}
              value={draft.hero.image}
              onChange={(image) =>
                setDraft({ ...draft, hero: { ...draft.hero, image } })
              }
            />
          </div>

          <div className="bg-white rounded-xl border border-[#CCE5D4] p-6 space-y-5">
            <h2 className="text-base font-semibold text-[#12261B]">
              {lang === 'en' ? 'Featured Direct Mill Rates' : 'আজকের সরাসরি মিল দর কার্ড'}
            </h2>
            <LocalizedInputs
              label={lang === 'en' ? 'Panel Heading' : 'কার্ড শিরোনাম'}
              value={draft.hero.millRatesTitle}
              onChange={(millRatesTitle) =>
                setDraft({ ...draft, hero: { ...draft.hero, millRatesTitle } })
              }
            />
            <div className="space-y-3">
              {draft.hero.featuredPicks.map((pick, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 sm:grid-cols-4 gap-3 p-3.5 rounded-lg bg-[#F3FAF5] border border-[#CCE5D4]"
                >
                  <div>
                    <label className="block text-[11px] text-[#4A6355] mb-1">Category</label>
                    <select
                      value={pick.category}
                      onChange={(e) => {
                        const next = [...draft.hero.featuredPicks];
                        next[idx] = { ...pick, category: e.target.value as RiceCategory };
                        setDraft({ ...draft, hero: { ...draft.hero, featuredPicks: next } });
                      }}
                      className="w-full px-2.5 py-2 text-xs bg-white border border-[#CCE5D4] rounded-md"
                    >
                      {RICE_CATEGORIES.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#4A6355] mb-1">Name (EN)</label>
                    <input
                      type="text"
                      value={pick.name.en}
                      onChange={(e) => {
                        const next = [...draft.hero.featuredPicks];
                        next[idx] = { ...pick, name: { ...pick.name, en: e.target.value } };
                        setDraft({ ...draft, hero: { ...draft.hero, featuredPicks: next } });
                      }}
                      className="w-full px-2.5 py-2 text-xs bg-white border border-[#CCE5D4] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#4A6355] mb-1">Name (বাংলা)</label>
                    <input
                      type="text"
                      value={pick.name.bn}
                      onChange={(e) => {
                        const next = [...draft.hero.featuredPicks];
                        next[idx] = { ...pick, name: { ...pick.name, bn: e.target.value } };
                        setDraft({ ...draft, hero: { ...draft.hero, featuredPicks: next } });
                      }}
                      className="w-full px-2.5 py-2 text-xs bg-white border border-[#CCE5D4] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#4A6355] mb-1">25kg Sack (৳)</label>
                    <input
                      type="number"
                      min={100}
                      value={pick.sackPriceBdt}
                      onChange={(e) => {
                        const next = [...draft.hero.featuredPicks];
                        next[idx] = {
                          ...pick,
                          sackPriceBdt: Math.max(100, Number(e.target.value) || 100),
                        };
                        setDraft({ ...draft, hero: { ...draft.hero, featuredPicks: next } });
                      }}
                      className="w-full px-2.5 py-2 text-xs tabular-nums bg-white border border-[#CCE5D4] rounded-md"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#CCE5D4] p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#12261B]">
              {lang === 'en' ? 'Trust & Delivery Strip (4 Boxes)' : 'নিশ্চয়তা ও ডেলিভারি স্ট্রিপ (৪ বক্স)'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {draft.hero.trustStrip.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-lg bg-[#F3FAF5] border border-[#CCE5D4] space-y-3"
                >
                  <p className="text-xs font-semibold text-[#137333]">Box {idx + 1}</p>
                  <LocalizedInputs
                    label="Title"
                    value={item.label}
                    onChange={(label) => {
                      const next = [...draft.hero.trustStrip];
                      next[idx] = { ...item, label };
                      setDraft({ ...draft, hero: { ...draft.hero, trustStrip: next } });
                    }}
                  />
                  <LocalizedInputs
                    label="Detail"
                    value={item.detail}
                    onChange={(detail) => {
                      const next = [...draft.hero.trustStrip];
                      next[idx] = { ...item, detail };
                      setDraft({ ...draft, hero: { ...draft.hero, trustStrip: next } });
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION: NAV MENU & EVERY PAGE */}
      {section === 'pages' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-[#CCE5D4] p-6 space-y-5">
            <h2 className="text-base font-semibold text-[#12261B]">
              {lang === 'en' ? 'Navigation Menu Labels' : 'নেভিগেশন মেনু লেবেল'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <LocalizedInputs
                label="Home Link"
                value={draft.nav.home}
                onChange={(home) => setDraft({ ...draft, nav: { ...draft.nav, home } })}
              />
              <LocalizedInputs
                label="All Products Link"
                value={draft.nav.allProducts}
                onChange={(allProducts) =>
                  setDraft({ ...draft, nav: { ...draft.nav, allProducts } })
                }
              />
              <LocalizedInputs
                label="Wholesale Link"
                value={draft.nav.wholesale}
                onChange={(wholesale) => setDraft({ ...draft, nav: { ...draft.nav, wholesale } })}
              />
              <LocalizedInputs
                label="How to Order Link"
                value={draft.nav.howToOrder}
                onChange={(howToOrder) =>
                  setDraft({ ...draft, nav: { ...draft.nav, howToOrder } })
                }
              />
              <LocalizedInputs
                label="Contact Link"
                value={draft.nav.contact}
                onChange={(contact) => setDraft({ ...draft, nav: { ...draft.nav, contact } })}
              />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#CCE5D4] p-6 space-y-5">
            <h2 className="text-base font-semibold text-[#12261B]">
              {lang === 'en' ? 'All Products / Catalog Header' : 'সকল পণ্য / ক্যাটালগ হেডার'}
            </h2>
            <LocalizedInputs
              label="Catalog Heading"
              value={draft.catalog.heading}
              onChange={(heading) => setDraft({ ...draft, catalog: { ...draft.catalog, heading } })}
            />
            <LocalizedInputs
              label="Subline (Direct from mill · COD)"
              value={draft.catalog.subline}
              onChange={(subline) => setDraft({ ...draft, catalog: { ...draft.catalog, subline } })}
            />
            <LocalizedInputs
              label="Search Input Placeholder"
              value={draft.catalog.searchPlaceholder}
              onChange={(searchPlaceholder) =>
                setDraft({ ...draft, catalog: { ...draft.catalog, searchPlaceholder } })
              }
            />
          </div>

          <div className="bg-white rounded-xl border border-[#CCE5D4] p-6 space-y-5">
            <h2 className="text-base font-semibold text-[#12261B]">
              {lang === 'en' ? 'Wholesale Page' : 'পাইকারি পেজ'}
            </h2>
            <LocalizedInputs
              label="Eyebrow"
              value={draft.wholesale.eyebrow}
              onChange={(eyebrow) =>
                setDraft({ ...draft, wholesale: { ...draft.wholesale, eyebrow } })
              }
            />
            <LocalizedInputs
              label="Heading"
              value={draft.wholesale.heading}
              onChange={(heading) =>
                setDraft({ ...draft, wholesale: { ...draft.wholesale, heading } })
              }
            />
            <LocalizedInputs
              label="Subtitle"
              value={draft.wholesale.subtitle}
              multiline
              onChange={(subtitle) =>
                setDraft({ ...draft, wholesale: { ...draft.wholesale, subtitle } })
              }
            />
          </div>

          <div className="bg-white rounded-xl border border-[#CCE5D4] p-6 space-y-5">
            <h2 className="text-base font-semibold text-[#12261B]">
              {lang === 'en' ? 'How to Order Page' : 'অর্ডার করার নিয়ম পেজ'}
            </h2>
            <LocalizedInputs
              label="Eyebrow"
              value={draft.howToOrder.eyebrow}
              onChange={(eyebrow) =>
                setDraft({ ...draft, howToOrder: { ...draft.howToOrder, eyebrow } })
              }
            />
            <LocalizedInputs
              label="Heading"
              value={draft.howToOrder.heading}
              onChange={(heading) =>
                setDraft({ ...draft, howToOrder: { ...draft.howToOrder, heading } })
              }
            />
            <LocalizedInputs
              label="Subtitle"
              value={draft.howToOrder.subtitle}
              multiline
              onChange={(subtitle) =>
                setDraft({ ...draft, howToOrder: { ...draft.howToOrder, subtitle } })
              }
            />
            <div className="space-y-3 pt-2">
              {draft.howToOrder.steps.map((step, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-lg bg-[#F3FAF5] border border-[#CCE5D4] space-y-3"
                >
                  <p className="text-xs font-semibold text-[#137333]">Step {idx + 1}</p>
                  <LocalizedInputs
                    label="Title"
                    value={step.title}
                    onChange={(title) => {
                      const next = [...draft.howToOrder.steps];
                      next[idx] = { ...step, title };
                      setDraft({ ...draft, howToOrder: { ...draft.howToOrder, steps: next } });
                    }}
                  />
                  <LocalizedInputs
                    label="Description"
                    value={step.desc}
                    multiline
                    onChange={(desc) => {
                      const next = [...draft.howToOrder.steps];
                      next[idx] = { ...step, desc };
                      setDraft({ ...draft, howToOrder: { ...draft.howToOrder, steps: next } });
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#CCE5D4] p-6 space-y-5">
            <h2 className="text-base font-semibold text-[#12261B]">
              {lang === 'en' ? 'Contact Page' : 'যোগাযোগ পেজ'}
            </h2>
            <LocalizedInputs
              label="Eyebrow"
              value={draft.contact.eyebrow}
              onChange={(eyebrow) => setDraft({ ...draft, contact: { ...draft.contact, eyebrow } })}
            />
            <LocalizedInputs
              label="Heading"
              value={draft.contact.heading}
              onChange={(heading) => setDraft({ ...draft, contact: { ...draft.contact, heading } })}
            />
            <LocalizedInputs
              label="Hotline & WhatsApp"
              value={draft.contact.phone}
              onChange={(phone) => setDraft({ ...draft, contact: { ...draft.contact, phone } })}
            />
            <LocalizedInputs
              label="Dispatch Hours"
              value={draft.contact.hours}
              onChange={(hours) => setDraft({ ...draft, contact: { ...draft.contact, hours } })}
            />
            <LocalizedInputs
              label="Delivery Coverage"
              value={draft.contact.coverage}
              onChange={(coverage) =>
                setDraft({ ...draft, contact: { ...draft.contact, coverage } })
              }
            />
            <div>
              <label className="block text-xs font-medium text-[#4A6355] mb-1">Support Email</label>
              <input
                type="email"
                value={draft.contact.email}
                onChange={(e) =>
                  setDraft({ ...draft, contact: { ...draft.contact, email: e.target.value } })
                }
                className="w-full px-3 py-2 text-sm bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg text-[#12261B]"
              />
            </div>
          </div>
        </div>
      )}

      {/* SECTION: ANNOUNCEMENT & SOURCING */}
      {section === 'sourcing' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-[#CCE5D4] p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-[#12261B]">
                  {lang === 'en' ? 'Top Announcement Banner' : 'শীর্ষ ঘোষণা ব্যানার'}
                </h2>
                <p className="text-xs text-[#4A6355]">
                  {lang === 'en'
                    ? 'Show a slim promo or harvest notice above the header.'
                    : 'হেডারের উপরে প্রোমো বা নতুন ফসলের ঘোষণা দেখান।'}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    announcement: {
                      ...draft.announcement,
                      enabled: !draft.announcement.enabled,
                    },
                  })
                }
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                  draft.announcement.enabled
                    ? 'bg-[#E6F4EA] text-[#137333] border-[#34A853]/40'
                    : 'bg-[#F3FAF5] text-[#4A6355] border-[#CCE5D4]'
                }`}
              >
                {draft.announcement.enabled
                  ? lang === 'en'
                    ? 'Enabled'
                    : 'সক্রিয়'
                  : lang === 'en'
                  ? 'Disabled'
                  : 'নিষ্ক্রিয়'}
              </button>
            </div>
            <LocalizedInputs
              label={lang === 'en' ? 'Announcement Text' : 'ঘোষণার লেখা'}
              value={draft.announcement.text}
              onChange={(text) =>
                setDraft({ ...draft, announcement: { ...draft.announcement, text } })
              }
            />
          </div>

          <div className="bg-white rounded-xl border border-[#CCE5D4] p-6 space-y-5">
            <h2 className="text-base font-semibold text-[#12261B]">
              {lang === 'en' ? 'Sourcing Section & Testimonials' : 'উৎস পরিচিতি ও মতামত'}
            </h2>
            <LocalizedInputs
              label="Eyebrow"
              value={draft.sourcing.eyebrow}
              onChange={(eyebrow) =>
                setDraft({ ...draft, sourcing: { ...draft.sourcing, eyebrow } })
              }
            />
            <LocalizedInputs
              label="Heading"
              value={draft.sourcing.heading}
              onChange={(heading) =>
                setDraft({ ...draft, sourcing: { ...draft.sourcing, heading } })
              }
            />
            {draft.sourcing.steps.map((step, idx) => (
              <div
                key={idx}
                className="p-4 rounded-lg bg-[#F3FAF5] border border-[#CCE5D4] space-y-3"
              >
                <p className="text-xs font-semibold text-[#137333]">Step {step.index}</p>
                <LocalizedInputs
                  label="Title"
                  value={step.title}
                  onChange={(title) => {
                    const next = [...draft.sourcing.steps];
                    next[idx] = { ...step, title };
                    setDraft({ ...draft, sourcing: { ...draft.sourcing, steps: next } });
                  }}
                />
                <LocalizedInputs
                  label="Description"
                  value={step.desc}
                  multiline
                  onChange={(desc) => {
                    const next = [...draft.sourcing.steps];
                    next[idx] = { ...step, desc };
                    setDraft({ ...draft, sourcing: { ...draft.sourcing, steps: next } });
                  }}
                />
              </div>
            ))}
            {draft.sourcing.testimonials.map((t, idx) => (
              <div
                key={idx}
                className="p-4 rounded-lg bg-[#F3FAF5] border border-[#CCE5D4] space-y-3"
              >
                <p className="text-xs font-semibold text-[#137333]">Testimonial {idx + 1}</p>
                <LocalizedInputs
                  label="Quote"
                  value={t.quote}
                  multiline
                  onChange={(quote) => {
                    const next = [...draft.sourcing.testimonials];
                    next[idx] = { ...t, quote };
                    setDraft({ ...draft, sourcing: { ...draft.sourcing, testimonials: next } });
                  }}
                />
                <LocalizedInputs
                  label="Author"
                  value={t.author}
                  onChange={(author) => {
                    const next = [...draft.sourcing.testimonials];
                    next[idx] = { ...t, author };
                    setDraft({ ...draft, sourcing: { ...draft.sourcing, testimonials: next } });
                  }}
                />
                <LocalizedInputs
                  label="Meta"
                  value={t.meta}
                  onChange={(meta) => {
                    const next = [...draft.sourcing.testimonials];
                    next[idx] = { ...t, meta };
                    setDraft({ ...draft, sourcing: { ...draft.sourcing, testimonials: next } });
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION: FOOTER */}
      {section === 'footer' && (
        <div className="bg-white rounded-xl border border-[#CCE5D4] p-6 space-y-5">
          <h2 className="text-base font-semibold text-[#12261B]">
            {lang === 'en' ? 'Footer Copy & Support Info' : 'ফুটার ও যোগাযোগ তথ্য'}
          </h2>
          <LocalizedInputs
            label="Footer Tagline"
            value={draft.footer.tagline}
            multiline
            onChange={(tagline) => setDraft({ ...draft, footer: { ...draft.footer, tagline } })}
          />
          <LocalizedInputs
            label="Dispatch Hours"
            value={draft.footer.hours}
            onChange={(hours) => setDraft({ ...draft, footer: { ...draft.footer, hours } })}
          />
          <LocalizedInputs
            label="Hotline / WhatsApp"
            value={draft.footer.support}
            onChange={(support) => setDraft({ ...draft, footer: { ...draft.footer, support } })}
          />
          <LocalizedInputs
            label="Copyright Notice"
            value={draft.footer.copyright}
            onChange={(copyright) =>
              setDraft({ ...draft, footer: { ...draft.footer, copyright } })
            }
          />
          <LocalizedInputs
            label="Bottom Promo Hint"
            value={draft.footer.promoHint}
            onChange={(promoHint) =>
              setDraft({ ...draft, footer: { ...draft.footer, promoHint } })
            }
          />
        </div>
      )}

      {/* SECTION: BACKUP */}
      {section === 'backup' && (
        <div className="bg-white rounded-xl border border-[#CCE5D4] p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#12261B]">
            {lang === 'en' ? 'CMS Content Backup & Restore' : 'সিএমএস ব্যাকআপ ও রিস্টোর'}
          </h2>
          <p className="text-sm text-[#4A6355]">
            {lang === 'en'
              ? 'Export your storefront content configuration as JSON, or import a saved JSON file.'
              : 'আপনার স্টোরের কনটেন্ট JSON হিসেবে ডাউনলোড করুন অথবা সংরক্ষিত JSON ফাইল আপলোড করুন।'}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#137333] hover:bg-[#0D652D] text-white text-xs font-semibold cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{lang === 'en' ? 'Export CMS JSON' : 'JSON ডাউনলোড'}</span>
            </button>
            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#CCE5D4] bg-[#F3FAF5] hover:bg-[#E6F4EA] text-[#12261B] text-xs font-semibold cursor-pointer">
              <Upload className="w-4 h-4" aria-hidden="true" />
              <span>{lang === 'en' ? 'Import CMS JSON' : 'JSON আপলোড'}</span>
              <input
                type="file"
                accept="application/json,.json"
                onChange={handleImportJson}
                className="sr-only"
              />
            </label>
          </div>
          {importError && <p className="text-xs text-red-600">{importError}</p>}
        </div>
      )}
    </div>
  );
}
