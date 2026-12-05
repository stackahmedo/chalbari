import { AppRoute, Lang } from '../types';
import { UI_COPY } from '../data/translations';

interface FooterProps {
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  onNavigate: (route: AppRoute) => void;
}

export function Footer({ lang, onChangeLang, onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-[#CCE5D4] bg-white">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#CCE5D4]">
          <div className="md:col-span-4">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className="font-serif text-xl font-semibold text-[#12261B] cursor-pointer"
            >
              {UI_COPY.brand[lang]}
            </button>
            <p className="mt-3 text-sm leading-relaxed text-[#4A6355] max-w-sm">
              {UI_COPY.footer.tagline[lang]}
            </p>
          </div>

          <div className="md:col-span-2 space-y-2.5 text-sm text-[#4A6355]">
            <p className="text-xs font-semibold text-[#12261B]">
              {lang === 'en' ? 'Shop' : 'স্টোর'}
            </p>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'shop', initialCategory: 'all' })}
                className="text-left hover:text-[#12261B] transition-colors w-fit cursor-pointer"
              >
                {UI_COPY.nav.allProducts[lang]}
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'shop', initialCategory: 'fiber' })}
                className="text-left hover:text-[#12261B] transition-colors w-fit cursor-pointer"
              >
                {UI_COPY.catalog.categories.fiber[lang]}
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'shop', initialCategory: 'miniket' })}
                className="text-left hover:text-[#12261B] transition-colors w-fit cursor-pointer"
              >
                {UI_COPY.catalog.categories.miniket[lang]}
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'shop', initialCategory: 'chinigura' })}
                className="text-left hover:text-[#12261B] transition-colors w-fit cursor-pointer"
              >
                {UI_COPY.catalog.categories.chinigura[lang]}
              </button>
            </div>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm text-[#4A6355]">
            <p className="text-xs font-semibold text-[#12261B]">
              {lang === 'en' ? 'Customer Care' : 'গ্রাহক সেবা'}
            </p>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'track' })}
                className="text-left hover:text-[#12261B] transition-colors w-fit cursor-pointer"
              >
                {lang === 'en' ? 'Track Order' : 'অর্ডার ট্র্যাক করুন'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'wholesale' })}
                className="text-left hover:text-[#12261B] transition-colors w-fit cursor-pointer"
              >
                {UI_COPY.nav.wholesale[lang]}
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'how-to-order' })}
                className="text-left hover:text-[#12261B] transition-colors w-fit cursor-pointer"
              >
                {UI_COPY.nav.howToOrder[lang]}
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'contact' })}
                className="text-left hover:text-[#12261B] transition-colors w-fit cursor-pointer"
              >
                {UI_COPY.nav.contact[lang]}
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'account', tab: 'orders' })}
                className="text-left hover:text-[#12261B] transition-colors w-fit cursor-pointer"
              >
                {lang === 'en' ? 'My Account & Wishlist' : 'অ্যাকাউন্ট ও পছন্দতালিকা'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'admin' })}
                className="text-left hover:text-[#12261B] transition-colors w-fit cursor-pointer"
              >
                {lang === 'en' ? 'Store Manager' : 'স্টোর ম্যানেজার'}
              </button>
            </div>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm text-[#4A6355]">
            <p className="text-xs font-semibold text-[#12261B]">
              {lang === 'en' ? 'Dispatch & Support' : 'ডেলিভারি ও সহায়তা'}
            </p>
            <p>{UI_COPY.footer.hours[lang]}</p>
            <p className="tabular-nums text-[#12261B] font-medium">
              {UI_COPY.footer.support[lang]}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onChangeLang(lang === 'en' ? 'bn' : 'en')}
                className="text-xs font-medium text-[#257D4C] underline underline-offset-4 hover:text-[#1D663D] cursor-pointer"
              >
                {lang === 'en' ? 'বাংলা সংস্করণে দেখুন' : 'Switch to English'}
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#4A6355]">
          <p>{UI_COPY.footer.copyright[lang]}</p>
          <p>
            {lang === 'en'
              ? 'Promo codes: CHALBARI10 · FIBER150 · FREEDHAKA'
              : 'প্রোমো কোড: CHALBARI10 · FIBER150 · FREEDHAKA'}
          </p>
        </div>
      </div>
    </footer>
  );
}
