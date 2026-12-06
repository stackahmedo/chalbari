import { memo, useState } from 'react';
import { Check, Heart, Plus, Scale } from 'lucide-react';
import { Lang, PackWeight, ProductReview, RiceProduct } from '../types';
import { formatBDT, toLocaleDigits, UI_COPY } from '../data/translations';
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
  const currentPerKg = Math.round(activePack.priceBdt / activePack.weightKg);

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

      {/* 1. Rice Name (immediately after aligned photo) */}
      <button
        type="button"
        onClick={() => onOpenProduct(product.slug)}
        className="mt-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:underline"
      >
        <h3 className="text-[13px] sm:text-[15px] font-semibold leading-snug text-[#12261B] group-hover:text-[#257D4C] transition-colors line-clamp-2 min-h-[2.3rem]">
          {product.name[lang]}
        </h3>
      </button>

      {/* 2. Pack Size Selector + 3. Pack Price + 4. প্রতি কেজি ৳… */}
      <div className="mt-2 pt-2 border-t border-[#E6F4EA] flex-1 flex flex-col justify-end">
        <div
          role="group"
          aria-label={
            lang === 'en'
              ? `Pack size for ${product.name.en}`
              : `${product.name.bn} প্যাক সাইজ`
          }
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
                    ? 'bg-white text-[#12261B] font-semibold shadow-xs ring-1 ring-[#257D4C]/40'
                    : 'text-[#4A6355] hover:text-[#12261B]'
                }`}
              >
                {toLocaleDigits(weight, lang)} {lang === 'en' ? 'kg' : 'কেজি'}
              </button>
            );
          })}
        </div>

        {/* Pack Price & প্রতি কেজি ৳… underneath */}
        <div className="mt-2.5">
          <div className="flex items-baseline justify-between gap-1">
            <p className="text-sm sm:text-base font-semibold text-[#12261B] tabular-nums truncate">
              {formatBDT(activePack.priceBdt, lang)}
              <span className="ml-1 text-[10px] sm:text-xs font-normal text-[#4A6355]">
                · {toLocaleDigits(activePack.weightKg, lang)} {lang === 'en' ? 'kg' : 'কেজি'}
              </span>
            </p>
            {(!product.inStock || product.stockSacks <= 0) && (
              <span className="text-[10px] sm:text-[11px] font-medium text-red-700 whitespace-nowrap shrink-0">
                {lang === 'en' ? 'Out' : 'শেষ'}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[11px] sm:text-xs font-medium text-[#257D4C] tabular-nums">
            {lang === 'en' ? 'Per kg ' : 'প্রতি কেজি '}
            {formatBDT(currentPerKg, lang)}
          </p>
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
