import { useState } from 'react';
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { AppRoute, Lang, PublicWebsiteSettings, SiteCmsContent } from '../types';
import { getVersionedAssetUrl } from '../utils/websiteSettingsEngine';
import { toLocaleDigits, UI_COPY } from '../data/translations';

interface HeaderProps {
  lang: Lang;
  route: AppRoute;
  cartCount: number;
  wishlistCount: number;
  isSignedIn?: boolean;
  cms: SiteCmsContent;
  publicSettings?: PublicWebsiteSettings;
  onNavigate: (route: AppRoute) => void;
  onOpenCart: () => void;
  onOpenAccount: () => void;
}

export function Header({
  lang,
  route,
  cartCount,
  isSignedIn = false,
  cms,
  publicSettings,
  onNavigate,
  onOpenCart,
  onOpenAccount,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerLogoUrl =
    (publicSettings
      ? getVersionedAssetUrl(
          publicSettings.assets.header_logo ??
            publicSettings.assets.light_mode_logo ??
            publicSettings.assets.primary_logo
        )
      : null) || '/chalbari-logo.png';
  const brandLabel = publicSettings
    ? lang === 'bn'
      ? publicSettings.websiteNameBn
      : publicSettings.websiteNameEn
    : cms.brand[lang];
  const showAnnouncement =
    (publicSettings?.header.showAnnouncementBar ?? true) &&
    ((publicSettings?.announcement.enabled && publicSettings.announcement.text[lang].trim()) ||
      (cms.announcement.enabled && cms.announcement.text[lang].trim()));
  const announcementText = publicSettings?.announcement.text[lang] || cms.announcement.text[lang];

  const navItems: { label: string; target: AppRoute; isActive: boolean }[] = [
    {
      label: cms.nav.home[lang],
      target: { page: 'home' },
      isActive: route.page === 'home',
    },
    {
      label: cms.nav.allProducts[lang],
      target: { page: 'shop' },
      isActive: route.page === 'shop' || route.page === 'product',
    },
    {
      label: cms.nav.wholesale[lang],
      target: { page: 'wholesale' },
      isActive: route.page === 'wholesale',
    },
    {
      label: cms.nav.howToOrder[lang],
      target: { page: 'how-to-order' },
      isActive: route.page === 'how-to-order',
    },
    {
      label: cms.nav.contact[lang],
      target: { page: 'contact' },
      isActive: route.page === 'contact',
    },
    {
      label: lang === 'bn' ? 'ব্লগ' : 'Blog',
      target: { page: 'blog' },
      isActive: route.page === 'blog',
    },
  ];

  const handleNav = (target: AppRoute) => {
    setMobileOpen(false);
    onNavigate(target);
  };

  const handleHeaderSearchClick = () => {
    setMobileOpen(false);
    const existing = document.getElementById('catalog-search-input') as HTMLInputElement | null;
    if (existing) {
      existing.scrollIntoView({ behavior: 'smooth', block: 'center' });
      existing.focus();
      return;
    }
    onNavigate({ page: 'shop' });
    window.setTimeout(() => {
      const input = document.getElementById('catalog-search-input') as HTMLInputElement | null;
      input?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      input?.focus();
    }, 80);
  };

  return (
    <>
      {showAnnouncement && (
        <div className="bg-[#12261B] text-[#E6F4EA] text-xs py-2 px-4 text-center">
          <p className="max-w-[1280px] mx-auto truncate">{announcementText}</p>
        </div>
      )}
      <header className="sticky top-0 z-40 bg-[#F3FAF5]/95 backdrop-blur-sm border-b border-[#CCE5D4]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Left: Brand Logo or Wordmark */}
          <button
            type="button"
            onClick={() => handleNav({ page: 'home' })}
            className="font-serif text-[22px] font-semibold tracking-tight text-[#12261B] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#257D4C] rounded-sm flex items-center gap-2"
          >
            {headerLogoUrl ? (
              <>
                <img
                  src={headerLogoUrl}
                  alt={brandLabel}
                  className="h-10 w-auto max-w-[160px] object-contain"
                />
                <span className="font-serif text-[22px] font-semibold tracking-tight text-[#12261B]">
                  ChalBari
                </span>
              </>
            ) : (
              brandLabel
            )}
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

        {/* Right: Search (focuses existing field), Bag, and Menu (with Account inside) */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleHeaderSearchClick}
            aria-label={lang === 'en' ? 'Search rice' : 'চাল খুঁজুন'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-transparent text-[#12261B] hover:bg-[#E6F4EA] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#257D4C]"
          >
            <Search className="w-[18px] h-[18px]" aria-hidden="true" />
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
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#CCE5D4] text-[#12261B] hover:bg-[#E6F4EA] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Desktop Account button inside nav/actions */}
          <button
            type="button"
            onClick={onOpenAccount}
            aria-label={UI_COPY.nav.account[lang]}
            className={`hidden md:inline-flex items-center justify-center w-10 h-10 rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#257D4C] ${
              route.page === 'account' || route.page === 'login' || route.page === 'signup' || isSignedIn
                ? 'border-[#257D4C] bg-[#E6F4EA] text-[#257D4C]'
                : 'border-transparent text-[#12261B] hover:bg-[#E6F4EA]'
            }`}
          >
            <User className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Mobile Menu (includes Account access) */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#CCE5D4] bg-[#F3FAF5] px-4 py-3">
          <nav aria-label="Mobile Primary" className="flex flex-col gap-1 text-sm font-medium text-[#12261B]">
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
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAccount();
              }}
              className="mt-1 pt-2.5 border-t border-[#CCE5D4] text-left py-2.5 px-2 rounded-md flex items-center gap-2 text-[#12261B] hover:bg-[#E6F4EA] cursor-pointer"
            >
              <User className="w-4 h-4 text-[#257D4C]" aria-hidden="true" />
              <span>
                {isSignedIn
                  ? lang === 'en'
                    ? 'My Account'
                    : 'আমার অ্যাকাউন্ট'
                  : lang === 'en'
                  ? 'Account · Log In / Sign Up'
                  : 'অ্যাকাউন্ট · লগ ইন / সাইন আপ'}
              </span>
            </button>
          </nav>
        </div>
      )}
    </header>
    </>
  );
}
