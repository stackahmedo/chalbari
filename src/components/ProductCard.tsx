import { memo, useState } from 'react';
import { Check, Heart, Plus, Scale, Star } from 'lucide-react';
import { Lang, PackWeight, ProductReview, RiceProduct } from '../types';
import { formatBDT, toLocaleDigits, UI_COPY } from '../data/translations';
import { getReviewSummary } from '../utils/commerce';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  lang: Lang;
  product: RiceProduct;
  reviews: ProductReview[];
  isWishlisted: boolean;
  isCompared: boolean;
  onToggleWishlist: (productId: string) => void;
  onToggleCompare: (productId: string) => void;
  onOpenProduct: (slug: string) => void;
  onAddToCart: (product: RiceProduct, weightKg: PackWeight) => void;
}

export const ProductCard = memo(function ProductCard({
  lang,
  product,
  reviews,
  isWishlisted,
  isCompared,
  onToggleWishlist,
  onToggleCompare,
  onOpenProduct,
  onAddToCart,
}: ProductCardProps) {
  const [activeWeight, setActiveWeight] = useState<PackWeight>(product.defaultWeight);
  const [justAdded, setJustAdded] = useState(false);

  const activePack =
    product.packs.find((p) => p.weightKg === activeWeight) ?? product.packs[0];
  const basePerKg = product.packs[0].priceBdt / product.packs[0].weightKg;
  const currentPerKg = Math.round(activePack.priceBdt / activePack.weightKg);
  const perKgSaving = Math.max(0, Math.round(basePerKg - currentPerKg));
  const reviewStats = getReviewSummary(product.id, reviews);

  const handleQuickAdd = () => {
    if (!product.inStock || product.stockSacks <= 0) return;
    onAddToCart(product, activeWeight);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <article className="group flex flex-col bg-white rounded-xl border border-[#CCE5D4] p-2.5 sm:p-3.5 transition-transform duration-200 ease-out hover:-translate-y-0.5 min-w-0">
      {/* Studio Image + Minimal Action Affordances */}
      <div className="relative">
        <button
          type="button"
          onClick={() => onOpenProduct(product.slug)}
          className="block w-full text-left rounded-lg overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#257D4C]"
        >
          <ProductImage
            src={product.image}
            alt={product.name[lang]}
            title={product.name[lang]}
            className="w-full aspect-[4/3] rounded-lg"
            imgClassName={`transition-transform duration-300 ease-out group-hover:scale-[1.03] ${
              product.imagePositionClass ?? ''
            }`}
          />
        </button>

        {/* Quiet Top-Right Wishlist & Compare Buttons */}
        <div className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 flex items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={() => onToggleCompare(product.id)}
            aria-label={lang === 'en' ? 'Compare rice' : 'তুলনা করুন'}
            aria-pressed={isCompared}
            title={lang === 'en' ? 'Compare' : 'তুলনা'}
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center border transition-colors cursor-pointer ${
              isCompared
                ? 'bg-[#257D4C] text-white border-[#257D4C]'
                : 'bg-white/90 text-[#4A6355] border-[#CCE5D4] hover:text-[#12261B]'
            }`}
          >
            <Scale className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onToggleWishlist(product.id)}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            aria-pressed={isWishlisted}
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center border transition-colors cursor-pointer ${
              isWishlisted
                ? 'bg-white text-[#9A6B2F] border-[#9A6B2F]/40'
                : 'bg-white/90 text-[#4A6355] border-[#CCE5D4] hover:text-[#12261B]'
            }`}
          >
            <Heart className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Unboxed Origin & Rating Metadata */}
      <div className="mt-2.5 sm:mt-3 flex items-center justify-between gap-1.5 text-[10px] sm:text-[11px] text-[#4A6355]">
        <span className="truncate">
          {product.origin[lang]}
          <span className="hidden sm:inline">
            {' '}
            · {product.dietNote[lang].split('·')[0].trim()}
          </span>
        </span>
        <span className="inline-flex items-center gap-0.5 sm:gap-1 shrink-0 tabular-nums text-[#12261B]">
          <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-[#9A6B2F] text-[#9A6B2F]" aria-hidden="true" />
          <span>{toLocaleDigits(reviewStats.average, lang)}</span>
        </span>
      </div>

      {/* Title & Compact Tagline */}
      <button
        type="button"
        onClick={() => onOpenProduct(product.slug)}
        className="mt-1 text-left cursor-pointer focus-visible:outline-none focus-visible:underline"
      >
        <h3 className="text-[13px] sm:text-[15px] font-semibold leading-snug text-[#12261B] group-hover:text-[#257D4C] transition-colors line-clamp-2 sm:line-clamp-1 min-h-[2.3rem] sm:min-h-0">
          {product.name[lang]}
        </h3>
      </button>
      <p className="hidden sm:line-clamp-2 mt-1 text-xs leading-relaxed text-[#4A6355] sm:min-h-[2.25rem]">
        {product.tagline[lang]}
      </p>

      {/* On-Card Pack-Size Selector */}
      <div className="mt-2.5 sm:mt-3 pt-2.5 sm:pt-3 border-t border-[#CCE5D4] flex-1 flex flex-col justify-end">
        <div
          role="group"
          aria-label={`Pack size for ${product.name[lang]}`}
          className="grid grid-cols-3 gap-0.5 sm:gap-1 p-0.5 rounded-lg bg-[#E6F4EA]"
        >
          {product.packs.map((pack) => {
            const weight = pack.weightKg;
            const isSelected = activePack.weightKg === weight;
            return (
              <button
                key={weight}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setActiveWeight(weight)}
                className={`py-1 px-0.5 sm:px-1.5 text-[10px] sm:text-[11px] font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                  isSelected
                    ? 'bg-white text-[#12261B] shadow-xs'
                    : 'text-[#4A6355] hover:text-[#12261B]'
                }`}
              >
                {toLocaleDigits(weight, lang)}
                {lang === 'en' ? 'kg' : 'কেজি'}
              </button>
            );
          })}
        </div>

        {/* Price Baseline */}
        <div className="mt-2.5 sm:mt-3 flex items-baseline justify-between gap-1">
          <div className="min-w-0 truncate">
            <span className="text-sm sm:text-base font-semibold text-[#12261B] tabular-nums">
              {formatBDT(activePack.priceBdt, lang)}
            </span>
            <span className="ml-1 sm:ml-1.5 text-[10px] sm:text-[11px] text-[#4A6355] tabular-nums">
              {formatBDT(currentPerKg, lang)}
              {UI_COPY.catalog.perKg[lang]}
            </span>
          </div>

          {!product.inStock || product.stockSacks <= 0 ? (
            <span className="text-[10px] sm:text-[11px] font-medium text-red-700 whitespace-nowrap shrink-0">
              {lang === 'en' ? 'Out' : 'শেষ'}
            </span>
          ) : perKgSaving > 0 ? (
            <span className="hidden sm:inline text-[11px] font-medium text-[#9A6B2F] tabular-nums whitespace-nowrap shrink-0">
              -{formatBDT(perKgSaving, lang)}
              {UI_COPY.catalog.perKg[lang]}
            </span>
          ) : null}
        </div>

        {/* Direct Add to Bag */}
        <button
          type="button"
          disabled={!product.inStock || product.stockSacks <= 0}
          onClick={handleQuickAdd}
          className={`mt-2.5 sm:mt-3 w-full inline-flex items-center justify-center gap-1 sm:gap-1.5 py-2 px-2 sm:px-3 min-h-[36px] sm:min-h-[38px] rounded-lg text-[11px] sm:text-xs font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
            justAdded
              ? 'bg-[#DFF2E5] text-[#257D4C] border border-[#257D4C]/30'
              : 'bg-[#257D4C] hover:bg-[#1D663D] text-white'
          }`}
        >
          {justAdded ? (
            <>
              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{UI_COPY.catalog.added[lang]}</span>
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{UI_COPY.catalog.addToBag[lang]}</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
});
