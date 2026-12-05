import { useEffect, useState } from 'react';
import { Save, Trash2 } from 'lucide-react';
import { Lang, RiceCategory, RiceProduct } from '../types';
import { formatBDT } from '../data/translations';

interface ProductCmsEditorProps {
  lang: Lang;
  products: RiceProduct[];
  onSaveProduct: (updated: RiceProduct) => void;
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

export function ProductCmsEditor({
  lang,
  products,
  onSaveProduct,
  onDeleteProduct,
}: ProductCmsEditorProps) {
  const [selectedId, setSelectedId] = useState<string>(products[0]?.id ?? '');
  const selectedProduct = products.find((p) => p.id === selectedId) ?? products[0];
  const [draft, setDraft] = useState<RiceProduct | undefined>(selectedProduct);

  useEffect(() => {
    if (selectedProduct) {
      setDraft(selectedProduct);
    }
  }, [selectedId, selectedProduct]);

  if (!draft) {
    return (
      <div className="bg-white rounded-xl border border-[#DADCE0] p-8 text-center text-sm text-[#5F6368]">
        {lang === 'en' ? 'No products available to edit.' : 'সম্পাদনা করার জন্য কোনো পণ্য নেই।'}
      </div>
    );
  }

  const inputClass =
    'w-full px-3 py-2 text-sm bg-[#F8F9FA] border border-[#DADCE0] rounded-lg text-[#202124] focus:outline-none focus:border-[#1A73E8]';

  const updatePackPrice = (weightKg: number, priceBdt: number) => {
    const safePrice = Math.max(50, Math.round(priceBdt) || 50);
    setDraft({
      ...draft,
      packs: draft.packs.map((pack) =>
        pack.weightKg === weightKg ? { ...pack, priceBdt: safePrice } : pack
      ),
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Product Selector List */}
      <div className="lg:col-span-4 bg-white rounded-xl border border-[#DADCE0] p-3 h-fit max-h-[680px] overflow-y-auto divide-y divide-[#F0F4F9]">
        {products.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setSelectedId(p.id)}
            className={`w-full text-left p-3 rounded-lg transition-colors flex items-center gap-3 cursor-pointer ${
              draft.id === p.id ? 'bg-[#E8F0FE] text-[#202124]' : 'hover:bg-[#F8F9FA]'
            }`}
          >
            <img
              src={p.image}
              alt={p.name[lang]}
              className="w-11 h-11 rounded-md object-cover border border-[#DADCE0] shrink-0 bg-[#F0F4F9]"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#202124] truncate">{p.name[lang]}</p>
              <p className="text-xs text-[#5F6368] truncate tabular-nums">
                {p.origin[lang]} · {formatBDT(p.packs[0]?.priceBdt ?? 0, lang)}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* Right: Full Product CMS Form */}
      <div className="lg:col-span-8 bg-white rounded-xl border border-[#DADCE0] p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#DADCE0]">
          <div>
            <p className="text-xs font-medium text-[#1A73E8]">
              {lang === 'en' ? 'Editing Product Content' : 'পণ্যের কনটেন্ট সম্পাদনা'}
            </p>
            <h2 className="font-serif text-xl font-semibold text-[#202124]">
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
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-semibold cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'Save Product' : 'সংরক্ষণ করুন'}</span>
            </button>
          </div>
        </div>

        {/* Name & Tagline */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[#5F6368] mb-1">Name (English)</label>
            <input
              type="text"
              value={draft.name.en}
              onChange={(e) => setDraft({ ...draft, name: { ...draft.name, en: e.target.value } })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs text-[#5F6368] mb-1">Name (বাংলা)</label>
            <input
              type="text"
              value={draft.name.bn}
              onChange={(e) => setDraft({ ...draft, name: { ...draft.name, bn: e.target.value } })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs text-[#5F6368] mb-1">Tagline (English)</label>
            <input
              type="text"
              value={draft.tagline.en}
              onChange={(e) =>
                setDraft({ ...draft, tagline: { ...draft.tagline, en: e.target.value } })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs text-[#5F6368] mb-1">Tagline (বাংলা)</label>
            <input
              type="text"
              value={draft.tagline.bn}
              onChange={(e) =>
                setDraft({ ...draft, tagline: { ...draft.tagline, bn: e.target.value } })
              }
              className={inputClass}
            />
          </div>
        </div>

        {/* Description */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[#5F6368] mb-1">Description (English)</label>
            <textarea
              rows={3}
              value={draft.description.en}
              onChange={(e) =>
                setDraft({ ...draft, description: { ...draft.description, en: e.target.value } })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs text-[#5F6368] mb-1">Description (বাংলা)</label>
            <textarea
              rows={3}
              value={draft.description.bn}
              onChange={(e) =>
                setDraft({ ...draft, description: { ...draft.description, bn: e.target.value } })
              }
              className={inputClass}
            />
          </div>
        </div>

        {/* Category, Fiber Score, Image URL */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-[#5F6368] mb-1">Category</label>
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
            <label className="block text-xs text-[#5F6368] mb-1">Fiber Score (0–100)</label>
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
            <label className="block text-xs text-[#5F6368] mb-1">Stock (Sacks)</label>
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

        <div>
          <label className="block text-xs text-[#5F6368] mb-1">Product Image URL</label>
          <input
            type="text"
            value={draft.image}
            onChange={(e) => setDraft({ ...draft, image: e.target.value })}
            className={inputClass}
          />
        </div>

        {/* Origin & Harvest */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[#5F6368] mb-1">Origin (EN)</label>
            <input
              type="text"
              value={draft.origin.en}
              onChange={(e) =>
                setDraft({ ...draft, origin: { ...draft.origin, en: e.target.value } })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs text-[#5F6368] mb-1">Origin (বাংলা)</label>
            <input
              type="text"
              value={draft.origin.bn}
              onChange={(e) =>
                setDraft({ ...draft, origin: { ...draft.origin, bn: e.target.value } })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs text-[#5F6368] mb-1">Diet / Highlight Badge (EN)</label>
            <input
              type="text"
              value={draft.dietNote.en}
              onChange={(e) =>
                setDraft({ ...draft, dietNote: { ...draft.dietNote, en: e.target.value } })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs text-[#5F6368] mb-1">Diet / Highlight Badge (বাংলা)</label>
            <input
              type="text"
              value={draft.dietNote.bn}
              onChange={(e) =>
                setDraft({ ...draft, dietNote: { ...draft.dietNote, bn: e.target.value } })
              }
              className={inputClass}
            />
          </div>
        </div>

        {/* Pack Pricing */}
        <div className="pt-2 border-t border-[#DADCE0]">
          <p className="text-xs font-semibold text-[#202124] mb-3">
            {lang === 'en' ? 'Pack Pricing (BDT ৳)' : 'বস্তার মূল্য (টাকা ৳)'}
          </p>
          <div className="grid grid-cols-3 gap-3">
            {draft.packs.map((pack) => (
              <div key={pack.weightKg}>
                <label className="block text-[11px] text-[#5F6368] mb-1">
                  {pack.weightKg} kg Sack
                </label>
                <input
                  type="number"
                  min={50}
                  value={pack.priceBdt}
                  onChange={(e) => updatePackPrice(pack.weightKg, Number(e.target.value))}
                  className={`${inputClass} tabular-nums`}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
