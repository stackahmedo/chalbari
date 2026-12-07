import { useEffect, useState } from 'react';
import { Plus, Save, Search, Trash2 } from 'lucide-react';
import { Lang, LocalizedText, RiceCategory, RiceProduct } from '../types';
import { CmsImagePicker } from './CmsImagePicker';
import { formatBDT } from '../data/translations';

interface ProductCmsEditorProps {
  lang: Lang;
  products: RiceProduct[];
  onSaveProduct: (updated: RiceProduct) => void;
  onAddProduct: (created: RiceProduct) => void;
  onDeleteProduct: (productId: string) => void;
}

const CATEGORIES: { value: Exclude<RiceCategory, 'all'>; label: string }[] = [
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

function BilingualRow({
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
    <div className="space-y-1">
      <p className="text-xs font-medium text-[#4A6355]">{label}</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {multiline ? (
          <>
            <textarea
              rows={2}
              placeholder="English"
              value={value.en}
              onChange={(e) => onChange({ ...value, en: e.target.value })}
              className={inputClass}
            />
            <textarea
              rows={2}
              placeholder="বাংলা"
              value={value.bn}
              onChange={(e) => onChange({ ...value, bn: e.target.value })}
              className={inputClass}
            />
          </>
        ) : (
          <>
            <input
              type="text"
              placeholder="English"
              value={value.en}
              onChange={(e) => onChange({ ...value, en: e.target.value })}
              className={inputClass}
            />
            <input
              type="text"
              placeholder="বাংলা"
              value={value.bn}
              onChange={(e) => onChange({ ...value, bn: e.target.value })}
              className={inputClass}
            />
          </>
        )}
      </div>
    </div>
  );
}

export function ProductCmsEditor({
  lang,
  products,
  onSaveProduct,
  onAddProduct,
  onDeleteProduct,
}: ProductCmsEditorProps) {
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(products[0]?.id ?? '');
  const selectedProduct = products.find((p) => p.id === selectedId) ?? products[0];
  const [draft, setDraft] = useState<RiceProduct | undefined>(selectedProduct);

  useEffect(() => {
    if (selectedProduct) {
      setDraft(selectedProduct);
    }
  }, [selectedId, selectedProduct]);

  const filteredList = products.filter((p) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.en.toLowerCase().includes(q) ||
      p.name.bn.toLowerCase().includes(q) ||
      p.origin.en.toLowerCase().includes(q)
    );
  });

  const handleCreateBlank = () => {
    const id = `rice-${Date.now().toString().slice(-5)}`;
    const created: RiceProduct = {
      id,
      slug: id,
      category: 'miniket',
      featuredRank: products.length + 1,
      fiberScore: 30,
      name: { en: 'New Rice Variety', bn: 'নতুন চালের জাত' },
      tagline: { en: 'Fresh mill harvest', bn: 'সরাসরি মিলের তাজা চাল' },
      origin: { en: 'Dinajpur', bn: 'দিনাজপুর' },
      harvestSeason: { en: 'Current Harvest', bn: 'নতুন ফসল' },
      dietNote: { en: 'Clean Milled Grain', bn: 'বাছাইকৃত দানা' },
      description: {
        en: 'Sourced directly from partner mills.',
        bn: 'সরাসরি পার্টনার মিল থেকে সংগৃহীত।',
      },
      grainType: { en: 'Selected Parboiled', bn: 'বাছাইকৃত সিদ্ধ চাল' },
      fiberLevel: { en: 'Everyday Milled', bn: 'প্রতিদিনের ছাঁটা চাল' },
      waterRatio: { en: '1 : 2.1', bn: '১ : ২.১' },
      soakTime: { en: '15 mins', bn: '১৫ মিনিট' },
      cookTime: { en: '20–24 mins', bn: '২০–২৪ মিনিট' },
      bestFor: { en: 'Daily family meals', bn: 'প্রতিদিনের পারিবারিক খাবার' },
      cookingTip: {
        en: 'Rinse twice and rest 5 mins after cooking.',
        bn: 'দুবার ধুয়ে রান্নার পর ৫ মিনিট ঢেকে রাখুন।',
      },
      image: '/src/assets/images/rice_miniket_daily_1795860160303.jpg',
      defaultWeight: 25,
      packs: [
        { weightKg: 5, priceBdt: 450 },
        { weightKg: 10, priceBdt: 880 },
        { weightKg: 25, priceBdt: 2100 },
      ],
      inStock: true,
      stockSacks: 25,
    };
    onAddProduct(created);
    setSelectedId(created.id);
    setDraft(created);
  };

  if (!draft) {
    return (
      <div className="bg-white rounded-xl border border-[#CCE5D4] p-8 text-center space-y-3">
        <p className="text-sm text-[#4A6355]">
          {lang === 'en' ? 'No products available.' : 'কোনো পণ্য নেই।'}
        </p>
        <button
          type="button"
          onClick={handleCreateBlank}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#137333] text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'en' ? 'Add New Product' : 'নতুন পণ্য যোগ করুন'}</span>
        </button>
      </div>
    );
  }

  const inputClass =
    'w-full px-3 py-2 text-sm bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg text-[#12261B] focus:outline-none focus:border-[#257D4C]';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Searchable Product Selector */}
      <div className="lg:col-span-4 bg-white rounded-xl border border-[#CCE5D4] p-3 space-y-2.5 h-fit">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-[#4A6355] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={lang === 'en' ? 'Search product...' : 'পণ্য খুঁজুন...'}
              className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg"
            />
          </div>
          <button
            type="button"
            onClick={handleCreateBlank}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#137333] hover:bg-[#0D652D] text-white text-xs font-semibold cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{lang === 'en' ? 'New' : 'নতুন'}</span>
          </button>
        </div>

        <div className="max-h-[600px] overflow-y-auto divide-y divide-[#E6F4EA]">
          {filteredList.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedId(p.id)}
              className={`w-full text-left p-2.5 rounded-lg transition-colors flex items-center gap-3 cursor-pointer ${
                draft.id === p.id ? 'bg-[#E6F4EA] text-[#12261B]' : 'hover:bg-[#F3FAF5]'
              }`}
            >
              <img
                src={p.image || '/src/assets/images/rice_miniket_daily_1795860160303.jpg'}
                alt={p.name[lang]}
                className="w-10 h-10 rounded-md object-cover border border-[#CCE5D4] shrink-0 bg-[#E6F4EA]"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#12261B] truncate">{p.name[lang]}</p>
                <p className="text-[11px] text-[#4A6355] truncate tabular-nums">
                  {p.origin[lang]} · {formatBDT(p.packs[0]?.priceBdt ?? 0, lang)}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right: A-to-Z Product Details Editor */}
      <div className="lg:col-span-8 bg-white rounded-xl border border-[#CCE5D4] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#CCE5D4]">
          <div>
            <p className="text-xs font-medium text-[#137333]">
              {lang === 'en' ? 'A–Z Product Details CMS' : 'সম্পূর্ণ পণ্যের তথ্য (CMS)'}
            </p>
            <h2 className="font-serif text-xl font-semibold text-[#12261B]">
              {draft.name[lang]}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {products.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  const next = products.find((p) => p.id !== draft.id);
                  onDeleteProduct(draft.id);
                  if (next) setSelectedId(next.id);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-medium cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{lang === 'en' ? 'Delete' : 'মুছুন'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onSaveProduct(draft)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#137333] hover:bg-[#0D652D] text-white text-xs font-semibold cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'Save Product' : 'সংরক্ষণ করুন'}</span>
            </button>
          </div>
        </div>

        <BilingualRow
          label="Product Name (EN / বাংলা)"
          value={draft.name}
          onChange={(name) => setDraft({ ...draft, name })}
        />
        <BilingualRow
          label="Tagline (EN / বাংলা)"
          value={draft.tagline}
          onChange={(tagline) => setDraft({ ...draft, tagline })}
        />
        <BilingualRow
          label="Full Description (EN / বাংলা)"
          value={draft.description}
          multiline
          onChange={(description) => setDraft({ ...draft, description })}
        />

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs text-[#4A6355] mb-1">Category</label>
            <select
              value={draft.category}
              onChange={(e) =>
                setDraft({ ...draft, category: e.target.value as Exclude<RiceCategory, 'all'> })
              }
              className={inputClass}
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-[#4A6355] mb-1">Rank</label>
            <input
              type="number"
              min={1}
              value={draft.featuredRank}
              onChange={(e) =>
                setDraft({ ...draft, featuredRank: Math.max(1, Number(e.target.value) || 1) })
              }
              className={`${inputClass} tabular-nums`}
            />
          </div>
          <div>
            <label className="block text-xs text-[#4A6355] mb-1">Fiber (0–100)</label>
            <input
              type="number"
              min={0}
              max={100}
              value={draft.fiberScore}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  fiberScore: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                })
              }
              className={`${inputClass} tabular-nums`}
            />
          </div>
          <div>
            <label className="block text-xs text-[#4A6355] mb-1">Stock Sacks</label>
            <input
              type="number"
              min={0}
              value={draft.stockSacks}
              onChange={(e) => {
                const sacks = Math.max(0, Number(e.target.value) || 0);
                setDraft({ ...draft, stockSacks: sacks, inStock: sacks > 0 });
              }}
              className={`${inputClass} tabular-nums`}
            />
          </div>
        </div>

        <div className="space-y-4">
          <CmsImagePicker
            lang={lang}
            label={lang === 'en' ? 'Product Photo' : 'পণ্যের ছবি'}
            value={draft.image}
            onChange={(image) => setDraft({ ...draft, image })}
          />
          <div>
            <label className="block text-xs text-[#4A6355] mb-1">URL Slug</label>
            <input
              type="text"
              value={draft.slug}
              onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>

        <BilingualRow
          label="Origin (EN / বাংলা)"
          value={draft.origin}
          onChange={(origin) => setDraft({ ...draft, origin })}
        />
        <BilingualRow
          label="Harvest Season (EN / বাংলা)"
          value={draft.harvestSeason}
          onChange={(harvestSeason) => setDraft({ ...draft, harvestSeason })}
        />
        <BilingualRow
          label="Diet Note / Highlight (EN / বাংলা)"
          value={draft.dietNote}
          onChange={(dietNote) => setDraft({ ...draft, dietNote })}
        />
        <BilingualRow
          label="Grain Profile (EN / বাংলা)"
          value={draft.grainType}
          onChange={(grainType) => setDraft({ ...draft, grainType })}
        />
        <BilingualRow
          label="Fiber Level (EN / বাংলা)"
          value={draft.fiberLevel}
          onChange={(fiberLevel) => setDraft({ ...draft, fiberLevel })}
        />
        <BilingualRow
          label="Water Ratio (EN / বাংলা)"
          value={draft.waterRatio}
          onChange={(waterRatio) => setDraft({ ...draft, waterRatio })}
        />
        <BilingualRow
          label="Soaking Time (EN / বাংলা)"
          value={draft.soakTime}
          onChange={(soakTime) => setDraft({ ...draft, soakTime })}
        />
        <BilingualRow
          label="Cooking Time (EN / বাংলা)"
          value={draft.cookTime}
          onChange={(cookTime) => setDraft({ ...draft, cookTime })}
        />
        <BilingualRow
          label="Best Paired With (EN / বাংলা)"
          value={draft.bestFor}
          onChange={(bestFor) => setDraft({ ...draft, bestFor })}
        />
        <BilingualRow
          label="Cooking Tip (EN / বাংলা)"
          value={draft.cookingTip}
          multiline
          onChange={(cookingTip) => setDraft({ ...draft, cookingTip })}
        />

        {/* Dynamic Pack Sizes & Prices */}
        <div className="pt-3 border-t border-[#CCE5D4] space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[#12261B]">
              {lang === 'en' ? 'Pack Options & Pricing (BDT ৳)' : 'প্যাক সাইজ ও মূল্য (টাকা ৳)'}
            </p>
            <button
              type="button"
              onClick={() =>
                setDraft({
                  ...draft,
                  packs: [...draft.packs, { weightKg: 10, priceBdt: 900 }],
                })
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#E6F4EA] text-[#137333] text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>{lang === 'en' ? 'Add Pack' : 'প্যাক যোগ'}</span>
            </button>
          </div>

          <div className="space-y-2">
            {draft.packs.map((pack, idx) => (
              <div key={idx} className="grid grid-cols-3 gap-2 items-center">
                <input
                  type="number"
                  min={1}
                  aria-label="Weight kg"
                  value={pack.weightKg}
                  onChange={(e) => {
                    const next = [...draft.packs];
                    next[idx] = {
                      ...pack,
                      weightKg: Math.max(1, Number(e.target.value) || 1) as RiceProduct['packs'][number]['weightKg'],
                    };
                    setDraft({ ...draft, packs: next });
                  }}
                  className={`${inputClass} tabular-nums`}
                />
                <input
                  type="number"
                  min={10}
                  aria-label="Price BDT"
                  value={pack.priceBdt}
                  onChange={(e) => {
                    const next = [...draft.packs];
                    next[idx] = { ...pack, priceBdt: Math.max(10, Number(e.target.value) || 10) };
                    setDraft({ ...draft, packs: next });
                  }}
                  className={`${inputClass} tabular-nums`}
                />
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1 text-xs text-[#4A6355] cursor-pointer">
                    <input
                      type="radio"
                      name="defaultWeight"
                      checked={draft.defaultWeight === pack.weightKg}
                      onChange={() => setDraft({ ...draft, defaultWeight: pack.weightKg })}
                    />
                    <span>Default</span>
                  </label>
                  {draft.packs.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          packs: draft.packs.filter((_, i) => i !== idx),
                        })
                      }
                      aria-label="Remove pack"
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-md cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
