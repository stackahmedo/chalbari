import { useState } from 'react';
import { Menu, ShoppingBag, User, X } from 'lucide-react';
import { AppRoute, CustomerAccount, Lang, SiteCmsContent } from '../types';
import { toLocaleDigits, UI_COPY } from '../data/translations';

interface HeaderProps {
  lang: Lang;
  route: AppRoute;
  cartCount: number;
  wishlistCount: number;
  cms: SiteCmsContent;
  account: CustomerAccount;
  onNavigate: (route: AppRoute) => void;
  onOpenCart: () => void;
}

export function Header({
  lang,
  route,
  cartCount,
  wishlistCount,
  cms,
  account,
  onNavigate,
  onOpenCart,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const bagLabel =
    cartCount > 0
      ? `${UI_COPY.nav.bag[lang]} (${toLocaleDigits(cartCount, lang)})`
      : UI_COPY.nav.bag[lang];

  const firstName = account.isSignedIn && account.fullName.trim()
    ? account.fullName.trim().split(/\s+/)[0]
    : null;

  const accountLabel = firstName
    ? firstName
    : wishlistCount > 0
    ? `${lang === 'en' ? 'Account' : 'অ্যাকাউন্ট'} (${toLocaleDigits(wishlistCount, lang)})`
    : lang === 'en'
    ? 'Account'
    : 'অ্যাকাউন্ট';

  const navItems: { label: string; target: AppRoute; isActive: boolean }[] = [
    {
      label: lang === 'en' ? 'Shop' : 'চাল সম্ভার',
      target: { page: 'shop' },
      isActive: route.page === 'shop' || route.page === 'product',
    },
    {
      label: lang === 'en' ? 'Wholesale' : 'পাইকারি',
      target: { page: 'wholesale' },
      isActive: route.page === 'wholesale',
    },
    {
      label: lang === 'en' ? 'Track Order' : 'অর্ডার ট্র্যাক',
      target: { page: 'track' },
      isActive: route.page === 'track',
    },
    {
      label: accountLabel,
      target: { page: 'account', tab: account.isSignedIn ? 'profile' : 'orders' },
      isActive: route.page === 'account',
    },
  ];

  const handleNav = (target: AppRoute) => {
    setMobileOpen(false);
    onNavigate(target);
  };

  return (
    <>
      {cms.announcement.enabled && cms.announcement.text[lang].trim() && (
        <div className="bg-[#12261B] text-[#E6F4EA] text-xs py-2 px-4 text-center">
          <p className="max-w-[1280px] mx-auto truncate">{cms.announcement.text[lang]}</p>
        </div>
      )}
      <header className="sticky top-0 z-40 bg-[#F3FAF5]/95 backdrop-blur-sm border-b border-[#CCE5D4]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNav({ page: 'home' })}
            className="font-serif text-[22px] font-semibold tracking-tight text-[#12261B] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#257D4C] rounded-sm"
          >
            {cms.brand[lang]}
          </button>

        {/* Zone 2: 4 Clean Single-Line Nav Links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A6355]"
        >
          {navItems.map((item) => (
            <button
              key={item.target.page}
              type="button"
              onClick={() => handleNav(item.target)}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums hover:text-[#12261B] hover:underline underline-offset-4 decoration-[#257D4C]/40 ${
                item.isActive ? 'text-[#12261B] underline decoration-[#257D4C]' : ''
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Account Quick Pill + Primary Bag Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              handleNav({ page: 'account', tab: account.isSignedIn ? 'profile' : 'orders' })
            }
            aria-label={lang === 'en' ? 'Customer Account' : 'গ্রাহক অ্যাকাউন্ট'}
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              account.isSignedIn
                ? 'border-[#257D4C]/40 bg-[#DFF2E5] text-[#12261B]'
                : 'border-[#CCE5D4] bg-white text-[#4A6355] hover:text-[#12261B] hover:bg-[#E6F4EA]'
            }`}
          >
            <User className="w-3.5 h-3.5 text-[#257D4C]" aria-hidden="true" />
            <span>
              {account.isSignedIn
                ? firstName
                : lang === 'en'
                ? 'Sign In'
                : 'সাইন ইন'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg bg-[#257D4C] hover:bg-[#1D663D] text-white text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#257D4C]"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{bagLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#CCE5D4] text-[#12261B] hover:bg-[#E6F4EA] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#CCE5D4] bg-[#F3FAF5] px-4 py-3">
          <nav className="flex flex-col gap-1 text-sm font-medium text-[#12261B]">
            {navItems.map((item) => (
              <button
                key={item.target.page}
                type="button"
                onClick={() => handleNav(item.target)}
                className={`text-left py-2.5 px-2 rounded-md transition-colors cursor-pointer ${
                  item.isActive ? 'bg-[#DFF2E5] text-[#257D4C]' : 'hover:bg-[#E6F4EA]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      )}
    </header>
    </>
  );
}
