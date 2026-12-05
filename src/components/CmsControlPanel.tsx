import { ChangeEvent, useEffect, useState } from 'react';
import { Download, RotateCcw, Save, Upload } from 'lucide-react';
import { Lang, LocalizedText, RiceCategory, SiteCmsContent } from '../types';

interface CmsControlPanelProps {
  lang: Lang;
  cms: SiteCmsContent;
  onSaveCms: (next: SiteCmsContent) => void;
  onResetCms: () => void;
}

type CmsSection = 'hero' | 'banner' | 'sourcing' | 'footer' | 'backup';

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
    'w-full px-3 py-2 text-sm bg-[#F8F9FA] border border-[#DADCE0] rounded-lg text-[#202124] focus:outline-none focus:border-[#137333]';

  return (
    <div className="space-y-1.5">
      <p className="text-xs font-medium text-[#5F6368]">{label}</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <span className="block text-[11px] text-[#5F6368] mb-1">English</span>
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
          <span className="block text-[11px] text-[#5F6368] mb-1">বাংলা</span>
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

export function CmsControlPanel({ lang, cms, onSaveCms, onResetCms }: CmsControlPanelProps) {
  const [draft, setDraft] = useState<SiteCmsContent>(cms);
  const [section, setSection] = useState<CmsSection>('hero');
  const [importError, setImportError] = useState<string | null>(null);

  useEffect(() => {
    setDraft(cms);
  }, [cms]);

  const isDirty = JSON.stringify(draft) !== JSON.stringify(cms);

  const handleSave = () => {
    onSaveCms(draft);
  };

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
        if (!parsed?.hero?.title || !parsed?.sourcing?.steps || !parsed?.footer?.tagline) {
          setImportError(
            lang === 'en'
              ? 'Invalid CMS JSON structure.'
              : 'সঠিক সিএমএস JSON ফাইল নয়।'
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
      <div className="bg-white rounded-xl border border-[#DADCE0] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'hero', label: lang === 'en' ? 'Hero & Mill Rates' : 'হিরো ও মিল দর' },
              { id: 'banner', label: lang === 'en' ? 'Brand & Announcement' : 'ব্র্যান্ড ও ঘোষণা' },
              { id: 'sourcing', label: lang === 'en' ? 'Sourcing & Reviews' : 'উৎস ও মতামত' },
              { id: 'footer', label: lang === 'en' ? 'Footer & Support' : 'ফুটার ও সহায়তা' },
              { id: 'backup', label: lang === 'en' ? 'Import / Export' : 'ব্যাকআপ' },
            ] as { id: CmsSection; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                section === item.id
                  ? 'bg-[#E6F4EA] text-[#137333] border border-[#137333]/30'
                  : 'text-[#5F6368] hover:bg-[#F8F9FA]'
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
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] hover:bg-[#F8F9FA] text-xs font-medium text-[#5F6368] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{lang === 'en' ? 'Reset Defaults' : 'ডিফল্ট'}</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white transition-colors cursor-pointer ${
              isDirty ? 'bg-[#137333] hover:bg-[#0D652D]' : 'bg-[#137333]/80 hover:bg-[#137333]'
            }`}
          >
            <Save className="w-3.5 h-3.5" />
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

      {/* SECTION: HERO & MILL RATES */}
      {section === 'hero' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-[#DADCE0] p-6 space-y-5">
            <h2 className="text-base font-semibold text-[#202124]">
              {lang === 'en' ? 'Hero Banner Copy & Media' : 'হিরো ব্যানার ও ছবি'}
            </h2>
            <LocalizedInputs
              label={lang === 'en' ? 'Top Kicker Strip' : 'শীর্ষ কিকার'}
              value={draft.hero.kicker}
              onChange={(kicker) => setDraft({ ...draft, hero: { ...draft.hero, kicker } })}
            />
            <LocalizedInputs
              label={lang === 'en' ? 'Main Headline' : 'মূল শিরোনাম'}
              value={draft.hero.title}
              onChange={(title) => setDraft({ ...draft, hero: { ...draft.hero, title } })}
            />
            <LocalizedInputs
              label={lang === 'en' ? 'Subtitle' : 'উপ-শিরোনাম'}
              value={draft.hero.subtitle}
              multiline
              onChange={(subtitle) => setDraft({ ...draft, hero: { ...draft.hero, subtitle } })}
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
            <div>
              <label className="block text-xs font-medium text-[#5F6368] mb-1">
                {lang === 'en' ? 'Hero Background Image URL' : 'হিরো ব্যাকগ্রাউন্ড ছবির লিংক'}
              </label>
              <input
                type="text"
                value={draft.hero.image}
                onChange={(e) =>
                  setDraft({ ...draft, hero: { ...draft.hero, image: e.target.value } })
                }
                className="w-full px-3 py-2 text-sm bg-[#F8F9FA] border border-[#DADCE0] rounded-lg text-[#202124]"
              />
            </div>
          </div>

          {/* Direct Mill Rates Panel */}
          <div className="bg-white rounded-xl border border-[#DADCE0] p-6 space-y-5">
            <h2 className="text-base font-semibold text-[#202124]">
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
                  className="grid grid-cols-1 sm:grid-cols-4 gap-3 p-3.5 rounded-lg bg-[#F8F9FA] border border-[#DADCE0]"
                >
                  <div>
                    <label className="block text-[11px] text-[#5F6368] mb-1">Category</label>
                    <select
                      value={pick.category}
                      onChange={(e) => {
                        const next = [...draft.hero.featuredPicks];
                        next[idx] = { ...pick, category: e.target.value as RiceCategory };
                        setDraft({ ...draft, hero: { ...draft.hero, featuredPicks: next } });
                      }}
                      className="w-full px-2.5 py-2 text-xs bg-white border border-[#DADCE0] rounded-md"
                    >
                      {RICE_CATEGORIES.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#5F6368] mb-1">Name (EN)</label>
                    <input
                      type="text"
                      value={pick.name.en}
                      onChange={(e) => {
                        const next = [...draft.hero.featuredPicks];
                        next[idx] = { ...pick, name: { ...pick.name, en: e.target.value } };
                        setDraft({ ...draft, hero: { ...draft.hero, featuredPicks: next } });
                      }}
                      className="w-full px-2.5 py-2 text-xs bg-white border border-[#DADCE0] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#5F6368] mb-1">Name (বাংলা)</label>
                    <input
                      type="text"
                      value={pick.name.bn}
                      onChange={(e) => {
                        const next = [...draft.hero.featuredPicks];
                        next[idx] = { ...pick, name: { ...pick.name, bn: e.target.value } };
                        setDraft({ ...draft, hero: { ...draft.hero, featuredPicks: next } });
                      }}
                      className="w-full px-2.5 py-2 text-xs bg-white border border-[#DADCE0] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#5F6368] mb-1">Rate (৳/kg)</label>
                    <input
                      type="number"
                      min={1}
                      value={pick.rateBdt}
                      onChange={(e) => {
                        const next = [...draft.hero.featuredPicks];
                        next[idx] = { ...pick, rateBdt: Math.max(1, Number(e.target.value) || 1) };
                        setDraft({ ...draft, hero: { ...draft.hero, featuredPicks: next } });
                      }}
                      className="w-full px-2.5 py-2 text-xs tabular-nums bg-white border border-[#DADCE0] rounded-md"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 4-Column Trust Strip */}
          <div className="bg-white rounded-xl border border-[#DADCE0] p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#202124]">
              {lang === 'en' ? 'Trust & Value Strip (4 Columns)' : 'ভ্যালু স্ট্রিপ (৪ কলাম)'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {draft.hero.trustStrip.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-lg bg-[#F8F9FA] border border-[#DADCE0] space-y-3"
                >
                  <p className="text-xs font-semibold text-[#137333]">Column {idx + 1}</p>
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

      {/* SECTION: BRAND & ANNOUNCEMENT */}
      {section === 'banner' && (
        <div className="bg-white rounded-xl border border-[#DADCE0] p-6 space-y-6">
          <h2 className="text-base font-semibold text-[#202124]">
            {lang === 'en' ? 'Brand Wordmark & Announcement Bar' : 'ব্র্যান্ড ও ঘোষণা বার'}
          </h2>

          <LocalizedInputs
            label={lang === 'en' ? 'Store Brand Name' : 'স্টোরের নাম'}
            value={draft.brand}
            onChange={(brand) => setDraft({ ...draft, brand })}
          />

          <div className="pt-4 border-t border-[#DADCE0] space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#202124]">
                  {lang === 'en' ? 'Top Announcement Bar' : 'শীর্ষ ঘোষণা বার'}
                </p>
                <p className="text-xs text-[#5F6368]">
                  {lang === 'en'
                    ? 'Show a slim dark-green promo or harvest notice above the header.'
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
                    ? 'bg-[#E6F4EA] text-[#137333] border-[#137333]/30'
                    : 'bg-[#F8F9FA] text-[#5F6368] border-[#DADCE0]'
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

          <div className="pt-4 border-t border-[#DADCE0]">
            <LocalizedInputs
              label={lang === 'en' ? 'Sub-Page Utility Bar Text' : 'অন্যান্য পেজের সাব-বার লেখা'}
              value={draft.subBarText}
              onChange={(subBarText) => setDraft({ ...draft, subBarText })}
            />
          </div>
        </div>
      )}

      {/* SECTION: SOURCING & TESTIMONIALS */}
      {section === 'sourcing' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-[#DADCE0] p-6 space-y-5">
            <h2 className="text-base font-semibold text-[#202124]">
              {lang === 'en' ? 'Sourcing Section Header & Steps' : 'উৎস পরিচিতি ও ধাপসমূহ'}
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
            <div className="space-y-4 pt-2">
              {draft.sourcing.steps.map((step, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-lg bg-[#F8F9FA] border border-[#DADCE0] space-y-3"
                >
                  <p className="text-xs font-semibold text-[#137333]">Step {step.index}</p>
                  <LocalizedInputs
                    label="Step Title"
                    value={step.title}
                    onChange={(title) => {
                      const next = [...draft.sourcing.steps];
                      next[idx] = { ...step, title };
                      setDraft({ ...draft, sourcing: { ...draft.sourcing, steps: next } });
                    }}
                  />
                  <LocalizedInputs
                    label="Step Description"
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
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#DADCE0] p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#202124]">
              {lang === 'en' ? 'Customer Testimonials' : 'ক্রেতাদের মতামত'}
            </h2>
            <div className="space-y-4">
              {draft.sourcing.testimonials.map((t, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-lg bg-[#F8F9FA] border border-[#DADCE0] space-y-3"
                >
                  <p className="text-xs font-semibold text-[#137333]">Testimonial {idx + 1}</p>
                  <LocalizedInputs
                    label="Quote"
                    value={t.quote}
                    multiline
                    onChange={(quote) => {
                      const next = [...draft.sourcing.testimonials];
                      next[idx] = { ...t, quote };
                      setDraft({
                        ...draft,
                        sourcing: { ...draft.sourcing, testimonials: next },
                      });
                    }}
                  />
                  <LocalizedInputs
                    label="Author Name"
                    value={t.author}
                    onChange={(author) => {
                      const next = [...draft.sourcing.testimonials];
                      next[idx] = { ...t, author };
                      setDraft({
                        ...draft,
                        sourcing: { ...draft.sourcing, testimonials: next },
                      });
                    }}
                  />
                  <LocalizedInputs
                    label="Location & Buyer Meta"
                    value={t.meta}
                    onChange={(meta) => {
                      const next = [...draft.sourcing.testimonials];
                      next[idx] = { ...t, meta };
                      setDraft({
                        ...draft,
                        sourcing: { ...draft.sourcing, testimonials: next },
                      });
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION: FOOTER & SUPPORT */}
      {section === 'footer' && (
        <div className="bg-white rounded-xl border border-[#DADCE0] p-6 space-y-5">
          <h2 className="text-base font-semibold text-[#202124]">
            {lang === 'en' ? 'Footer Copy & Support Info' : 'ফুটার ও যোগাযোগ তথ্য'}
          </h2>
          <LocalizedInputs
            label={lang === 'en' ? 'Footer Brand Tagline' : 'ফুটার ট্যাগলাইন'}
            value={draft.footer.tagline}
            multiline
            onChange={(tagline) => setDraft({ ...draft, footer: { ...draft.footer, tagline } })}
          />
          <LocalizedInputs
            label={lang === 'en' ? 'Dispatch Hours' : 'ডেলিভারি সময়সূচী'}
            value={draft.footer.hours}
            onChange={(hours) => setDraft({ ...draft, footer: { ...draft.footer, hours } })}
          />
          <LocalizedInputs
            label={lang === 'en' ? 'Hotline / WhatsApp' : 'হটলাইন / হোয়াটসঅ্যাপ'}
            value={draft.footer.support}
            onChange={(support) => setDraft({ ...draft, footer: { ...draft.footer, support } })}
          />
          <LocalizedInputs
            label={lang === 'en' ? 'Copyright Notice' : 'কপিরাইট'}
            value={draft.footer.copyright}
            onChange={(copyright) =>
              setDraft({ ...draft, footer: { ...draft.footer, copyright } })
            }
          />
          <LocalizedInputs
            label={lang === 'en' ? 'Bottom Promo Hint' : 'প্রোমো কোড তথ্য'}
            value={draft.footer.promoHint}
            onChange={(promoHint) =>
              setDraft({ ...draft, footer: { ...draft.footer, promoHint } })
            }
          />
        </div>
      )}

      {/* SECTION: IMPORT / EXPORT */}
      {section === 'backup' && (
        <div className="bg-white rounded-xl border border-[#DADCE0] p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#202124]">
            {lang === 'en' ? 'CMS Content Backup & Restore' : 'সিএমএস ব্যাকআপ ও রিস্টোর'}
          </h2>
          <p className="text-sm text-[#5F6368]">
            {lang === 'en'
              ? 'Export your storefront content configuration as JSON, or import a previously saved JSON file.'
              : 'আপনার স্টোরের কনটেন্ট JSON হিসেবে ডাউনলোড করুন অথবা সংরক্ষিত JSON ফাইল আপলোড করুন।'}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#137333] hover:bg-[#0D652D] text-white text-xs font-semibold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{lang === 'en' ? 'Export CMS JSON' : 'JSON ডাউনলোড'}</span>
            </button>
            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] hover:bg-[#F8F9FA] text-[#202124] text-xs font-semibold cursor-pointer">
              <Upload className="w-4 h-4" />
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
