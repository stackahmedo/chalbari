import { Home, Package, Search, ShoppingBag, User } from 'lucide-react';
import { AppRoute, Lang } from '../types';
import { toLocaleDigits } from '../data/translations';

interface MobileBottomNavProps {
  lang: Lang;
  route: AppRoute;
  cartCount: number;
  onNavigate: (route: AppRoute) => void;
  onOpenCart: () => void;
  onOpenSearch: () => void;
}

export function MobileBottomNav({
  lang,
  route,
  cartCount,
  onNavigate,
  onOpenCart,
  onOpenSearch,
}: MobileBottomNavProps) {
  const itemClass = (active: boolean) =>
    `relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] py-1.5 px-1 text-[11px] font-medium transition-colors cursor-pointer ${
      active ? 'text-[#1E1916] font-semibold' : 'text-[#655A52]'
    }`;

  return (
    <nav
      aria-label={lang === 'en' ? 'Mobile navigation' : 'মোবাইল নেভিগেশন'}
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-t border-[#E5DDD0]"
    >
      <div className="grid grid-cols-5 items-center max-w-md mx-auto">
        <button
          type="button"
          onClick={() => onNavigate({ page: 'home' })}
          className={itemClass(route.page === 'home')}
        >
          <Home className="w-[18px] h-[18px]" strokeWidth={1.6} aria-hidden="true" />
          <span className="truncate">{lang === 'en' ? 'Home' : 'হোম'}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate({ page: 'shop' })}
          className={itemClass(route.page === 'shop' || route.page === 'product')}
        >
          <Package className="w-[18px] h-[18px]" strokeWidth={1.6} aria-hidden="true" />
          <span className="truncate">{lang === 'en' ? 'All Rice' : 'সকল চাল'}</span>
        </button>

        <button
          type="button"
          onClick={onOpenSearch}
          className={itemClass(false)}
        >
          <Search className="w-[18px] h-[18px]" strokeWidth={1.6} aria-hidden="true" />
          <span className="truncate">{lang === 'en' ? 'Search' : 'খুঁজুন'}</span>
        </button>

        <button
          type="button"
          onClick={onOpenCart}
          className={itemClass(false)}
        >
          <span className="relative inline-flex">
            <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.6} aria-hidden="true" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-[#3B281E] text-[#FAF7F2] text-[9px] font-semibold leading-none flex items-center justify-center tabular-nums">
                {toLocaleDigits(cartCount, lang)}
              </span>
            )}
          </span>
          <span className="truncate">{lang === 'en' ? 'Bag' : 'ব্যাগ'}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate({ page: 'account', tab: 'profile' })}
          className={itemClass(route.page === 'account')}
        >
          <User className="w-[18px] h-[18px]" strokeWidth={1.6} aria-hidden="true" />
          <span className="truncate">{lang === 'en' ? 'Profile' : 'প্রোফাইল'}</span>
        </button>
      </div>
    </nav>
  );
}
