import { FormEvent, useState } from 'react';
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { AppRoute, Lang } from '../types';
import { toLocaleDigits, UI_COPY } from '../data/translations';

interface HeaderProps {
  lang: Lang;
  route: AppRoute;
  cartCount: number;
  wishlistCount: number;
  isSignedIn?: boolean;
  onNavigate: (route: AppRoute) => void;
  onOpenCart: () => void;
  onOpenAccount: () => void;
}

export function Header({
  lang,
  route,
  cartCount,
  isSignedIn = false,
  onNavigate,
  onOpenCart,
  onOpenAccount,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const navItems: { label: string; target: AppRoute; isActive: boolean }[] = [
    {
      label: lang === 'en' ? 'Home' : 'হোম',
      target: { page: 'home' },
      isActive: route.page === 'home',
    },
    {
      label: UI_COPY.nav.allProducts[lang],
      target: { page: 'shop' },
      isActive: route.page === 'shop' || route.page === 'product',
    },
    {
      label: UI_COPY.nav.wholesale[lang],
      target: { page: 'wholesale' },
      isActive: route.page === 'wholesale',
    },
    {
      label: UI_COPY.nav.howToOrder[lang],
      target: { page: 'how-to-order' },
      isActive: route.page === 'how-to-order',
    },
    {
      label: UI_COPY.nav.contact[lang],
      target: { page: 'contact' },
      isActive: route.page === 'contact',
    },
  ];

  const handleNav = (target: AppRoute) => {
    setMobileOpen(false);
    setSearchOpen(false);
    onNavigate(target);
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    onNavigate({ page: 'shop', initialCategory: 'all', initialSearch: q || undefined });
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F3FAF5]/95 backdrop-blur-sm border-b border-[#CCE5D4]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Left: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav({ page: 'home' })}
          className="font-serif text-[22px] font-semibold tracking-tight text-[#12261B] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#257D4C] rounded-sm"
        >
          {UI_COPY.brand[lang]}
        </button>

        {/* Center: 4 Clean Single-Line Nav Links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A6355]"
        >
          {navItems.map((item) => (
            <button
              key={item.target.page}
              type="button"
              onClick={() => handleNav(item.target)}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer hover:text-[#12261B] hover:underline underline-offset-4 decoration-[#257D4C]/40 ${item.isActive ? 'text-[#12261B] underline decoration-[#257D4C]' : ''
                }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right: Separate Search, Customer Account, and Shopping Bag Icons */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setSearchOpen((prev) => !prev);
              setMobileOpen(false);
            }}
            aria-label={UI_COPY.nav.search[lang]}
            aria-expanded={searchOpen}
            className={`inline-flex items-center justify-center w-10 h-10 rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#257D4C] ${searchOpen
                ? 'border-[#257D4C] bg-[#E6F4EA] text-[#257D4C]'
                : 'border-transparent text-[#12261B] hover:bg-[#E6F4EA]'
              }`}
          >
            {searchOpen ? (
              <X className="w-[18px] h-[18px]" aria-hidden="true" />
            ) : (
              <Search className="w-[18px] h-[18px]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              setSearchOpen(false);
              onOpenAccount();
            }}
            aria-label={UI_COPY.nav.account[lang]}
            className={`inline-flex items-center justify-center w-10 h-10 rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#257D4C] ${
              route.page === 'account' || route.page === 'login' || route.page === 'signup' || isSignedIn
                ? 'border-[#257D4C] bg-[#E6F4EA] text-[#257D4C]'
                : 'border-transparent text-[#12261B] hover:bg-[#E6F4EA]'
            }`}
          >
            <User className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={
              cartCount > 0
                ? `${UI_COPY.nav.bag[lang]} (${toLocaleDigits(cartCount, lang)})`
                : UI_COPY.nav.bag[lang]
            }
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-lg border border-transparent text-[#12261B] hover:bg-[#E6F4EA] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#257D4C]"
          >
            <ShoppingBag className="w-[18px] h-[18px]" aria-hidden="true" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#257D4C] text-white text-[10px] font-semibold leading-none inline-flex items-center justify-center tabular-nums">
                {toLocaleDigits(cartCount, lang)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileOpen((prev) => !prev);
              setSearchOpen(false);
            }}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#CCE5D4] text-[#12261B] hover:bg-[#E6F4EA] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#CCE5D4] bg-white px-4 sm:px-6 lg:px-8 py-3">
          <form
            onSubmit={handleSearchSubmit}
            className="max-w-[1280px] mx-auto flex items-center gap-2"
          >
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-[#4A6355] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={UI_COPY.catalog.searchPlaceholder[lang]}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-[#CCE5D4] bg-[#F3FAF5]/60 text-sm text-[#12261B] focus:outline-none focus:ring-2 focus:ring-[#257D4C]"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#257D4C] hover:bg-[#1D663D] text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              {UI_COPY.nav.search[lang]}
            </button>
          </form>
        </div>
      )}

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#CCE5D4] bg-[#F3FAF5] px-4 py-3">
          <nav aria-label="Mobile Primary" className="flex flex-col gap-1 text-sm font-medium text-[#12261B]">
            {navItems.map((item) => (
              <button
                key={item.target.page}
                type="button"
                onClick={() => handleNav(item.target)}
                className={`text-left py-2.5 px-2 rounded-md transition-colors cursor-pointer ${item.isActive ? 'bg-[#DFF2E5] text-[#257D4C]' : 'hover:bg-[#E6F4EA]'
                  }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
