import { useState } from 'react';
import { Check, Heart, Plus, Scale, Star } from 'lucide-react';
import { Lang, PackWeight, ProductReview, RiceProduct } from '../types';
import { formatBDT, toLocaleDigits, UI_COPY } from '../data/translations';
import { getReviewSummary } from '../utils/commerce';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  lang: Lang;
  product: RiceProduct;
  reviews: ProductReview[];
  initialWeight?: PackWeight;
  isWishlisted: boolean;
  isCompared: boolean;
  onToggleWishlist: (productId: string) => void;
  onToggleCompare: (productId: string) => void;
  onOpenProduct: (slug: string) => void;
  onAddToCart: (product: RiceProduct, weightKg: PackWeight) => void;
}

export function ProductCard({
  lang,
  product,
  reviews,
  initialWeight = 25,
  isWishlisted,
  isCompared,
  onToggleWishlist,
  onToggleCompare,
  onOpenProduct,
  onAddToCart,
}: ProductCardProps) {
  const defaultPack =
    product.packs.find((p) => p.weightKg === initialWeight) ??
    product.packs[product.packs.length - 1] ??
    product.packs[0];

  const [activeWeight, setActiveWeight] = useState<PackWeight>(defaultPack.weightKg);
  const [justAdded, setJustAdded] = useState(false);

  const activePack =
    product.packs.find((p) => p.weightKg === activeWeight) ?? product.packs[0];
  const smallestPack = product.packs.reduce(
    (min, p) => (p.weightKg < min.weightKg ? p : min),
    product.packs[0]
  );
  const basePerKg = smallestPack.priceBdt / smallestPack.weightKg;
  const currentPerKg = Math.round(activePack.priceBdt / activePack.weightKg);
  const perKgSaving =
    activePack.weightKg > smallestPack.weightKg
      ? Math.max(0, Math.round(basePerKg - currentPerKg))
      : 0;

  const reviewStats = getReviewSummary(product.id, reviews);
  const isAvailable = product.inStock && product.stockSacks > 0;
  const cookingCue = product.waterRatio[lang].replace(/\s*\([^)]*\)\s*/g, '').trim();
  const isPremiumVariety =
    product.category === 'chinigura' ||
    product.category === 'basmati' ||
    product.category === 'katari' ||
    product.category === 'black';

  const handleQuickAdd = () => {
    if (!isAvailable) return;
    onAddToCart(product, activePack.weightKg);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <article className="group flex flex-col bg-[#FFFFFF] rounded-xl border border-[#DADCE0] p-2.5 sm:p-4 transition-colors duration-150 hover:border-[#BDC1C6] min-w-0">
      {/* 1. Product Photo */}
      <div className="relative">
        <button
          type="button"
          onClick={() => onOpenProduct(product.slug)}
          aria-label={
            lang === 'en'
              ? `View details for ${product.name.en}`
              : `${product.name.bn} বিস্তারিত দেখুন`
          }
          className="block w-full text-left rounded-lg overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
        >
          <ProductImage
            src={product.image}
            alt={product.name[lang]}
            title={product.name[lang]}
            lang={lang}
            className="w-full aspect-[4/3] rounded-lg"
            imgClassName="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        </button>

        {/* Subtle Gold Premium Indicator (no decorative green) */}
        {isPremiumVariety && (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#FDF8EC] border border-[#C49A45]/45 text-[10px] font-semibold text-[#8A6820]">
            {lang === 'en' ? 'Heritage' : 'বিশেষ জাত'}
          </span>
        )}

        {/* Quiet Top-Right Compare & Wishlist Controls */}
        <div className="absolute top-2 right-2 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onToggleCompare(product.id)}
            aria-label={
              lang === 'en'
                ? isCompared
                  ? `Remove ${product.name.en} from comparison`
                  : `Compare ${product.name.en}`
                : isCompared
                ? `${product.name.bn} তুলনা থেকে সরান`
                : `${product.name.bn} তুলনা করুন`
            }
            aria-pressed={isCompared}
            title={lang === 'en' ? 'Compare' : 'তুলনা'}
            className={`w-9 h-9 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
              isCompared
                ? 'bg-[#E8F0FE] text-[#174EA6] border-[#1A73E8]'
                : 'bg-white text-[#5F6368] border-[#DADCE0] hover:text-[#202124]'
            }`}
          >
            <Scale className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onToggleWishlist(product.id)}
            aria-label={
              lang === 'en'
                ? isWishlisted
                  ? `Remove ${product.name.en} from wishlist`
                  : `Save ${product.name.en} to wishlist`
                : isWishlisted
                ? `${product.name.bn} পছন্দতালিকা থেকে সরান`
                : `${product.name.bn} পছন্দতালিকায় রাখুন`
            }
            aria-pressed={isWishlisted}
            className={`w-9 h-9 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
              isWishlisted
                ? 'bg-[#FCE8E6] text-[#C5221F] border-[#EA4335]/40'
                : 'bg-white text-[#5F6368] border-[#DADCE0] hover:text-[#202124]'
            }`}
          >
            <Heart
              className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* 2. Bengali Product Name */}
      <button
        type="button"
        onClick={() => onOpenProduct(product.slug)}
        className="mt-2.5 sm:mt-3 text-left cursor-pointer focus-visible:outline-none focus-visible:underline"
      >
        <h3 className="text-[13px] sm:text-base font-semibold leading-snug text-[#202124] group-hover:text-[#1A73E8] transition-colors line-clamp-2 min-h-[2.3rem] sm:min-h-0">
          {product.name[lang]}
        </h3>
      </button>

      {/* 3. Origin & One Useful Cooking Characteristic (+ Genuine Rating if available) */}
      <div className="mt-1 sm:mt-1.5 flex items-center justify-between gap-1.5 text-[11px] sm:text-xs text-[#5F6368]">
        <p className="truncate">
          <span className="font-medium text-[#5F6368]">{product.origin[lang]}</span>
          <span className="hidden sm:inline">
            <span aria-hidden="true"> · </span>
            {lang === 'en' ? `Water ${cookingCue}` : `পানি ${cookingCue}`}
          </span>
        </p>

        {reviewStats.count > 0 && (
          <span
            className="inline-flex items-center gap-1 shrink-0 tabular-nums text-[#202124] font-medium"
            aria-label={
              lang === 'en'
                ? `Rated ${reviewStats.average} out of 5 from ${reviewStats.count} reviews`
                : `${toLocaleDigits(reviewStats.count, lang)}টি রিভিউতে রেটিং ${toLocaleDigits(reviewStats.average, lang)}`
            }
          >
            <Star
              className="w-3 h-3 fill-[#C49A45] text-[#C49A45]"
              aria-hidden="true"
            />
            <span>{toLocaleDigits(reviewStats.average, lang)}</span>
            <span className="text-[#5F6368]">
              ({toLocaleDigits(reviewStats.count, lang)})
            </span>
          </span>
        )}
      </div>

      {/* 4. Pack Selector */}
      <div className="mt-2.5 sm:mt-3.5 pt-2.5 sm:pt-3 border-t border-[#F0F4F9] flex-1 flex flex-col justify-end">
        <div
          role="group"
          aria-label={
            lang === 'en'
              ? `Pack size for ${product.name.en}`
              : `${product.name.bn} প্যাকেটের ওজন`
          }
          className="grid grid-cols-3 gap-1 sm:gap-1.5"
        >
          {product.packs.map((pack) => {
            const isSelected = activePack.weightKg === pack.weightKg;
            const packLabel =
              lang === 'en'
                ? `${pack.weightKg} kg`
                : `${toLocaleDigits(pack.weightKg, lang)} কেজি`;

            return (
              <button
                key={pack.weightKg}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setActiveWeight(pack.weightKg)}
                className={`inline-flex items-center justify-center gap-0.5 sm:gap-1 py-1 sm:py-1.5 px-1 sm:px-1.5 text-[10px] sm:text-xs rounded-lg transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                  isSelected
                    ? 'border-2 border-[#1A73E8] bg-[#E8F0FE] text-[#174EA6] font-semibold'
                    : 'border border-[#DADCE0] bg-white text-[#5F6368] hover:border-[#1A73E8]/50 hover:text-[#202124] font-medium'
                }`}
              >
                {isSelected && (
                  <Check
                    className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0 text-[#1A73E8]"
                    strokeWidth={2.5}
                    aria-hidden="true"
                  />
                )}
                <span>{packLabel}</span>
              </button>
            );
          })}
        </div>

        {/* 5. Price: Total + Selected Pack Weight, and Unit Price immediately beneath */}
        <div className="mt-2.5 sm:mt-3">
          <div className="flex items-baseline justify-between gap-1">
            <p className="text-[13px] sm:text-base font-semibold text-[#202124] tabular-nums truncate">
              {formatBDT(activePack.priceBdt, lang)}
              <span className="font-normal text-[10px] sm:text-[13px] text-[#5F6368]">
                {' '}
                · {toLocaleDigits(activePack.weightKg, lang)}{' '}
                {lang === 'en' ? 'kg' : 'কেজি'}
                <span className="hidden sm:inline">{lang === 'en' ? ' pack' : ' প্যাক'}</span>
              </span>
            </p>
            {!isAvailable && (
              <span className="text-[10px] sm:text-xs font-medium text-[#C5221F] whitespace-nowrap shrink-0">
                {lang === 'en' ? 'Out' : 'শেষ'}
              </span>
            )}
          </div>

          <div className="mt-0.5 flex items-baseline justify-between gap-1 text-[11px] sm:text-xs tabular-nums">
            <p className="font-medium text-[#5F6368]">
              {formatBDT(currentPerKg, lang)} / {lang === 'en' ? 'kg' : 'কেজি'}
            </p>
            {isAvailable && perKgSaving > 0 && (
              <p className="hidden sm:inline-flex px-1.5 py-0.5 rounded bg-[#FCE8E6] text-[10px] font-semibold text-[#C5221F] whitespace-nowrap">
                {lang === 'en'
                  ? `Save ${formatBDT(perKgSaving, lang)}/kg`
                  : `কেজিতে ${formatBDT(perKgSaving, lang)} সাশ্রয়`}
              </p>
            )}
          </div>
        </div>

        {/* 6. Material 3 Primary Purchase Action */}
        <button
          type="button"
          disabled={!isAvailable}
          onClick={handleQuickAdd}
          className={`mt-2.5 sm:mt-3.5 w-full inline-flex items-center justify-center gap-1 sm:gap-1.5 py-2.5 px-2 sm:px-3 min-h-[44px] rounded-lg text-[11px] sm:text-[13px] font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
            justAdded
              ? 'bg-[#E8F0FE] text-[#174EA6] border border-[#1A73E8]/40'
              : 'bg-[#1A73E8] hover:bg-[#1557B0] text-white'
          }`}
        >
          {justAdded ? (
            <>
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{UI_COPY.catalog.added[lang]}</span>
            </>
          ) : (
            <>
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{UI_COPY.catalog.addToBag[lang]}</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
