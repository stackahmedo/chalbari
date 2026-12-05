import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  Headphones,
  Heart,
  LogIn,
  LogOut,
  MapPin,
  Package,
  Search,
  ShoppingBag,
  Truck,
  User,
  X,
} from 'lucide-react';
import { AppRoute, CustomerAccount, Lang, SiteCmsContent } from '../types';
import { toLocaleDigits } from '../data/translations';

interface HeaderProps {
  lang: Lang;
  route: AppRoute;
  cartCount: number;
  cms: SiteCmsContent;
  account: CustomerAccount;
  onNavigate: (route: AppRoute) => void;
  onOpenCart: () => void;
  onOpenSearch: () => void;
  onSignOut: () => void;
}

export function Header({
  lang,
  route,
  cartCount,
  cms,
  account,
  onNavigate,
  onOpenCart,
  onOpenSearch,
  onSignOut,
}: HeaderProps) {
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAccountOpen(false);
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const navItems: { label: string; target: AppRoute; isActive: boolean }[] = [
    {
      label: lang === 'en' ? 'All Rice' : 'সকল চাল',
      target: { page: 'shop' },
      isActive: route.page === 'shop' || route.page === 'product',
    },
    {
      label: lang === 'en' ? 'Special Offers' : 'বিশেষ অফার',
      target: { page: 'offers' },
      isActive: route.page === 'offers',
    },
    {
      label: lang === 'en' ? 'Why Chalbari' : 'কেন চালবাড়ি',
      target: { page: 'why-chalbari' },
      isActive: route.page === 'why-chalbari',
    },
    {
      label: lang === 'en' ? 'Contact' : 'যোগাযোগ',
      target: { page: 'contact' },
      isActive: route.page === 'contact',
    },
  ];

  const handleNav = (target: AppRoute) => {
    setAccountOpen(false);
    setSearchOpen(false);
    onNavigate(target);
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = searchText.trim();
    setSearchOpen(false);
    onNavigate({ page: 'shop', initialSearch: q });
  };

  return (
    <>
      {cms.announcement.enabled && cms.announcement.text[lang].trim() && (
        <div className="bg-[#1E1916] text-[#FAF7F2] text-xs py-2 px-4 text-center">
          <p className="max-w-[1280px] mx-auto truncate">{cms.announcement.text[lang]}</p>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E5DDD0]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4">
          {/* Left: Chal Bari Brand Logo */}
          <button
            type="button"
            onClick={() => handleNav({ page: 'home' })}
            className="font-serif text-xl sm:text-[22px] font-semibold tracking-tight text-[#1E1916] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B281E] rounded-sm"
          >
            {cms.brand[lang]}
          </button>

          {/* Center: Main Navigation Links */}
          <nav
            aria-label={lang === 'en' ? 'Primary navigation' : 'প্রধান নেভিগেশন'}
            className="hidden md:flex items-center gap-8 text-[13px] font-medium text-[#655A52]"
          >
            {navItems.map((item) => (
              <button
                key={item.target.page}
                type="button"
                onClick={() => handleNav(item.target)}
                className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer hover:text-[#1E1916] ${
                  item.isActive
                    ? 'text-[#1E1916] font-semibold underline underline-offset-8 decoration-[#3B281E]'
                    : ''
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right: Search, Customer Account Dropdown, and Shopping Bag Icons */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (window.innerWidth < 768) {
                  onOpenSearch();
                } else {
                  setAccountOpen(false);
                  setSearchOpen((v) => !v);
                }
              }}
              aria-label={lang === 'en' ? 'Search rice' : 'খুঁজুন'}
              aria-expanded={searchOpen}
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#1E1916] hover:bg-[#F3EDE2] transition-colors cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.6} aria-hidden="true" />
            </button>

            {/* Customer Account Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setAccountOpen((v) => !v);
                }}
                aria-label={lang === 'en' ? 'Customer account menu' : 'গ্রাহক অ্যাকাউন্ট মেনু'}
                aria-expanded={accountOpen}
                aria-haspopup="menu"
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  accountOpen || route.page === 'account'
                    ? 'bg-[#EFE7DB] text-[#1E1916]'
                    : 'text-[#1E1916] hover:bg-[#F3EDE2]'
                }`}
              >
                <User className="w-[18px] h-[18px]" strokeWidth={1.6} aria-hidden="true" />
              </button>

              {accountOpen && (
                <div
                  role="menu"
                  aria-label={lang === 'en' ? 'Account options' : 'অ্যাকাউন্ট অপশন'}
                  className="absolute right-0 mt-2 w-60 rounded-xl bg-white border border-[#E5DDD0] shadow-lg py-2 z-50"
                >
                  {account.isSignedIn ? (
                    <>
                      <div className="px-4 py-2.5 border-b border-[#E5DDD0]">
                        <p className="text-xs font-semibold text-[#1E1916] truncate">
                          {account.fullName}
                        </p>
                        <p className="text-[11px] text-[#655A52] truncate tabular-nums">
                          {account.phone}
                        </p>
                      </div>

                      <div className="py-1">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleNav({ page: 'account', tab: 'profile' })}
                          className="w-full px-4 py-2 text-left text-xs font-medium text-[#1E1916] hover:bg-[#FAF7F2] flex items-center gap-2.5 cursor-pointer"
                        >
                          <User className="w-4 h-4 text-[#655A52]" strokeWidth={1.6} aria-hidden="true" />
                          <span>{lang === 'en' ? 'My Profile' : 'আমার প্রোফাইল'}</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleNav({ page: 'account', tab: 'orders' })}
                          className="w-full px-4 py-2 text-left text-xs font-medium text-[#1E1916] hover:bg-[#FAF7F2] flex items-center gap-2.5 cursor-pointer"
                        >
                          <Package className="w-4 h-4 text-[#655A52]" strokeWidth={1.6} aria-hidden="true" />
                          <span>{lang === 'en' ? 'My Orders' : 'আমার অর্ডার'}</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleNav({ page: 'track' })}
                          className="w-full px-4 py-2 text-left text-xs font-medium text-[#1E1916] hover:bg-[#FAF7F2] flex items-center gap-2.5 cursor-pointer"
                        >
                          <Truck className="w-4 h-4 text-[#655A52]" strokeWidth={1.6} aria-hidden="true" />
                          <span>{lang === 'en' ? 'Order Status' : 'অর্ডারের অবস্থা'}</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleNav({ page: 'account', tab: 'wishlist' })}
                          className="w-full px-4 py-2 text-left text-xs font-medium text-[#1E1916] hover:bg-[#FAF7F2] flex items-center gap-2.5 cursor-pointer"
                        >
                          <Heart className="w-4 h-4 text-[#655A52]" strokeWidth={1.6} aria-hidden="true" />
                          <span>{lang === 'en' ? 'Wishlist' : 'পছন্দের তালিকা'}</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleNav({ page: 'account', tab: 'addresses' })}
                          className="w-full px-4 py-2 text-left text-xs font-medium text-[#1E1916] hover:bg-[#FAF7F2] flex items-center gap-2.5 cursor-pointer"
                        >
                          <MapPin className="w-4 h-4 text-[#655A52]" strokeWidth={1.6} aria-hidden="true" />
                          <span>{lang === 'en' ? 'My Addresses' : 'আমার ঠিকানা'}</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleNav({ page: 'contact' })}
                          className="w-full px-4 py-2 text-left text-xs font-medium text-[#1E1916] hover:bg-[#FAF7F2] flex items-center gap-2.5 cursor-pointer"
                        >
                          <Headphones className="w-4 h-4 text-[#655A52]" strokeWidth={1.6} aria-hidden="true" />
                          <span>{lang === 'en' ? 'Customer Care' : 'গ্রাহক সেবা'}</span>
                        </button>
                      </div>

                      <div className="pt-1 border-t border-[#E5DDD0]">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setAccountOpen(false);
                            onSignOut();
                          }}
                          className="w-full px-4 py-2 text-left text-xs font-medium text-[#3B281E] hover:bg-[#FAF7F2] flex items-center gap-2.5 cursor-pointer"
                        >
                          <LogOut className="w-4 h-4 text-[#655A52]" strokeWidth={1.6} aria-hidden="true" />
                          <span>{lang === 'en' ? 'Sign Out' : 'সাইন আউট'}</span>
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="py-1">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => handleNav({ page: 'account', tab: 'profile' })}
                        className="w-full px-4 py-2.5 text-left text-xs font-semibold text-[#3B281E] hover:bg-[#FAF7F2] flex items-center gap-2.5 cursor-pointer"
                      >
                        <LogIn className="w-4 h-4 text-[#3B281E]" strokeWidth={1.6} aria-hidden="true" />
                        <span>{lang === 'en' ? 'Sign In' : 'সাইন ইন'}</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => handleNav({ page: 'track' })}
                        className="w-full px-4 py-2 text-left text-xs font-medium text-[#1E1916] hover:bg-[#FAF7F2] flex items-center gap-2.5 cursor-pointer"
                      >
                        <Truck className="w-4 h-4 text-[#655A52]" strokeWidth={1.6} aria-hidden="true" />
                        <span>{lang === 'en' ? 'Order Status' : 'অর্ডারের অবস্থা'}</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => handleNav({ page: 'contact' })}
                        className="w-full px-4 py-2 text-left text-xs font-medium text-[#1E1916] hover:bg-[#FAF7F2] flex items-center gap-2.5 cursor-pointer"
                      >
                        <Headphones className="w-4 h-4 text-[#655A52]" strokeWidth={1.6} aria-hidden="true" />
                        <span>{lang === 'en' ? 'Customer Care' : 'গ্রাহক সেবা'}</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Shopping Bag Icon + Small Notification Badge */}
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={
                cartCount > 0
                  ? lang === 'en'
                    ? `Shopping bag with ${cartCount} items`
                    : `শপিং ব্যাগে ${toLocaleDigits(cartCount, lang)}টি পণ্য`
                  : lang === 'en'
                  ? 'Shopping bag'
                  : 'শপিং ব্যাগ'
              }
              className="relative w-10 h-10 rounded-full flex items-center justify-center text-[#1E1916] hover:bg-[#F3EDE2] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.6} aria-hidden="true" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#3B281E] text-[#FAF7F2] text-[10px] font-semibold leading-none flex items-center justify-center tabular-nums">
                  {toLocaleDigits(cartCount, lang)}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Compact Expandable Desktop Search Bar */}
        {searchOpen && (
          <div className="border-t border-[#E5DDD0] bg-[#FAF7F2]">
            <form
              onSubmit={handleSearchSubmit}
              className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-2"
            >
              <Search className="w-4 h-4 text-[#655A52] shrink-0" strokeWidth={1.6} aria-hidden="true" />
              <input
                type="search"
                autoFocus
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder={
                  lang === 'en'
                    ? 'Search Miniket, Chinigura, Kataribhog, Red Rice...'
                    : 'মিনিকেট, চিনিগুঁড়া, কাটারিভোগ, লাল চাল খুঁজুন...'
                }
                aria-label={lang === 'en' ? 'Search rice varieties' : 'চালের জাত খুঁজুন'}
                className="flex-1 bg-transparent text-sm text-[#1E1916] placeholder:text-[#655A52]/70 focus:outline-none"
              />
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-lg bg-[#3B281E] hover:bg-[#261912] text-[#FAF7F2] text-xs font-medium cursor-pointer"
              >
                {lang === 'en' ? 'Search' : 'খুঁজুন'}
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label={lang === 'en' ? 'Close search' : 'খোঁজা বন্ধ করুন'}
                className="p-1.5 text-[#655A52] hover:text-[#1E1916] cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
              </button>
            </form>
          </div>
        )}
      </header>
    </>
  );
}
