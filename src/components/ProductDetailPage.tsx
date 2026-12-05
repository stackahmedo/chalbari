import { FormEvent, useEffect, useState } from 'react';
import { ArrowLeft, Heart, Minus, Plus, ShoppingBag, Star } from 'lucide-react';
import { AppRoute, Lang, PackWeight, ProductReview, RiceProduct } from '../types';
import { formatBDT, formatWeight, toLocaleDigits, UI_COPY } from '../data/translations';
import { getReviewSummary } from '../utils/commerce';
import { ProductImage } from './ProductImage';
import { ProductCard } from './ProductCard';

interface ProductDetailPageProps {
  lang: Lang;
  product: RiceProduct;
  allProducts: RiceProduct[];
  reviews: ProductReview[];
  wishlistIds: string[];
  compareIds: string[];
  onToggleWishlist: (productId: string) => void;
  onToggleCompare: (productId: string) => void;
  onAddToCart: (product: RiceProduct, weightKg: PackWeight, qty: number) => void;
  onBuyNow: (product: RiceProduct, weightKg: PackWeight, qty: number) => void;
  onSubmitReview: (review: Omit<ProductReview, 'id' | 'createdAt' | 'verified'>) => void;
  onNavigate: (route: AppRoute) => void;
}

export function ProductDetailPage({
  lang,
  product,
  allProducts,
  reviews,
  wishlistIds,
  compareIds,
  onToggleWishlist,
  onToggleCompare,
  onAddToCart,
  onBuyNow,
  onSubmitReview,
  onNavigate,
}: ProductDetailPageProps) {
  const [weight, setWeight] = useState<PackWeight>(product.defaultWeight);
  const [quantity, setQuantity] = useState(1);

  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewLocation, setReviewLocation] = useState('Dhaka');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  useEffect(() => {
    setWeight(product.defaultWeight);
    setQuantity(1);
    setReviewSubmitted(false);
  }, [product.id, product.defaultWeight]);

  const activePack = product.packs.find((p) => p.weightKg === weight) ?? product.packs[0];
  const basePerKg = product.packs[0].priceBdt / product.packs[0].weightKg;
  const currentPerKg = Math.round(activePack.priceBdt / activePack.weightKg);
  const totalSaving = Math.max(0, Math.round((basePerKg - currentPerKg) * weight * quantity));

  const productReviews = reviews.filter((r) => r.productId === product.id);
  const summary = getReviewSummary(product.id, reviews);
  const isWishlisted = wishlistIds.includes(product.id);
  const available = product.inStock && product.stockSacks > 0;

  const related = allProducts
    .filter((p) => p.id !== product.id)
    .sort((a, b) => (a.category === product.category ? -1 : 1) - (b.category === product.category ? -1 : 1))
    .slice(0, 4);

  const handleReviewForm = (e: FormEvent) => {
    e.preventDefault();
    if (!reviewAuthor.trim() || reviewComment.trim().length < 5) return;
    onSubmitReview({
      productId: product.id,
      author: reviewAuthor.trim(),
      location: reviewLocation.trim() || 'Dhaka',
      rating: reviewRating,
      comment: reviewComment.trim(),
    });
    setReviewAuthor('');
    setReviewComment('');
    setReviewRating(5);
    setReviewSubmitted(true);
  };

  return (
    <div className="py-8 sm:py-12">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#5F6368] mb-6">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'shop' })}
            className="inline-flex items-center gap-1.5 hover:text-[#202124] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{lang === 'en' ? 'Back to Shop' : 'চাল সম্ভারে ফিরুন'}</span>
          </button>
          <span aria-hidden="true">/</span>
          <span>{UI_COPY.catalog.categories[product.category][lang]}</span>
          <span aria-hidden="true">/</span>
          <span className="text-[#202124] font-medium truncate">{product.name[lang]}</span>
        </nav>

        {/* Contiguous Two-Column PDP */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Sticky Left Gallery & Specs */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-6">
            <ProductImage
              src={product.image}
              alt={product.name[lang]}
              title={product.name[lang]}
              className="w-full aspect-[4/3] rounded-xl border border-[#DADCE0]"
              imgClassName={product.imagePositionClass ?? ''}
            />

            {/* Kitchen & Cooking Guide Card */}
            <div className="bg-white rounded-xl border border-[#DADCE0] p-6 space-y-4">
              <h2 className="text-sm font-semibold text-[#202124]">
                {UI_COPY.detail.cookingGuide[lang]}
              </h2>
              <dl className="grid grid-cols-3 gap-4 text-xs">
                <div>
                  <dt className="text-[#5F6368]">{UI_COPY.detail.waterRatio[lang]}</dt>
                  <dd className="mt-1 font-semibold text-[#202124]">{product.waterRatio[lang]}</dd>
                </div>
                <div>
                  <dt className="text-[#5F6368]">{UI_COPY.detail.soakTime[lang]}</dt>
                  <dd className="mt-1 font-semibold text-[#202124]">{product.soakTime[lang]}</dd>
                </div>
                <div>
                  <dt className="text-[#5F6368]">{UI_COPY.detail.cookTime[lang]}</dt>
                  <dd className="mt-1 font-semibold text-[#202124]">{product.cookTime[lang]}</dd>
                </div>
              </dl>
              <div className="pt-3 border-t border-[#DADCE0] space-y-2 text-xs leading-relaxed">
                <p className="text-[#5F6368]">
                  <span className="font-semibold text-[#202124]">
                    {UI_COPY.detail.bestFor[lang]}:{' '}
                  </span>
                  {product.bestFor[lang]}
                </p>
                <p className="text-[#1A73E8] bg-[#E8F0FE] rounded-lg px-3.5 py-2.5">
                  {product.cookingTip[lang]}
                </p>
              </div>
            </div>
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="lg:col-span-6 bg-white rounded-xl border border-[#DADCE0] p-6 sm:p-8 space-y-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5F6368]">
                <span>
                  {product.origin[lang]} · {product.harvestSeason[lang]} · {product.dietNote[lang]}
                </span>
                <span className="inline-flex items-center gap-1 text-[#202124] font-medium tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-[#C49A45] text-[#C49A45]" aria-hidden="true" />
                  {toLocaleDigits(summary.average, lang)} (
                  {toLocaleDigits(summary.count, lang)}{' '}
                  {lang === 'en' ? 'reviews' : 'রিভিউ'})
                </span>
              </div>

              <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#202124]">
                {product.name[lang]}
              </h1>
              <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#5F6368]">
                {product.description[lang]}
              </p>
            </div>

            {/* Price & Availability */}
            <div className="py-5 border-t border-b border-[#DADCE0] flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <span className="text-3xl font-semibold text-[#202124] tabular-nums">
                  {formatBDT(activePack.priceBdt * quantity, lang)}
                </span>
                <span className="ml-2.5 text-sm text-[#5F6368] tabular-nums">
                  {formatBDT(currentPerKg, lang)}
                  {UI_COPY.catalog.perKg[lang]}
                </span>
                {totalSaving > 0 && (
                  <p className="mt-1 text-xs font-medium text-[#C49A45] tabular-nums">
                    {UI_COPY.detail.bulkSavings[lang]}: {formatBDT(totalSaving, lang)}
                  </p>
                )}
              </div>

              <div className="text-right text-xs">
                {available ? (
                  <span className="font-medium text-[#1A73E8] tabular-nums">
                    {lang === 'en'
                      ? `In Stock · ${product.stockSacks} sacks ready`
                      : `স্টকে আছে · ${toLocaleDigits(product.stockSacks, lang)} বস্তা`}
                  </span>
                ) : (
                  <span className="font-medium text-red-700">
                    {lang === 'en' ? 'Currently Out of Stock' : 'বর্তমানে স্টক শেষ'}
                  </span>
                )}
              </div>
            </div>

            {/* Pack Size & Quantity */}
            <div className="space-y-4">
              <div>
                <span className="block text-xs font-medium text-[#5F6368] mb-2">
                  {UI_COPY.detail.selectPack[lang]}
                </span>
                <div className="grid grid-cols-3 gap-2.5">
                  {product.packs.map((pk) => {
                    const selected = activePack.weightKg === pk.weightKg;
                    return (
                      <button
                        key={pk.weightKg}
                        type="button"
                        onClick={() => setWeight(pk.weightKg)}
                        aria-pressed={selected}
                        className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#E8F0FE]/60 border-[#1A73E8] ring-1 ring-[#1A73E8]'
                            : 'bg-[#F8F9FA] border-[#DADCE0] hover:border-[#1A73E8]/40'
                        }`}
                      >
                        <p className="text-sm font-semibold text-[#202124] tabular-nums">
                          {formatWeight(pk.weightKg, lang)}
                        </p>
                        <p className="mt-0.5 text-xs text-[#5F6368] tabular-nums">
                          {formatBDT(pk.priceBdt, lang)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center border border-[#DADCE0] rounded-lg bg-[#F8F9FA]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-11 h-11 flex items-center justify-center text-[#202124] hover:bg-[#F0F4F9] rounded-l-lg cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold tabular-nums">
                    {toLocaleDigits(quantity, lang)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    aria-label="Increase quantity"
                    className="w-11 h-11 flex items-center justify-center text-[#202124] hover:bg-[#F0F4F9] rounded-r-lg cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!available}
                  onClick={() => onAddToCart(product, weight, quantity)}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 min-h-[44px] rounded-lg bg-[#1A73E8] hover:bg-[#1557B0] disabled:opacity-45 text-white text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{UI_COPY.catalog.addToBag[lang]}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  aria-label="Toggle wishlist"
                  aria-pressed={isWishlisted}
                  className={`w-11 h-11 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                    isWishlisted
                      ? 'border-[#C49A45] text-[#C49A45] bg-[#F8F9FA]'
                      : 'border-[#DADCE0] text-[#5F6368] hover:text-[#202124]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>

              <button
                type="button"
                disabled={!available}
                onClick={() => onBuyNow(product, weight, quantity)}
                className="w-full py-3 px-5 min-h-[44px] rounded-lg border border-[#202124] hover:bg-[#202124] hover:text-white disabled:opacity-45 text-[#202124] text-sm font-medium transition-colors cursor-pointer"
              >
                {lang === 'en' ? 'Buy Now — Go to Checkout' : 'এখনই কিনুন — চেকআউটে যান'}
              </button>
            </div>

            {/* Grain Metadata Table */}
            <dl className="grid grid-cols-2 gap-4 pt-5 border-t border-[#DADCE0] text-sm">
              <div>
                <dt className="text-xs text-[#5F6368]">{UI_COPY.detail.grainType[lang]}</dt>
                <dd className="mt-0.5 font-medium text-[#202124]">{product.grainType[lang]}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5F6368]">{UI_COPY.detail.fiber[lang]}</dt>
                <dd className="mt-0.5 font-medium text-[#202124]">{product.fiberLevel[lang]}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5F6368]">
                  {lang === 'en' ? 'Dhaka Dispatch' : 'ঢাকা ডেলিভারি'}
                </dt>
                <dd className="mt-0.5 font-medium text-[#202124]">
                  {lang === 'en' ? 'Same-day · Free ৳2,500+' : 'একই দিনে · ৳২,৫০০+ ফ্রি'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#5F6368]">
                  {lang === 'en' ? 'Wholesale Orders' : 'পাইকারি অর্ডার'}
                </dt>
                <dd className="mt-0.5">
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'wholesale' })}
                    className="font-medium text-[#1A73E8] hover:underline cursor-pointer"
                  >
                    {lang === 'en' ? '50kg+ Bulk Rates →' : '৫০ কেজি+ পাইকারি দর →'}
                  </button>
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Customer Reviews Section */}
        <section className="mt-14 pt-12 border-t border-[#DADCE0]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-5">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#202124]">
                  {lang === 'en' ? 'Customer Reviews' : 'ক্রেতাদের মতামত'}
                </h2>
                <p className="mt-1 text-sm text-[#5F6368] tabular-nums">
                  {toLocaleDigits(summary.average, lang)} / 5 ·{' '}
                  {toLocaleDigits(productReviews.length, lang)}{' '}
                  {lang === 'en' ? 'verified reviews' : 'যাচাইকৃত রিভিউ'}
                </p>
              </div>

              {productReviews.length === 0 ? (
                <p className="text-sm text-[#5F6368] py-6">
                  {lang === 'en'
                    ? 'Be the first household to share cooking feedback on this variety.'
                    : 'এই চাল সম্পর্কে প্রথম রিভিউ দিন।'}
                </p>
              ) : (
                <div className="space-y-4">
                  {productReviews.map((rev) => (
                    <article
                      key={rev.id}
                      className="bg-white rounded-xl border border-[#DADCE0] p-5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[#202124]">{rev.author}</p>
                          <p className="text-xs text-[#5F6368]">
                            {rev.location}
                            {rev.verified && (
                              <>
                                {' '}
                                · {lang === 'en' ? 'Verified Buyer' : 'নিশ্চিত ক্রেতা'}
                              </>
                            )}
                          </p>
                        </div>
                        <div className="flex items-center gap-0.5 text-[#C49A45]">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3.5 h-3.5 ${
                                i < rev.rating ? 'fill-current' : 'text-[#DADCE0]'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-[#202124]">{rev.comment}</p>
                    </article>
                  ))}
                </div>
              )}
            </div>

            {/* Write a Review Form */}
            <form
              onSubmit={handleReviewForm}
              className="lg:col-span-5 bg-white rounded-xl border border-[#DADCE0] p-6 space-y-4 self-start"
            >
              <h3 className="text-base font-semibold text-[#202124]">
                {lang === 'en' ? 'Write a Review' : 'আপনার মতামত লিখুন'}
              </h3>

              {reviewSubmitted && (
                <p className="text-xs font-medium text-[#1A73E8] bg-[#E8F0FE] px-3.5 py-2.5 rounded-lg">
                  {lang === 'en'
                    ? 'Thank you — your review is now live.'
                    : 'ধন্যবাদ — আপনার রিভিউ প্রকাশিত হয়েছে।'}
                </p>
              )}

              <div>
                <span className="block text-xs text-[#5F6368] mb-1.5">
                  {lang === 'en' ? 'Rating' : 'রেটিং'}
                </span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= reviewRating
                            ? 'fill-[#C49A45] text-[#C49A45]'
                            : 'text-[#DADCE0]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="rev-name" className="block text-xs text-[#5F6368] mb-1">
                    {lang === 'en' ? 'Your Name' : 'আপনার নাম'}
                  </label>
                  <input
                    id="rev-name"
                    type="text"
                    required
                    value={reviewAuthor}
                    onChange={(e) => setReviewAuthor(e.target.value)}
                    placeholder={lang === 'en' ? 'e.g. Nusrat Jahan' : 'যেমন: নুসরাত জাহান'}
                    className="w-full px-3 py-2 text-sm bg-[#F8F9FA] border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>
                <div>
                  <label htmlFor="rev-loc" className="block text-xs text-[#5F6368] mb-1">
                    {lang === 'en' ? 'Area / City' : 'এলাকা / শহর'}
                  </label>
                  <input
                    id="rev-loc"
                    type="text"
                    value={reviewLocation}
                    onChange={(e) => setReviewLocation(e.target.value)}
                    placeholder="Dhanmondi, Dhaka"
                    className="w-full px-3 py-2 text-sm bg-[#F8F9FA] border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="rev-comment" className="block text-xs text-[#5F6368] mb-1">
                  {lang === 'en' ? 'Cooking & Taste Notes' : 'ভাত ও স্বাদ সম্পর্কে মতামত'}
                </label>
                <textarea
                  id="rev-comment"
                  rows={3}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder={
                    lang === 'en'
                      ? 'How did the grains cook? Texture, aroma, delivery...'
                      : 'চালটি রান্নায় কেমন হলো? স্বাদ ও ডেলিভারি অভিজ্ঞতা লিখুন...'
                  }
                  className="w-full px-3 py-2 text-sm bg-[#F8F9FA] border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 min-h-[42px] rounded-lg bg-[#1A73E8] hover:bg-[#1557B0] text-white text-sm font-medium transition-colors cursor-pointer"
              >
                {lang === 'en' ? 'Submit Review' : 'রিভিউ জমা দিন'}
              </button>
            </form>
          </div>
        </section>

        {/* Related Varieties — 4 Cards in One Row */}
        <section className="mt-14 pt-12 border-t border-[#DADCE0]">
          <h2 className="font-serif text-2xl font-semibold text-[#202124] mb-6">
            {lang === 'en' ? 'More From the Harvest' : 'আরও বাছাইকৃত চাল'}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                lang={lang}
                product={item}
                reviews={reviews}
                isWishlisted={wishlistIds.includes(item.id)}
                isCompared={compareIds.includes(item.id)}
                onToggleWishlist={onToggleWishlist}
                onToggleCompare={onToggleCompare}
                onOpenProduct={(slug) => onNavigate({ page: 'product', slug })}
                onAddToCart={(p, w) => onAddToCart(p, w, 1)}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
