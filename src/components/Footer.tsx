import { AppRoute, Lang, PublicWebsiteSettings, SiteCmsContent } from '../types';
import { buildWhatsAppContactUrl, getVersionedAssetUrl } from '../utils/websiteSettingsEngine';
import { UI_COPY } from '../data/translations';

interface FooterProps {
  lang: Lang;
  cms: SiteCmsContent;
  publicSettings?: PublicWebsiteSettings;
  onChangeLang: (lang: Lang) => void;
  onNavigate: (route: AppRoute) => void;
}

export function Footer({ lang, cms, publicSettings, onChangeLang, onNavigate }: FooterProps) {
  const footerLogoUrl =
    (publicSettings
      ? getVersionedAssetUrl(
          publicSettings.assets.footer_logo ??
            publicSettings.assets.light_mode_logo ??
            publicSettings.assets.primary_logo
        )
      : null) || '/chalbari-logo.png';
  const brandLabel = publicSettings
    ? lang === 'bn'
      ? publicSettings.websiteNameBn
      : publicSettings.websiteNameEn
    : cms.brand[lang];
  const footerSocials = (publicSettings?.socialLinks ?? []).filter((s) => s.showInFooter);
  const waUrl = publicSettings ? buildWhatsAppContactUrl(publicSettings.whatsappContact, lang) : null;
  const currentYear = new Date().getFullYear();
  return (
    <footer className="border-t border-[#CCE5D4] bg-white">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#CCE5D4]">
          <div className="md:col-span-4">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className="font-serif text-xl font-semibold text-[#12261B] cursor-pointer inline-flex items-center gap-2.5"
            >
              {footerLogoUrl ? (
                <>
                  <img src={footerLogoUrl} alt={brandLabel} className="h-11 w-auto object-contain" />
                  <span className="font-serif text-xl font-semibold tracking-tight text-[#12261B]">
                    ChalBari
                  </span>
                </>
              ) : (
                brandLabel
              )}
            </button>
            <p className="mt-3 text-sm leading-relaxed text-[#4A6355] max-w-sm">
              {publicSettings ? publicSettings.footer.brandDescription[lang] : cms.footer.tagline[lang]}
            </p>
            {footerSocials.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {footerSocials.map((s) => (
                  <a
                    key={s.id}
                    href={s.profileUrl}
                    target={s.openInNewTab ? '_blank' : undefined}
                    rel={s.openInNewTab ? 'noopener noreferrer' : undefined}
                    className="px-2.5 py-1 rounded border border-[#CCE5D4] text-xs font-medium text-[#188038] hover:bg-[#E6F4EA]"
                  >
                    {s.displayName}
                  </a>
                ))}
              </div>
            )}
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
                onClick={() => onNavigate({ page: 'blog' })}
                className="text-left hover:text-[#12261B] transition-colors w-fit cursor-pointer"
              >
                {lang === 'bn' ? 'ব্লগ' : 'Blog'}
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
                {lang === 'en' ? 'CMS Panel' : 'সিএমএস প্যানেল'}
              </button>
            </div>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm text-[#4A6355]">
            <p className="text-xs font-semibold text-[#12261B]">
              {lang === 'en' ? 'Dispatch & Support' : 'ডেলিভারি ও সহায়তা'}
            </p>
            <p>{publicSettings ? publicSettings.businessHours.supportHours[lang] : cms.footer.hours[lang]}</p>
            <p className="tabular-nums text-[#12261B] font-medium">
              {publicSettings
                ? `${publicSettings.contact.primaryPhone} · ${publicSettings.contact.businessEmail}`
                : cms.footer.support[lang]}
            </p>
            <p className="text-xs">
              {publicSettings
                ? lang === 'bn'
                  ? publicSettings.contact.addressBn
                  : publicSettings.contact.addressEn
                : ''}
            </p>
            {waUrl && publicSettings?.whatsappContact.showOnContactPage && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-xs font-semibold text-[#188038] underline underline-offset-4"
              >
                {lang === 'en' ? 'Chat on WhatsApp Business' : 'হোয়াটসঅ্যাপে যোগাযোগ করুন'}
              </a>
            )}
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
          <p>
            {publicSettings
              ? `© ${publicSettings.footer.autoCopyrightYear ? currentYear : ''} ${publicSettings.footer.copyrightText[lang]}`
              : cms.footer.copyright[lang]}
          </p>
          <p>{publicSettings ? publicSettings.deliveryPolicy.estimatedDeliveryText[lang] : cms.footer.promoHint[lang]}</p>
        </div>
      </div>
    </footer>
  );
}
