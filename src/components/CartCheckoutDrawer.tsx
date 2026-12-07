import { useEffect } from 'react';
import { ArrowRight, Minus, Plus, Trash2, X } from 'lucide-react';
import { AppRoute, CartItem, Lang, RiceProduct } from '../types';
import { FREE_DELIVERY_THRESHOLD_BDT, SAIDPUR_DELIVERY_FEE_BDT } from '../data/products';
import { formatBDT, formatWeight, toLocaleDigits, UI_COPY } from '../data/translations';
import { ProductImage } from './ProductImage';

interface CartCheckoutDrawerProps {
  lang: Lang;
  isOpen: boolean;
  items: CartItem[];
  products: RiceProduct[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onProceedToCheckout: () => void;
  onNavigate: (route: AppRoute) => void;
}

export function CartCheckoutDrawer({
  lang,
  isOpen,
  items,
  products,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onProceedToCheckout,
  onNavigate,
}: CartCheckoutDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPriceBdt * item.quantity, 0);
  const isFreeLocal = subtotal >= FREE_DELIVERY_THRESHOLD_BDT;
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD_BDT - subtotal);
  const freeProgress = Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD_BDT) * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={UI_COPY.cart.title[lang]}
    >
      <div className="fixed inset-0 bg-[#12261B]/40 backdrop-blur-[2px]" onClick={onClose} />

      <div className="relative z-10 w-full max-w-md bg-[#F3FAF5] h-full flex flex-col border-l border-[#CCE5D4] shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-[#CCE5D4]">
          <h2 className="font-serif text-xl font-semibold text-[#12261B]">
            {UI_COPY.cart.title[lang]}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#4A6355] hover:text-[#12261B] hover:bg-[#E6F4EA] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
            <p className="font-serif text-xl font-semibold text-[#12261B]">
              {UI_COPY.cart.emptyTitle[lang]}
            </p>
            <p className="mt-2 text-sm text-[#4A6355]">{UI_COPY.cart.emptyDesc[lang]}</p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate({ page: 'shop' });
              }}
              className="mt-6 px-5 py-2.5 min-h-[42px] rounded-lg bg-[#257D4C] hover:bg-[#1D663D] text-white text-sm font-medium cursor-pointer"
            >
              {UI_COPY.cart.browseBtn[lang]}
            </button>
          </div>
        ) : (
          <>
            <div className="px-6 py-3.5 bg-white border-b border-[#CCE5D4]">
              <p className="text-xs font-medium text-[#12261B]">
                {isFreeLocal
                  ? UI_COPY.cart.freeDeliveryUnlocked[lang]
                  : UI_COPY.cart.freeDeliveryRemaining[lang].replace(
                      '{amount}',
                      formatBDT(remainingForFree, lang)
                    )}
              </p>
              <div className="mt-2 h-1.5 w-full rounded-full bg-[#E6F4EA] overflow-hidden">
                <div
                  className="h-full bg-[#257D4C] transition-transform duration-300 origin-left"
                  style={{ transform: `scaleX(${freeProgress / 100})` }}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-3.5">
              {items.map((item) => {
                const product = products.find((p) => p.id === item.productId);
                if (!product) return null;
                return (
                  <div
                    key={item.key}
                    className="flex gap-3.5 bg-white rounded-xl border border-[#CCE5D4] p-3.5"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigate({ page: 'product', slug: product.slug });
                      }}
                      className="shrink-0 cursor-pointer"
                    >
                      <ProductImage
                        src={product.image}
                        alt={product.name[lang]}
                        title={product.name[lang]}
                        className="w-18 h-18 rounded-lg"
                        imgClassName={product.imagePositionClass ?? ''}
                      />
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[#12261B] truncate">
                          {product.name[lang]}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`Remove ${product.name[lang]}`}
                          className="p-1 text-[#4A6355] hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="mt-0.5 text-xs text-[#4A6355] tabular-nums">
                        {formatWeight(item.weightKg, lang)}
                      </p>

                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#CCE5D4] rounded-md bg-[#F3FAF5]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, -1)}
                            aria-label="Decrease quantity"
                            className="w-7 h-7 flex items-center justify-center text-[#12261B] hover:bg-[#E6F4EA] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-semibold tabular-nums">
                            {toLocaleDigits(item.quantity, lang)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, 1)}
                            aria-label="Increase quantity"
                            className="w-7 h-7 flex items-center justify-center text-[#12261B] hover:bg-[#E6F4EA] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold text-[#12261B] tabular-nums">
                          {formatBDT(item.unitPriceBdt * item.quantity, lang)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-white border-t border-[#CCE5D4] px-6 py-5 space-y-2.5">
              <div className="flex items-center justify-between text-sm text-[#4A6355]">
                <span>{UI_COPY.cart.subtotal[lang]}</span>
                <span className="font-medium text-[#12261B] tabular-nums">
                  {formatBDT(subtotal, lang)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-[#4A6355]">
                <span>
                  {UI_COPY.cart.delivery[lang]} ({UI_COPY.cart.dhakaZone[lang]})
                </span>
                <span className="tabular-nums">
                  {isFreeLocal
                    ? UI_COPY.cart.free[lang]
                    : formatBDT(SAIDPUR_DELIVERY_FEE_BDT, lang)}
                </span>
              </div>
              <div className="pt-2.5 border-t border-[#CCE5D4] flex items-center justify-between">
                <span className="text-sm font-semibold text-[#12261B]">
                  {UI_COPY.cart.total[lang]}
                </span>
                <span className="text-xl font-semibold text-[#12261B] tabular-nums">
                  {formatBDT(subtotal + (isFreeLocal ? 0 : SAIDPUR_DELIVERY_FEE_BDT), lang)}
                </span>
              </div>

              <p className="text-[11px] text-[#4A6355]">
                {lang === 'en'
                  ? 'Apply promo codes (CHALBARI10, FIBER150) at checkout.'
                  : 'চেকআউটে প্রোমো কোড (CHALBARI10, FIBER150) ব্যবহার করতে পারবেন।'}
              </p>

              <button
                type="button"
                onClick={onProceedToCheckout}
                className="mt-1 w-full inline-flex items-center justify-center gap-2 py-3 px-5 min-h-[46px] rounded-lg bg-[#257D4C] hover:bg-[#1D663D] text-white text-sm font-medium transition-colors cursor-pointer"
              >
                <span>{UI_COPY.cart.proceedCheckout[lang]}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
