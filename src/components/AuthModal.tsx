import { Heart, LogIn, LogOut, MapPin, Package, User, UserPlus, X } from 'lucide-react';
import { AppRoute, CustomerUser, Lang } from '../types';

interface AuthModalProps {
  lang: Lang;
  isOpen: boolean;
  currentUser: CustomerUser | null;
  onClose: () => void;
  onNavigate: (route: AppRoute) => void;
  onLogout: () => void;
}

export function AuthModal({
  lang,
  isOpen,
  currentUser,
  onClose,
  onNavigate,
  onLogout,
}: AuthModalProps) {
  if (!isOpen) return null;

  const goTo = (route: AppRoute) => {
    onClose();
    onNavigate(route);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'en' ? 'Account options' : 'অ্যাকাউন্ট অপশন'}
    >
      <div
        className="fixed inset-0 bg-[#202124]/45"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-sm bg-white rounded-2xl border border-[#DADCE0] shadow-sm p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#E6F4EA] text-[#137333] flex items-center justify-center shrink-0">
              <User className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[#202124]">
                {currentUser
                  ? currentUser.fullName
                  : lang === 'en'
                  ? 'Welcome to চালবাড়ি'
                  : 'চালবাড়িতে স্বাগতম'}
              </h2>
              <p className="text-xs text-[#5F6368] tabular-nums">
                {currentUser
                  ? currentUser.phone
                  : lang === 'en'
                  ? 'Sign in or create an account to continue'
                  : 'অর্ডার ও ঠিকানা সংরক্ষণে লগ ইন বা সাইন আপ করুন'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'en' ? 'Close' : 'বন্ধ করুন'}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#5F6368] hover:bg-[#F8F9FA] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {currentUser ? (
          <div className="space-y-1.5 pt-2 border-t border-[#DADCE0]">
            <button
              type="button"
              onClick={() => goTo({ page: 'account', tab: 'orders' })}
              className="w-full px-3.5 py-2.5 rounded-lg text-left text-sm font-medium text-[#202124] hover:bg-[#E6F4EA] hover:text-[#137333] flex items-center gap-3 cursor-pointer"
            >
              <Package className="w-4 h-4" aria-hidden="true" />
              <span>{lang === 'en' ? 'My Orders' : 'আমার অর্ডার'}</span>
            </button>
            <button
              type="button"
              onClick={() => goTo({ page: 'account', tab: 'wishlist' })}
              className="w-full px-3.5 py-2.5 rounded-lg text-left text-sm font-medium text-[#202124] hover:bg-[#E6F4EA] hover:text-[#137333] flex items-center gap-3 cursor-pointer"
            >
              <Heart className="w-4 h-4" aria-hidden="true" />
              <span>{lang === 'en' ? 'Wishlist' : 'পছন্দতালিকা'}</span>
            </button>
            <button
              type="button"
              onClick={() => goTo({ page: 'account', tab: 'addresses' })}
              className="w-full px-3.5 py-2.5 rounded-lg text-left text-sm font-medium text-[#202124] hover:bg-[#E6F4EA] hover:text-[#137333] flex items-center gap-3 cursor-pointer"
            >
              <MapPin className="w-4 h-4" aria-hidden="true" />
              <span>{lang === 'en' ? 'Saved Addresses' : 'সংরক্ষিত ঠিকানা'}</span>
            </button>
            <div className="pt-2 border-t border-[#DADCE0]">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLogout();
                }}
                className="w-full px-3.5 py-2.5 rounded-lg text-left text-sm font-medium text-[#EA4335] hover:bg-red-50 flex items-center gap-3 cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>{lang === 'en' ? 'Log Out' : 'লগ আউট'}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3 pt-1">
            <button
              type="button"
              onClick={() => goTo({ page: 'login' })}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 min-h-[44px] rounded-lg bg-[#137333] hover:bg-[#0D652D] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>{lang === 'en' ? 'Log In' : 'লগ ইন'}</span>
            </button>

            <button
              type="button"
              onClick={() => goTo({ page: 'signup' })}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 min-h-[44px] rounded-lg bg-[#E6F4EA] hover:bg-[#CEEAD6] text-[#137333] border border-[#34A853]/40 text-sm font-semibold transition-colors cursor-pointer"
            >
              <UserPlus className="w-4 h-4" aria-hidden="true" />
              <span>{lang === 'en' ? 'Sign Up' : 'সাইন আপ'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
