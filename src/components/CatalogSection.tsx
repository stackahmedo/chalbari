import { useMemo, useState } from 'react';
import { LayoutGrid, List, Plus, Scale, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  AppRoute,
  Lang,
  PackWeight,
  ProductReview,
  RiceCategory,
  RiceProduct,
  SortOption,
} from '../types';
import { formatBDT, formatWeight, toLocaleDigits, UI_COPY } from '../data/translations';
import { getReviewSummary } from '../utils/commerce';
import { ProductCard } from './ProductCard';

interface CatalogSectionProps {
  lang: Lang;
  mode: 'home' | 'shop';
  products: RiceProduct[];
  reviews: ProductReview[];
  initialCategory?: RiceCategory;
  initialSearch?: string;
  wishlistIds: string[];
  compareIds: string[];
  onToggleWishlist: (productId: string) => void;
  onToggleCompare: (productId: string) => void;
  onClearCompare: () => void;
  onAddToCart: (product: RiceProduct, weightKg: PackWeight) => void;
  onNavigate: (route: AppRoute) => void;
}

const CATEGORIES: RiceCategory[] = [
  'all',
  'miniket',
  'nazirshail',
  'basmati',
  'fiber',
  'black',
  'aromatic',
  'katari',
  'chinigura',
  'specialty',
  'khud',
];

export function CatalogSection({
  lang,
  mode,
  products,
  reviews,
  initialCategory = 'all',
  initialSearch = '',
  wishlistIds,
  compareIds,
  onToggleWishlist,
  onToggleCompare,
  onClearCompare,
  onAddToCart,
  onNavigate,
}: CatalogSectionProps) {
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState<RiceCategory>(initialCategory);
  const [originFilter, setOriginFilter] = useState<string>('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [viewMode, setViewMode] = useState<'cards' | 'pricelist'>('cards');
  const [filterOpen, setFilterOpen] = useState(false);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

  const origins = useMemo(() => {
    const seen = new Map<string, { en: string; bn: string }>();
    for (const p of products) {
      if (!seen.has(p.origin.en)) {
        seen.set(p.origin.en, p.origin);
      }
    }
    return Array.from(seen.entries());
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();

    const list = products.filter((product) => {
      if (category !== 'all') {
        const matchesPrimary = product.category === category;
        const matchesSecondary = product.secondaryCategories?.includes(category) ?? false;
        if (!matchesPrimary && !matchesSecondary) return false;
      }
      if (originFilter !== 'all' && product.origin.en !== originFilter) return false;
      if (inStockOnly && (!product.inStock || product.stockSacks <= 0)) return false;
      if (!q) return true;

      const haystack = [
        product.name.en,
        product.name.bn,
        product.origin.en,
        product.origin.bn,
        product.dietNote.en,
        product.dietNote.bn,
        product.tagline.en,
        product.tagline.bn,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') {
        return a.packs[0].priceBdt / a.packs[0].weightKg - b.packs[0].priceBdt / b.packs[0].weightKg;
      }
      if (sortBy === 'price-desc') {
        return b.packs[0].priceBdt / b.packs[0].weightKg - a.packs[0].priceBdt / a.packs[0].weightKg;
      }
      if (sortBy === 'fiber-desc') {
        return b.fiberScore - a.fiberScore;
      }
      if (sortBy === 'rating-desc') {
        return (
          getReviewSummary(b.id, reviews).average - getReviewSummary(a.id, reviews).average
        );
      }
      return a.featuredRank - b.featuredRank;
    });
  }, [products, reviews, category, originFilter, inStockOnly, search, sortBy]);

  const comparedProducts = useMemo(
    () => compareIds.map((id) => products.find((p) => p.id === id)).filter(Boolean) as RiceProduct[],
    [compareIds, products]
  );

  const resetFilters = () => {
    setSearch('');
    setCategory('all');
    setOriginFilter('all');
    setInStockOnly(false);
    setSortBy('featured');
  };

  const activeFilterCount =
    (category !== 'all' ? 1 : 0) + (originFilter !== 'all' ? 1 : 0) + (inStockOnly ? 1 : 0);

  const hasAnyFilter = activeFilterCount > 0 || search.trim() !== '';

  return (
    <section id="catalog" className="pt-3 pb-10 sm:pt-4 sm:pb-12">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Simplified Heading Row + Compact Mill/COD Line */}
        <div className="mb-3.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2.5">
              <h2 className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[#12261B]">
                {lang === 'en' ? 'All Rice' : 'সব চাল'}
              </h2>
              <span className="text-xs sm:text-sm font-medium text-[#4A6355] tabular-nums">
                {lang === 'en'
                  ? `${filteredProducts.length} products`
                  : `${toLocaleDigits(filteredProducts.length, lang)}টি পণ্য`}
              </span>
            </div>

            {/* Desktop Price-list toggle */}
            <div
              role="group"
              aria-label={lang === 'en' ? 'Display mode' : 'দেখার ধরন'}
              className="hidden sm:inline-flex items-center p-0.5 rounded-lg bg-[#E6F4EA] border border-[#CCE5D4] shrink-0"
            >
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                aria-pressed={viewMode === 'cards'}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  viewMode === 'cards'
                    ? 'bg-white text-[#12261B] shadow-xs'
                    : 'text-[#4A6355] hover:text-[#12261B]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'en' ? 'Cards' : 'কার্ড'}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('pricelist')}
                aria-pressed={viewMode === 'pricelist'}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  viewMode === 'pricelist'
                    ? 'bg-white text-[#12261B] shadow-xs'
                    : 'text-[#4A6355] hover:text-[#12261B]'
                }`}
              >
                <List className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'en' ? 'Price List' : 'মূল্য তালিকা'}</span>
              </button>
            </div>
          </div>

          <p className="mt-1 text-xs text-[#4A6355]">
            {lang === 'en'
              ? 'Direct from mill · Cash on delivery'
              : 'সরাসরি মিল থেকে · ক্যাশ অন ডেলিভারি'}
          </p>
        </div>

        {/* Combined Shopping Controls: Search Field + 1 Row (ফিল্টার & সাজান) */}
        <div className="space-y-2.5 pb-4 border-b border-[#CCE5D4]">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-[#4A6355] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="catalog-search-input"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={lang === 'en' ? 'Search rice' : 'চাল খুঁজুন'}
                aria-label={lang === 'en' ? 'Search rice' : 'চাল খুঁজুন'}
                className="w-full pl-9 pr-8 py-2 min-h-[42px] text-sm bg-white border border-[#CCE5D4] rounded-lg text-[#12261B] placeholder:text-[#4A6355]/75 focus:outline-none focus:border-[#257D4C] focus:ring-1 focus:ring-[#257D4C]"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label={lang === 'en' ? 'Clear search' : 'খোঁজা মুছুন'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#4A6355] hover:text-[#12261B] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:flex items-center gap-2">
              <button
                type="button"
                aria-expanded={filterOpen}
                onClick={() => setFilterOpen((prev) => !prev)}
                className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[42px] text-xs sm:text-sm font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                  filterOpen || activeFilterCount > 0
                    ? 'bg-[#E6F4EA] text-[#12261B] border-[#257D4C]'
                    : 'bg-white text-[#12261B] border-[#CCE5D4] hover:border-[#257D4C]/50'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#257D4C]" aria-hidden="true" />
                <span>{lang === 'en' ? 'Filter' : 'ফিল্টার'}</span>
                {activeFilterCount > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded-full bg-[#257D4C] text-white tabular-nums">
                    {toLocaleDigits(activeFilterCount, lang)}
                  </span>
                )}
              </button>

              <select
                aria-label={lang === 'en' ? 'Sort' : 'সাজান'}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="py-2 pl-3 pr-7 min-h-[42px] text-xs sm:text-sm bg-white border border-[#CCE5D4] rounded-lg text-[#12261B] focus:outline-none focus:border-[#257D4C] cursor-pointer"
              >
                <option value="featured">
                  {lang === 'en' ? 'Sort: Featured' : 'সাজান: জনপ্রিয়'}
                </option>
                <option value="price-asc">{UI_COPY.catalog.sortOptions['price-asc'][lang]}</option>
                <option value="price-desc">
                  {lang === 'en' ? 'Price: High to Low' : 'বেশি দাম থেকে কম'}
                </option>
                <option value="fiber-desc">{UI_COPY.catalog.sortOptions['fiber-desc'][lang]}</option>
                <option value="rating-desc">
                  {lang === 'en' ? 'Top Rated' : 'সর্বোচ্চ রেটিং'}
                </option>
              </select>
            </div>
          </div>

          {/* Expandable Filter Panel: Rice Varieties (no clipped swiping!) + Origin + Stock */}
          {filterOpen && (
            <div className="p-3.5 sm:p-4 rounded-xl bg-white border border-[#CCE5D4] space-y-3.5">
              <div>
                <p className="text-xs font-semibold text-[#12261B] mb-2">
                  {lang === 'en' ? 'Rice Varieties' : 'চালের জাত'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((cat) => {
                    const active = category === cat;
                    const count =
                      cat === 'all'
                        ? products.length
                        : products.filter(
                            (p) => p.category === cat || p.secondaryCategories?.includes(cat)
                          ).length;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer tabular-nums ${
                          active
                            ? 'bg-[#257D4C] text-white border-[#257D4C]'
                            : 'bg-[#F3FAF5] text-[#4A6355] border-[#CCE5D4] hover:text-[#12261B]'
                        }`}
                      >
                        <span>{UI_COPY.catalog.categories[cat][lang]}</span>
                        <span className={active ? 'text-white/80' : 'text-[#4A6355]/75'}>
                          ({toLocaleDigits(count, lang)})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-[#E6F4EA]">
                <p className="text-xs font-semibold text-[#12261B] mb-2">
                  {lang === 'en' ? 'Origin' : 'উৎস'}
                </p>
                <div className="flex flex-wrap gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setOriginFilter('all')}
                    className={`px-2.5 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                      originFilter === 'all'
                        ? 'bg-[#257D4C] border-[#257D4C] text-white font-medium'
                        : 'bg-[#F3FAF5] border-[#CCE5D4] text-[#4A6355] hover:text-[#12261B]'
                    }`}
                  >
                    {lang === 'en' ? 'All Origins' : 'সব উৎস'}
                  </button>
                  {origins.map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setOriginFilter(key)}
                      className={`px-2.5 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                        originFilter === key
                          ? 'bg-[#257D4C] border-[#257D4C] text-white font-medium'
                          : 'bg-[#F3FAF5] border-[#CCE5D4] text-[#4A6355] hover:text-[#12261B]'
                      }`}
                    >
                      {label[lang]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#E6F4EA] flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-xs text-[#12261B] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="rounded border-[#CCE5D4] accent-[#257D4C] cursor-pointer"
                  />
                  <span>{lang === 'en' ? 'In stock only' : 'শুধুমাত্র স্টকে আছে'}</span>
                </label>

                {hasAnyFilter && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-xs font-semibold text-[#257D4C] hover:underline underline-offset-4 cursor-pointer"
                  >
                    {lang === 'en' ? 'Clear all filters' : 'সব ফিল্টার মুছুন'}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Active Filter Chips */}
          {hasAnyFilter && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs pt-0.5">
              {category !== 'all' && (
                <button
                  type="button"
                  onClick={() => setCategory('all')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-[#CCE5D4] text-[#12261B] cursor-pointer"
                >
                  <span>{UI_COPY.catalog.categories[category][lang]}</span>
                  <X className="w-3 h-3 text-[#4A6355]" aria-hidden="true" />
                </button>
              )}
              {originFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setOriginFilter('all')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-[#CCE5D4] text-[#12261B] cursor-pointer"
                >
                  <span>{origins.find(([k]) => k === originFilter)?.[1][lang] ?? originFilter}</span>
                  <X className="w-3 h-3 text-[#4A6355]" aria-hidden="true" />
                </button>
              )}
              {inStockOnly && (
                <button
                  type="button"
                  onClick={() => setInStockOnly(false)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-[#CCE5D4] text-[#12261B] cursor-pointer"
                >
                  <span>{lang === 'en' ? 'In stock' : 'স্টকে আছে'}</span>
                  <X className="w-3 h-3 text-[#4A6355]" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={resetFilters}
                className="px-2 py-1 text-xs font-medium text-[#257D4C] hover:underline cursor-pointer"
              >
                {lang === 'en' ? 'Reset' : 'সব মুছুন'}
              </button>
            </div>
          )}
        </div>

        {/* Side-by-Side Compare Strip when 1+ varieties selected */}
        {comparedProducts.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-white border border-[#CCE5D4]">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#12261B]">
              <Scale className="w-4 h-4 text-[#257D4C] shrink-0" aria-hidden="true" />
              <span className="font-semibold">
                {lang === 'en' ? 'Compare' : 'তুলনা'} ({toLocaleDigits(comparedProducts.length, lang)}
                /3):
              </span>
              {comparedProducts.map((p, idx) => (
                <span key={p.id} className="inline-flex items-center gap-1 text-[#4A6355]">
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <span>{p.name[lang]}</span>
                  <button
                    type="button"
                    onClick={() => onToggleCompare(p.id)}
                    aria-label={`Remove ${p.name[lang]} from compare`}
                    className="hover:text-[#12261B] cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClearCompare}
                className="text-xs text-[#4A6355] hover:text-[#12261B] px-2 py-1 cursor-pointer"
              >
                {lang === 'en' ? 'Clear' : 'মুছুন'}
              </button>
              <button
                type="button"
                disabled={comparedProducts.length < 2}
                onClick={() => setCompareModalOpen(true)}
                className="px-3.5 py-1.5 rounded-lg bg-[#257D4C] hover:bg-[#1D663D] disabled:opacity-40 text-white text-xs font-medium cursor-pointer whitespace-nowrap"
              >
                {lang === 'en' ? 'Compare Side-by-Side' : 'পাশাপাশি তুলনা করুন'}
              </button>
            </div>
          </div>
        )}

        {/* Product Grid (2x2 mobile, 4-per-row desktop) OR Official Chal Bari BD Price List Table */}
        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-serif text-xl font-semibold text-[#12261B]">
              {UI_COPY.catalog.emptyTitle[lang]}
            </p>
            <p className="mt-2 text-sm text-[#4A6355]">{UI_COPY.catalog.emptyDesc[lang]}</p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 px-5 py-2.5 min-h-[42px] rounded-lg bg-[#257D4C] hover:bg-[#1D663D] text-white text-sm font-medium transition-colors cursor-pointer"
            >
              {UI_COPY.catalog.resetFilters[lang]}
            </button>
          </div>
        ) : viewMode === 'pricelist' ? (
          <div className="mt-7 bg-white rounded-xl border border-[#CCE5D4] overflow-hidden">
            <div className="px-5 py-4 bg-[#E6F4EA] border-b border-[#CCE5D4] flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-serif text-lg font-semibold text-[#12261B]">
                  {lang === 'en'
                    ? 'Chal Bari BD — Official Rice Price List'
                    : 'চাল বাড়ি বিডি — চালের মূল্য তালিকা'}
                </h3>
                <p className="text-xs text-[#4A6355] mt-0.5">
                  {lang === 'en'
                    ? 'Direct mill rates — tap any row to inspect or add straight to your bag.'
                    : 'প্রতিষ্ঠান: চাল বাড়ি বিডি · সরাসরি মিল দর — যেকোনো পণ্য ব্যাগে যোগ করুন।'}
                </p>
              </div>
              <span className="text-xs font-semibold text-[#257D4C] tabular-nums">
                {lang === 'en'
                  ? `Total: ${filteredProducts.length} items`
                  : `মোট পণ্যের সংখ্যা: ${toLocaleDigits(filteredProducts.length, lang)}টি`}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#CCE5D4] bg-[#F3FAF5] text-xs font-semibold text-[#4A6355]">
                    <th className="py-3 px-4 w-16">{lang === 'en' ? 'SL' : 'ক্রমিক'}</th>
                    <th className="py-3 px-4">{lang === 'en' ? 'Product Name' : 'পণ্যের নাম'}</th>
                    <th className="py-3 px-4 whitespace-nowrap">
                      {lang === 'en' ? 'Weight' : 'পরিমাণ'}
                    </th>
                    <th className="py-3 px-4 whitespace-nowrap text-right">
                      {lang === 'en' ? 'Price' : 'মূল্য'}
                    </th>
                    <th className="py-3 px-4 whitespace-nowrap text-right">
                      {lang === 'en' ? 'Order' : 'অর্ডার'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#CCE5D4]">
                  {filteredProducts.map((product) => {
                    const defaultPack =
                      product.packs.find((p) => p.weightKg === product.defaultWeight) ??
                      product.packs[product.packs.length - 1];
                    const serial = String(product.featuredRank).padStart(2, '0');
                    const available = product.inStock && product.stockSacks > 0;
                    return (
                      <tr
                        key={product.id}
                        className="hover:bg-[#F3FAF5]/80 transition-colors"
                      >
                        <td className="py-3 px-4 text-xs font-medium text-[#4A6355] tabular-nums">
                          {toLocaleDigits(serial, lang)}
                        </td>
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => onNavigate({ page: 'product', slug: product.slug })}
                            className="text-left font-medium text-[#12261B] hover:text-[#257D4C] hover:underline cursor-pointer"
                          >
                            {product.name[lang]}
                          </button>
                          <p className="text-[11px] text-[#4A6355] mt-0.5">
                            {product.origin[lang]}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-xs sm:text-sm text-[#4A6355] whitespace-nowrap tabular-nums">
                          {formatWeight(defaultPack.weightKg, lang)}
                        </td>
                        <td className="py-3 px-4 text-sm font-semibold text-[#12261B] whitespace-nowrap text-right tabular-nums">
                          {formatBDT(defaultPack.priceBdt, lang)}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            disabled={!available}
                            onClick={() => onAddToCart(product, defaultPack.weightKg)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#257D4C] hover:bg-[#1D663D] disabled:opacity-45 text-white text-xs font-medium transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{UI_COPY.catalog.addToBag[lang]}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-5">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                lang={lang}
                product={product}
                reviews={reviews}
                isWishlisted={wishlistIds.includes(product.id)}
                isCompared={compareIds.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
                onToggleCompare={onToggleCompare}
                onOpenProduct={(slug) => onNavigate({ page: 'product', slug })}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        )}
      </div>

      {/* Side-by-Side Comparison Modal */}
      {compareModalOpen && comparedProducts.length >= 2 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Compare Rice Varieties"
        >
          <div
            className="fixed inset-0 bg-[#12261B]/45 backdrop-blur-[2px]"
            onClick={() => setCompareModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-4xl bg-white rounded-xl border border-[#CCE5D4] shadow-xl overflow-hidden max-h-[88vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#CCE5D4]">
              <h3 className="font-serif text-xl font-semibold text-[#12261B]">
                {lang === 'en' ? 'Compare Rice Varieties' : 'চালের তুলনামূলক তালিকা'}
              </h3>
              <button
                type="button"
                onClick={() => setCompareModalOpen(false)}
                aria-label="Close comparison"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#4A6355] hover:bg-[#E6F4EA] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-x-auto p-6">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#CCE5D4]">
                    <th className="py-3 pr-4 text-xs font-medium text-[#4A6355] w-36">
                      {lang === 'en' ? 'Specification' : 'বৈশিষ্ট্য'}
                    </th>
                    {comparedProducts.map((p) => (
                      <th key={p.id} className="py-3 px-4 font-semibold text-[#12261B] min-w-[180px]">
                        <button
                          type="button"
                          onClick={() => {
                            setCompareModalOpen(false);
                            onNavigate({ page: 'product', slug: p.slug });
                          }}
                          className="text-left hover:text-[#257D4C] hover:underline cursor-pointer"
                        >
                          {p.name[lang]}
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#CCE5D4] text-xs sm:text-sm">
                  <tr>
                    <td className="py-3 pr-4 text-[#4A6355]">
                      {lang === 'en' ? '10kg Sack / Rate' : '১০ কেজি দাম'}
                    </td>
                    {comparedProducts.map((p) => {
                      const tenKg = p.packs.find((pk) => pk.weightKg === 10) ?? p.packs[0];
                      return (
                        <td key={p.id} className="py-3 px-4 font-semibold text-[#12261B] tabular-nums">
                          {formatBDT(tenKg.priceBdt, lang)}{' '}
                          <span className="font-normal text-xs text-[#4A6355]">
                            ({formatBDT(Math.round(tenKg.priceBdt / tenKg.weightKg), lang)}
                            {UI_COPY.catalog.perKg[lang]})
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-[#4A6355]">{UI_COPY.detail.origin[lang]}</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3 px-4 text-[#12261B]">
                        {p.origin[lang]}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-[#4A6355]">{UI_COPY.detail.fiber[lang]}</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3 px-4 text-[#12261B]">
                        {p.fiberLevel[lang]}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-[#4A6355]">{UI_COPY.detail.waterRatio[lang]}</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3 px-4 text-[#12261B]">
                        {p.waterRatio[lang]}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-[#4A6355]">{UI_COPY.detail.cookTime[lang]}</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3 px-4 text-[#12261B]">
                        {p.cookTime[lang]}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-[#4A6355]">{UI_COPY.detail.bestFor[lang]}</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3 px-4 text-[#4A6355]">
                        {p.bestFor[lang]}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4" />
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => {
                            onAddToCart(p, p.defaultWeight);
                            setCompareModalOpen(false);
                          }}
                          className="px-3.5 py-2 rounded-lg bg-[#257D4C] hover:bg-[#1D663D] text-white text-xs font-medium cursor-pointer"
                        >
                          {UI_COPY.catalog.addToBag[lang]} ({toLocaleDigits(p.defaultWeight, lang)}
                          {lang === 'en' ? 'kg' : 'কেজি'})
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
