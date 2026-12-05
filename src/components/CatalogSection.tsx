import { useMemo, useState } from 'react';
import { ArrowRight, ChevronDown, Scale, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  AppRoute,
  Lang,
  PackWeight,
  ProductReview,
  RiceCategory,
  RiceProduct,
  SortOption,
} from '../types';
import { formatBDT, toLocaleDigits, UI_COPY } from '../data/translations';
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

const POPULAR_CATEGORIES: RiceCategory[] = [
  'all',
  'miniket',
  'fiber',
  'nazirshail',
  'chinigura',
];

const ALL_CATEGORIES: RiceCategory[] = [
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
  const [allCatsOpen, setAllCatsOpen] = useState(false);
  const [filterPanelOpen, setFilterPanelOpen] = useState(false);
  const [originFilter, setOriginFilter] = useState<string>('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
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
        product.grainType.en,
        product.grainType.bn,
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

  const activeFilterCount =
    (originFilter !== 'all' ? 1 : 0) + (inStockOnly ? 1 : 0);

  const hasAnyActiveFilter =
    category !== 'all' || originFilter !== 'all' || inStockOnly || search.trim() !== '';

  const visibleProducts =
    mode === 'home' && !hasAnyActiveFilter && sortBy === 'featured'
      ? filteredProducts.slice(0, 18)
      : filteredProducts;

  const resetFilters = () => {
    setSearch('');
    setCategory('all');
    setOriginFilter('all');
    setInStockOnly(false);
    setSortBy('featured');
    setAllCatsOpen(false);
  };

  const getCategoryCount = (cat: RiceCategory) =>
    cat === 'all'
      ? products.length
      : products.filter((p) => p.category === cat || p.secondaryCategories?.includes(cat)).length;

  const isNonPopularActive = category !== 'all' && !POPULAR_CATEGORIES.includes(category);

  return (
    <section id="catalog" className={mode === 'shop' ? 'py-8 sm:py-12' : 'py-10 sm:py-14'}>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            {mode === 'shop' && (
              <p className="text-xs font-medium text-[#1A73E8] mb-1">
                {lang === 'en' ? 'Chalbari Rice Store' : 'চালবাড়ি চালের স্টোর'}
              </p>
            )}
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-[#202124]">
              {UI_COPY.catalog.heading[lang]}
            </h2>
            <p className="mt-1.5 text-sm text-[#5F6368] max-w-xl">
              {UI_COPY.catalog.subheading[lang]}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <p className="text-xs text-[#5F6368] tabular-nums">
              {toLocaleDigits(filteredProducts.length, lang)} / {toLocaleDigits(products.length, lang)}{' '}
              {lang === 'en' ? 'varieties' : 'জাত'}
            </p>
            {mode === 'home' && (
              <button
                type="button"
                onClick={() => onNavigate({ page: 'shop' })}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1A73E8] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
              >
                <span>{lang === 'en' ? 'Full Shop & Filters' : 'সব চাল ও ফিল্টার'}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Simplified Browsing Controls */}
        <div className="flex flex-col gap-3 pb-5 border-b border-[#DADCE0]">
          {/* Popular Categories + "সব বিভাগ" Control */}
          <div className="flex flex-wrap items-center gap-1.5">
            <div
              role="tablist"
              aria-label={lang === 'en' ? 'Popular rice categories' : 'জনপ্রিয় চালের বিভাগ'}
              className="flex flex-wrap items-center gap-1.5"
            >
              {POPULAR_CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setCategory(cat);
                      setAllCatsOpen(false);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium rounded-full border transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                      active
                        ? 'bg-[#E8F0FE] text-[#174EA6] border-[#1A73E8] font-semibold'
                        : 'bg-white text-[#5F6368] border-[#DADCE0] hover:text-[#202124] hover:bg-[#F8F9FA]'
                    }`}
                  >
                    <span>{UI_COPY.catalog.categories[cat][lang]}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              aria-expanded={allCatsOpen}
              aria-label={lang === 'en' ? 'All rice categories' : 'সব বিভাগ'}
              onClick={() => setAllCatsOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium rounded-full border transition-colors whitespace-nowrap cursor-pointer ${
                isNonPopularActive || allCatsOpen
                  ? 'bg-[#E8F0FE] text-[#174EA6] border-[#1A73E8] font-semibold'
                  : 'bg-[#F8F9FA] text-[#202124] border-[#DADCE0] hover:bg-[#F0F4F9]'
              }`}
            >
              <span>
                {isNonPopularActive
                  ? UI_COPY.catalog.categories[category][lang]
                  : lang === 'en'
                  ? 'All Categories'
                  : 'সব বিভাগ'}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${allCatsOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>
          </div>

          {/* Expandable All Categories Panel */}
          {allCatsOpen && (
            <div className="p-3 rounded-xl bg-white border border-[#DADCE0] flex flex-wrap gap-1.5">
              {ALL_CATEGORIES.map((cat) => {
                const active = category === cat;
                const count = getCategoryCount(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategory(cat);
                      setAllCatsOpen(false);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer tabular-nums ${
                      active
                        ? 'bg-[#1A73E8] text-white border-[#1A73E8]'
                        : 'bg-[#F8F9FA] text-[#5F6368] border-[#DADCE0] hover:text-[#202124]'
                    }`}
                  >
                    <span>{UI_COPY.catalog.categories[cat][lang]}</span>
                    <span className={active ? 'text-white/80' : 'text-[#5F6368]/75'}>
                      ({toLocaleDigits(count, lang)})
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Compact Toolbar: Search + ফিল্টার + সাজান */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search
                className="w-4 h-4 text-[#5F6368] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={UI_COPY.catalog.searchPlaceholder[lang]}
                aria-label={
                  lang === 'en' ? 'Search rice varieties' : 'চালের জাত খুঁজুন'
                }
                className="w-full pl-9 pr-8 py-2 min-h-[40px] text-sm bg-white border border-[#DADCE0] rounded-lg text-[#202124] placeholder:text-[#5F6368]/70 focus:outline-none focus:border-[#1A73E8] focus:ring-1 focus:ring-[#1A73E8]"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label={lang === 'en' ? 'Clear search' : 'খোঁজা মুছুন'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#5F6368] hover:text-[#202124] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <button
              type="button"
              aria-expanded={filterPanelOpen}
              aria-label={lang === 'en' ? 'Toggle filters' : 'ফিল্টার খুলুন বা বন্ধ করুন'}
              onClick={() => setFilterPanelOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                filterPanelOpen || activeFilterCount > 0
                  ? 'bg-[#E8F0FE] text-[#202124] border-[#1A73E8]'
                  : 'bg-white text-[#202124] border-[#DADCE0] hover:border-[#1A73E8]/50'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#1A73E8]" aria-hidden="true" />
              <span>{lang === 'en' ? 'Filter' : 'ফিল্টার'}</span>
              {activeFilterCount > 0 && (
                <span className="px-1.5 py-0.5 text-[11px] rounded-full bg-[#1A73E8] text-white tabular-nums">
                  {toLocaleDigits(activeFilterCount, lang)}
                </span>
              )}
            </button>

            <div className="inline-flex items-center gap-1.5">
              <label htmlFor="catalog-sort" className="sr-only">
                {UI_COPY.catalog.sortLabel[lang]}
              </label>
              <select
                id="catalog-sort"
                aria-label={lang === 'en' ? 'Sort rice varieties' : 'সাজান'}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="py-2 pl-3 pr-7 min-h-[40px] text-xs sm:text-sm bg-white border border-[#DADCE0] rounded-lg text-[#202124] focus:outline-none focus:border-[#1A73E8] cursor-pointer"
              >
                <option value="featured">
                  {lang === 'en' ? 'Sort: Featured' : 'সাজান: জনপ্রিয়'}
                </option>
                <option value="price-asc">
                  {lang === 'en' ? 'Price: Low to High' : 'কম দাম থেকে বেশি'}
                </option>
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

          {/* Filter Panel (উৎস + স্টক অবস্থা) */}
          {filterPanelOpen && (
            <div className="p-4 rounded-xl bg-white border border-[#DADCE0] space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[#5F6368] font-semibold">
                  {lang === 'en' ? 'Origin:' : 'উৎস:'}
                </span>
                <button
                  type="button"
                  onClick={() => setOriginFilter('all')}
                  className={`px-2.5 py-1 rounded-md border transition-colors cursor-pointer ${
                    originFilter === 'all'
                      ? 'bg-[#E8F0FE] border-[#1A73E8] text-[#202124] font-semibold'
                      : 'border-[#DADCE0] text-[#5F6368] hover:text-[#202124]'
                  }`}
                >
                  {lang === 'en' ? 'All Origins' : 'সব উৎস'}
                </button>
                {origins.map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setOriginFilter(key)}
                    className={`px-2.5 py-1 rounded-md border transition-colors cursor-pointer ${
                      originFilter === key
                        ? 'bg-[#E8F0FE] border-[#1A73E8] text-[#202124] font-semibold'
                        : 'border-[#DADCE0] text-[#5F6368] hover:text-[#202124]'
                    }`}
                  >
                    {label[lang]}
                  </button>
                ))}
              </div>

              <div className="pt-2 border-t border-[#F0F4F9] flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-xs text-[#202124] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="rounded border-[#DADCE0] accent-[#1A73E8] cursor-pointer"
                  />
                  <span>{lang === 'en' ? 'In stock only' : 'শুধুমাত্র স্টকে আছে'}</span>
                </label>

                {hasAnyActiveFilter && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-xs font-medium text-[#1A73E8] hover:underline underline-offset-4 cursor-pointer"
                  >
                    {lang === 'en' ? 'Clear all filters' : 'সব ফিল্টার মুছুন'}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Active Filter Chips */}
          {hasAnyActiveFilter && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {category !== 'all' && (
                <button
                  type="button"
                  onClick={() => setCategory('all')}
                  aria-label={lang === 'en' ? 'Remove category filter' : 'বিভাগ ফিল্টার সরান'}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-[#DADCE0] text-[#202124] hover:border-[#1A73E8] cursor-pointer"
                >
                  <span>{UI_COPY.catalog.categories[category][lang]}</span>
                  <X className="w-3 h-3 text-[#5F6368]" aria-hidden="true" />
                </button>
              )}
              {originFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setOriginFilter('all')}
                  aria-label={lang === 'en' ? 'Remove origin filter' : 'উৎস ফিল্টার সরান'}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-[#DADCE0] text-[#202124] hover:border-[#1A73E8] cursor-pointer"
                >
                  <span>
                    {lang === 'en' ? 'Origin' : 'উৎস'}:{' '}
                    {origins.find(([k]) => k === originFilter)?.[1][lang] ?? originFilter}
                  </span>
                  <X className="w-3 h-3 text-[#5F6368]" aria-hidden="true" />
                </button>
              )}
              {inStockOnly && (
                <button
                  type="button"
                  onClick={() => setInStockOnly(false)}
                  aria-label={lang === 'en' ? 'Remove stock filter' : 'স্টক ফিল্টার সরান'}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-[#DADCE0] text-[#202124] hover:border-[#1A73E8] cursor-pointer"
                >
                  <span>{lang === 'en' ? 'In stock only' : 'স্টকে আছে'}</span>
                  <X className="w-3 h-3 text-[#5F6368]" aria-hidden="true" />
                </button>
              )}
              {search.trim() !== '' && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label={lang === 'en' ? 'Clear search filter' : 'খোঁজা সরান'}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-[#DADCE0] text-[#202124] hover:border-[#1A73E8] cursor-pointer"
                >
                  <span>“{search.trim()}”</span>
                  <X className="w-3 h-3 text-[#5F6368]" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={resetFilters}
                className="px-2 py-1 text-xs font-medium text-[#1A73E8] hover:underline underline-offset-4 cursor-pointer"
              >
                {lang === 'en' ? 'Clear all' : 'সব মুছুন'}
              </button>
            </div>
          )}
        </div>

        {/* Compact Comparison Bar — Shown ONLY after shopper selects 1+ products */}
        {comparedProducts.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-white border border-[#DADCE0]">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#202124]">
              <Scale className="w-4 h-4 text-[#1A73E8] shrink-0" aria-hidden="true" />
              <span className="font-semibold tabular-nums">
                {lang === 'en' ? 'Compare' : 'তুলনা'} (
                {toLocaleDigits(comparedProducts.length, lang)}/{toLocaleDigits(3, lang)}):
              </span>
              {comparedProducts.map((p, idx) => (
                <span key={p.id} className="inline-flex items-center gap-1 text-[#5F6368]">
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <span>{p.name[lang]}</span>
                  <button
                    type="button"
                    onClick={() => onToggleCompare(p.id)}
                    aria-label={
                      lang === 'en'
                        ? `Remove ${p.name.en} from comparison`
                        : `তুলনা থেকে ${p.name.bn} সরান`
                    }
                    className="hover:text-[#202124] cursor-pointer"
                  >
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClearCompare}
                className="text-xs text-[#5F6368] hover:text-[#202124] px-2 py-1 cursor-pointer"
              >
                {lang === 'en' ? 'Clear' : 'মুছুন'}
              </button>
              <button
                type="button"
                disabled={comparedProducts.length < 2}
                onClick={() => setCompareModalOpen(true)}
                className="px-3.5 py-1.5 rounded-lg bg-[#1A73E8] hover:bg-[#1557B0] disabled:opacity-40 text-white text-xs font-medium cursor-pointer whitespace-nowrap"
              >
                {lang === 'en' ? 'Compare Side-by-Side' : 'পাশাপাশি তুলনা করুন'}
              </button>
            </div>
          </div>
        )}

        {/* Responsive Product Grid: 1 col @ 360-390px, 2 cols @ 768px, 4 cols @ 1280px */}
        {visibleProducts.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-serif text-xl font-semibold text-[#202124]">
              {UI_COPY.catalog.emptyTitle[lang]}
            </p>
            <p className="mt-2 text-sm text-[#5F6368]">{UI_COPY.catalog.emptyDesc[lang]}</p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 px-5 py-2.5 min-h-[42px] rounded-lg bg-[#1A73E8] hover:bg-[#1557B0] text-white text-sm font-medium transition-colors cursor-pointer"
            >
              {UI_COPY.catalog.resetFilters[lang]}
            </button>
          </div>
        ) : (
          <>
            <div className="mt-7 grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-5">
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  lang={lang}
                  product={product}
                  reviews={reviews}
                  initialWeight={25}
                  isWishlisted={wishlistIds.includes(product.id)}
                  isCompared={compareIds.includes(product.id)}
                  onToggleWishlist={onToggleWishlist}
                  onToggleCompare={onToggleCompare}
                  onOpenProduct={(slug) => onNavigate({ page: 'product', slug })}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>

            {mode === 'home' && filteredProducts.length > visibleProducts.length && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'shop' })}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[#1A73E8] bg-white hover:bg-[#E8F0FE] text-sm font-semibold text-[#202124] transition-colors cursor-pointer"
                >
                  <span>
                    {lang === 'en'
                      ? `View All ${filteredProducts.length} Varieties`
                      : `সব ${toLocaleDigits(filteredProducts.length, lang)}টি চাল দেখুন`}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#1A73E8]" aria-hidden="true" />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Side-by-Side Comparison Modal */}
      {compareModalOpen && comparedProducts.length >= 2 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'en' ? 'Compare Rice Varieties' : 'চালের তুলনামূলক তালিকা'}
        >
          <div
            className="fixed inset-0 bg-[#202124]/45 "
            onClick={() => setCompareModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-4xl bg-white rounded-xl border border-[#DADCE0] shadow-xl overflow-hidden max-h-[88vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#DADCE0]">
              <h3 className="font-serif text-xl font-semibold text-[#202124]">
                {lang === 'en' ? 'Compare Rice Varieties' : 'চালের তুলনামূলক তালিকা'}
              </h3>
              <button
                type="button"
                onClick={() => setCompareModalOpen(false)}
                aria-label={lang === 'en' ? 'Close comparison' : 'তুলনা বন্ধ করুন'}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5F6368] hover:bg-[#F0F4F9] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-x-auto p-6">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#DADCE0]">
                    <th className="py-3 pr-4 text-xs font-medium text-[#5F6368] w-36">
                      {lang === 'en' ? 'Specification' : 'বৈশিষ্ট্য'}
                    </th>
                    {comparedProducts.map((p) => (
                      <th key={p.id} className="py-3 px-4 font-semibold text-[#202124] min-w-[180px]">
                        <button
                          type="button"
                          onClick={() => {
                            setCompareModalOpen(false);
                            onNavigate({ page: 'product', slug: p.slug });
                          }}
                          className="text-left hover:text-[#1A73E8] hover:underline cursor-pointer"
                        >
                          {p.name[lang]}
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DADCE0] text-xs sm:text-sm">
                  <tr>
                    <td className="py-3 pr-4 text-[#5F6368]">
                      {lang === 'en' ? '25kg Pack / Rate' : '২৫ কেজি প্যাক / দর'}
                    </td>
                    {comparedProducts.map((p) => {
                      const pack25 = p.packs.find((pk) => pk.weightKg === 25) ?? p.packs[0];
                      return (
                        <td key={p.id} className="py-3 px-4 font-semibold text-[#202124] tabular-nums">
                          {formatBDT(pack25.priceBdt, lang)}{' '}
                          <span className="font-normal text-xs text-[#5F6368]">
                            ({formatBDT(Math.round(pack25.priceBdt / pack25.weightKg), lang)}
                            {UI_COPY.catalog.perKg[lang]})
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-[#5F6368]">{UI_COPY.detail.origin[lang]}</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3 px-4 text-[#202124]">
                        {p.origin[lang]}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-[#5F6368]">{UI_COPY.detail.fiber[lang]}</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3 px-4 text-[#202124]">
                        {p.fiberLevel[lang]}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-[#5F6368]">{UI_COPY.detail.waterRatio[lang]}</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3 px-4 text-[#202124]">
                        {p.waterRatio[lang]}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-[#5F6368]">{UI_COPY.detail.cookTime[lang]}</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3 px-4 text-[#202124]">
                        {p.cookTime[lang]}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-[#5F6368]">{UI_COPY.detail.bestFor[lang]}</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3 px-4 text-[#5F6368]">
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
                            onAddToCart(p, 25);
                            setCompareModalOpen(false);
                          }}
                          className="px-3.5 py-2 rounded-lg bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-medium cursor-pointer"
                        >
                          {UI_COPY.catalog.addToBag[lang]} ({toLocaleDigits(25, lang)}{' '}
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
