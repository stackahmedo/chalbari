/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import {
  AppRoute,
  CartItem,
  CustomerAccount,
  Lang,
  OrderReceipt,
  OrderStatus,
  PackWeight,
  ProductReview,
  PromoCode,
  RiceProduct,
  SavedAddress,
  SiteCmsContent,
  ToastMessage,
  WholesaleInquiry,
} from './types';
import { DEFAULT_CMS_CONTENT } from './data/cmsDefaults';
import {
  INITIAL_PROMO_CODES,
  INITIAL_REVIEWS,
  INITIAL_RICE_PRODUCTS,
  INITIAL_WHOLESALE_INQUIRIES,
} from './data/products';
import { formatWeight, UI_COPY } from './data/translations';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { CatalogSection } from './components/CatalogSection';
import { SourcingSection } from './components/SourcingSection';
import { ProductDetailPage } from './components/ProductDetailPage';
import { CheckoutPage } from './components/CheckoutPage';
import { TrackOrderPage } from './components/TrackOrderPage';
import { AccountPage } from './components/AccountPage';
import { WholesalePage } from './components/WholesalePage';
import { AdminDashboardPage } from './components/AdminDashboardPage';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { WhyChalbariPage } from './components/WhyChalbariPage';
import { OffersPage } from './components/OffersPage';
import { ContactPage } from './components/ContactPage';
import { PolicyPage } from './components/PolicyPage';

const STORAGE_KEYS = {
  lang: 'chalbari_lang_v3',
  products: 'chalbari_products_v6',
  cart: 'chalbari_cart_v2',
  orders: 'chalbari_orders_v3',
  reviews: 'chalbari_reviews_v2',
  wishlist: 'chalbari_wishlist_v3',
  addresses: 'chalbari_addresses_v3',
  promos: 'chalbari_promos_v2',
  wholesale: 'chalbari_wholesale_v2',
  cms: 'chalbari_cms_v2',
  account: 'chalbari_account_v1',
};

const DEFAULT_ACCOUNT: CustomerAccount = {
  isSignedIn: false,
  fullName: '',
  phone: '',
  email: '',
  defaultZone: 'dhaka',
  preferredPayment: 'cod',
  joinedAt: '',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

function parseHashToRoute(hash: string): AppRoute {
  const clean = hash.replace(/^#\/?/, '').trim();
  if (!clean || clean === 'home') return { page: 'home' };
  if (clean === 'shop') return { page: 'shop' };
  if (clean.startsWith('product/')) {
    return { page: 'product', slug: clean.slice('product/'.length) };
  }
  if (clean === 'offers') return { page: 'offers' };
  if (clean === 'why-chalbari') return { page: 'why-chalbari' };
  if (clean === 'contact') return { page: 'contact' };
  if (clean === 'delivery-info') return { page: 'delivery-info' };
  if (clean === 'return-policy') return { page: 'return-policy' };
  if (clean === 'privacy') return { page: 'privacy' };
  if (clean === 'terms') return { page: 'terms' };
  if (clean === 'checkout') return { page: 'checkout' };
  if (clean === 'track') return { page: 'track' };
  if (clean.startsWith('track/')) {
    return { page: 'track', orderId: clean.slice('track/'.length) };
  }
  if (clean === 'account') return { page: 'account', tab: 'profile' };
  if (clean === 'wholesale') return { page: 'wholesale' };
  if (clean === 'admin') return { page: 'admin' };
  return { page: 'home' };
}

function routeToHash(route: AppRoute): string {
  switch (route.page) {
    case 'home':
      return '#home';
    case 'shop':
      return '#shop';
    case 'product':
      return `#product/${route.slug}`;
    case 'offers':
      return '#offers';
    case 'why-chalbari':
      return '#why-chalbari';
    case 'contact':
      return '#contact';
    case 'delivery-info':
      return '#delivery-info';
    case 'return-policy':
      return '#return-policy';
    case 'privacy':
      return '#privacy';
    case 'terms':
      return '#terms';
    case 'checkout':
      return '#checkout';
    case 'track':
      return route.orderId ? `#track/${route.orderId}` : '#track';
    case 'account':
      return '#account';
    case 'wholesale':
      return '#wholesale';
    case 'admin':
      return '#admin';
  }
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => readStorage<Lang>(STORAGE_KEYS.lang, 'bn'));
  const [route, setRoute] = useState<AppRoute>(() => parseHashToRoute(window.location.hash));

  const [products, setProducts] = useState<RiceProduct[]>(() =>
    readStorage<RiceProduct[]>(STORAGE_KEYS.products, INITIAL_RICE_PRODUCTS)
  );
  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(STORAGE_KEYS.cart, []));
  const [orders, setOrders] = useState<OrderReceipt[]>(() =>
    readStorage<OrderReceipt[]>(STORAGE_KEYS.orders, [])
  );
  const [reviews, setReviews] = useState<ProductReview[]>(() =>
    readStorage<ProductReview[]>(STORAGE_KEYS.reviews, INITIAL_REVIEWS)
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.wishlist, [])
  );
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>(() =>
    readStorage<SavedAddress[]>(STORAGE_KEYS.addresses, [])
  );
  const [promos, setPromos] = useState<PromoCode[]>(() =>
    readStorage<PromoCode[]>(STORAGE_KEYS.promos, INITIAL_PROMO_CODES)
  );
  const [wholesaleInquiries, setWholesaleInquiries] = useState<WholesaleInquiry[]>(() =>
    readStorage<WholesaleInquiry[]>(STORAGE_KEYS.wholesale, INITIAL_WHOLESALE_INQUIRIES)
  );
  const [cmsContent, setCmsContent] = useState<SiteCmsContent>(() =>
    readStorage<SiteCmsContent>(STORAGE_KEYS.cms, DEFAULT_CMS_CONTENT)
  );
  const [account, setAccount] = useState<CustomerAccount>(() =>
    readStorage<CustomerAccount>(STORAGE_KEYS.account, DEFAULT_ACCOUNT)
  );

  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Sync URL hash back/forward navigation
  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashToRoute(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    writeStorage(STORAGE_KEYS.lang, lang);
  }, [lang]);

  useEffect(() => writeStorage(STORAGE_KEYS.products, products), [products]);
  useEffect(() => writeStorage(STORAGE_KEYS.cart, cart), [cart]);
  useEffect(() => writeStorage(STORAGE_KEYS.orders, orders), [orders]);
  useEffect(() => writeStorage(STORAGE_KEYS.reviews, reviews), [reviews]);
  useEffect(() => writeStorage(STORAGE_KEYS.wishlist, wishlistIds), [wishlistIds]);
  useEffect(() => writeStorage(STORAGE_KEYS.addresses, savedAddresses), [savedAddresses]);
  useEffect(() => writeStorage(STORAGE_KEYS.promos, promos), [promos]);
  useEffect(() => writeStorage(STORAGE_KEYS.wholesale, wholesaleInquiries), [wholesaleInquiries]);
  useEffect(() => writeStorage(STORAGE_KEYS.cms, cmsContent), [cmsContent]);
  useEffect(() => writeStorage(STORAGE_KEYS.account, account), [account]);

  const navigate = useCallback((nextRoute: AppRoute) => {
    setRoute(nextRoute);
    const nextHash = routeToHash(nextRoute);
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const showToast = useCallback((text: string, actionLabel?: string, onAction?: () => void) => {
    const id = Date.now();
    setToast({ id, text, actionLabel, onAction });
    window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3000);
  }, []);

  const handleAddToCart = useCallback(
    (product: RiceProduct, weightKg: PackWeight, quantity = 1) => {
      const pack = product.packs.find((p) => p.weightKg === weightKg) ?? product.packs[0];
      const key = `${product.id}-${pack.weightKg}-one-time`;

      setCart((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key ? { ...item, quantity: item.quantity + quantity } : item
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            weightKg: pack.weightKg,
            unitPriceBdt: pack.priceBdt,
            quantity,
            cadence: 'one-time',
          },
        ];
      });

      showToast(
        `${product.name[lang]} (${formatWeight(pack.weightKg, lang)}) — ${UI_COPY.catalog.added[lang]}`,
        lang === 'en' ? 'View Bag' : 'ব্যাগ দেখুন',
        () => setCartOpen(true)
      );
    },
    [lang, showToast]
  );

  const handleBuyNow = useCallback(
    (product: RiceProduct, weightKg: PackWeight, quantity = 1) => {
      handleAddToCart(product, weightKg, quantity);
      setCartOpen(false);
      navigate({ page: 'checkout' });
    },
    [handleAddToCart, navigate]
  );

  const handleUpdateQty = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const handleToggleWishlist = useCallback(
    (productId: string) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          return prev.filter((id) => id !== productId);
        }
        showToast(
          lang === 'en' ? 'Saved to your wishlist' : 'পছন্দতালিকায় সংরক্ষিত হয়েছে',
          lang === 'en' ? 'View' : 'দেখুন',
          () => navigate({ page: 'account', tab: 'wishlist' })
        );
        return [productId, ...prev];
      });
    },
    [lang, navigate, showToast]
  );

  const handleToggleCompare = useCallback(
    (productId: string) => {
      setCompareIds((prev) => {
        if (prev.includes(productId)) {
          return prev.filter((id) => id !== productId);
        }
        if (prev.length >= 3) {
          showToast(
            lang === 'en'
              ? 'You can compare up to 3 varieties at once.'
              : 'একসাথে সর্বোচ্চ ৩টি চাল তুলনা করা যাবে।'
          );
          return prev;
        }
        return [...prev, productId];
      });
    },
    [lang, showToast]
  );

  const handleOrderConfirmed = useCallback(
    (receipt: OrderReceipt, saveNewAddress?: Omit<SavedAddress, 'id' | 'isDefault'>) => {
      setOrders((prev) => [receipt, ...prev]);
      setCart([]);

      // Decrement inventory stock for ordered items
      setProducts((prev) =>
        prev.map((prod) => {
          const orderedQty = receipt.items
            .filter((i) => i.productId === prod.id)
            .reduce((sum, i) => sum + i.quantity, 0);
          if (orderedQty === 0) return prod;
          const nextStock = Math.max(0, prod.stockSacks - orderedQty);
          return {
            ...prod,
            stockSacks: nextStock,
            inStock: nextStock > 0 ? prod.inStock : false,
          };
        })
      );

      if (saveNewAddress) {
        setSavedAddresses((prev) => [
          ...prev,
          { ...saveNewAddress, id: `addr-${Date.now()}`, isDefault: prev.length === 0 },
        ]);
      }
    },
    []
  );

  const handleReorder = useCallback(
    (order: OrderReceipt) => {
      setCart((prev) => {
        const next = [...prev];
        for (const item of order.items) {
          const idx = next.findIndex((existing) => existing.key === item.key);
          if (idx >= 0) {
            next[idx] = { ...next[idx], quantity: next[idx].quantity + item.quantity };
          } else {
            next.push({ ...item });
          }
        }
        return next;
      });
      setCartOpen(true);
      showToast(UI_COPY.ordersDrawer.reordered[lang]);
    },
    [lang, showToast]
  );

  const handleSubmitReview = useCallback(
    (reviewInput: Omit<ProductReview, 'id' | 'createdAt' | 'verified'>) => {
      const created: ProductReview = {
        ...reviewInput,
        id: `rev-${Date.now()}`,
        createdAt: new Date().toISOString(),
        verified: true,
      };
      setReviews((prev) => [created, ...prev]);
    },
    []
  );

  const handleAddAddress = useCallback((addr: Omit<SavedAddress, 'id' | 'isDefault'>) => {
    setSavedAddresses((prev) => [
      ...prev,
      { ...addr, id: `addr-${Date.now()}`, isDefault: prev.length === 0 },
    ]);
  }, []);

  const handleSetDefaultAddress = useCallback((id: string) => {
    setSavedAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
  }, []);

  const handleDeleteAddress = useCallback((id: string) => {
    setSavedAddresses((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const handleSubmitWholesale = useCallback(
    (inquiryInput: Omit<WholesaleInquiry, 'id' | 'createdAt' | 'status'>): WholesaleInquiry => {
      const created: WholesaleInquiry = {
        ...inquiryInput,
        id: `WH-${Math.floor(400 + Math.random() * 599)}`,
        createdAt: new Date().toISOString(),
        status: 'new',
      };
      setWholesaleInquiries((prev) => [created, ...prev]);
      return created;
    },
    []
  );

  // Admin handlers
  const handleUpdateOrderStatus = useCallback((orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, status, statusUpdatedAt: new Date().toISOString() }
          : o
      )
    );
  }, []);

  const handleUpdateProductStock = useCallback((productId: string, delta: number) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const nextStock = Math.max(0, p.stockSacks + delta);
        return { ...p, stockSacks: nextStock, inStock: nextStock > 0 };
      })
    );
  }, []);

  const handleToggleProductStockFlag = useCallback((productId: string) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? { ...p, inStock: !p.inStock, stockSacks: !p.inStock && p.stockSacks === 0 ? 10 : p.stockSacks }
          : p
      )
    );
  }, []);

  const handleUpdateProductBasePrice = useCallback((productId: string, newFiveKgPrice: number) => {
    if (!Number.isFinite(newFiveKgPrice) || newFiveKgPrice < 100) return;
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        return {
          ...p,
          packs: [
            { weightKg: 5, priceBdt: Math.round(newFiveKgPrice) },
            { weightKg: 10, priceBdt: Math.round(newFiveKgPrice * 1.94) },
            { weightKg: 25, priceBdt: Math.round(newFiveKgPrice * 4.65) },
          ],
        };
      })
    );
  }, []);

  const handleAddProduct = useCallback(
    (product: RiceProduct) => {
      setProducts((prev) => [product, ...prev]);
      showToast(
        lang === 'en'
          ? `${product.name.en} published to storefront.`
          : `${product.name.bn} স্টোরে যুক্ত হয়েছে।`
      );
    },
    [lang, showToast]
  );

  const handleUpdateProduct = useCallback(
    (updated: RiceProduct) => {
      setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      showToast(
        lang === 'en'
          ? `${updated.name.en} updated.`
          : `${updated.name.bn} আপডেট হয়েছে।`
      );
    },
    [lang, showToast]
  );

  const handleDeleteProduct = useCallback(
    (productId: string) => {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      showToast(lang === 'en' ? 'Product removed from catalog.' : 'পণ্যটি তালিকা থেকে মুছে ফেলা হয়েছে।');
    },
    [lang, showToast]
  );

  const handleTogglePromo = useCallback((code: string) => {
    setPromos((prev) =>
      prev.map((p) => (p.code === code ? { ...p, active: !p.active } : p))
    );
  }, []);

  const handleAddPromo = useCallback(
    (promo: PromoCode) => {
      setPromos((prev) => {
        const exists = prev.some((p) => p.code.toUpperCase() === promo.code.toUpperCase());
        if (exists) {
          return prev.map((p) => (p.code.toUpperCase() === promo.code.toUpperCase() ? promo : p));
        }
        return [promo, ...prev];
      });
      showToast(
        lang === 'en'
          ? `Promo code ${promo.code} saved.`
          : `প্রোমো কোড ${promo.code} সংরক্ষিত হয়েছে।`
      );
    },
    [lang, showToast]
  );

  const handleUpdateCms = useCallback(
    (nextCms: SiteCmsContent) => {
      setCmsContent(nextCms);
      showToast(
        lang === 'en'
          ? 'CMS content saved & published live.'
          : 'সিএমএস কনটেন্ট সংরক্ষিত ও প্রকাশিত হয়েছে।'
      );
    },
    [lang, showToast]
  );

  const handleResetCms = useCallback(() => {
    setCmsContent(DEFAULT_CMS_CONTENT);
    showToast(
      lang === 'en'
        ? 'CMS content restored to defaults.'
        : 'সিএমএস কনটেন্ট ডিফল্ট অবস্থায় ফিরেছে।'
    );
  }, [lang, showToast]);

  const handleSignInOrRegister = useCallback(
    (payload: { fullName: string; phone: string; email: string; defaultZone: 'dhaka' | 'nationwide' }) => {
      const next: CustomerAccount = {
        isSignedIn: true,
        fullName: payload.fullName.trim(),
        phone: payload.phone.trim(),
        email: payload.email.trim(),
        defaultZone: payload.defaultZone,
        preferredPayment: account.preferredPayment || 'cod',
        joinedAt: account.joinedAt || new Date().toISOString(),
      };
      setAccount(next);
      showToast(
        lang === 'en'
          ? `Welcome back, ${next.fullName}!`
          : `স্বাগতম, ${next.fullName}!`
      );
    },
    [account.joinedAt, account.preferredPayment, lang, showToast]
  );

  const handleUpdateProfile = useCallback(
    (next: CustomerAccount) => {
      setAccount({ ...next, isSignedIn: true });
      showToast(
        lang === 'en' ? 'Account profile updated.' : 'অ্যাকাউন্ট প্রোফাইল আপডেট হয়েছে।'
      );
    },
    [lang, showToast]
  );

  const handleSignOut = useCallback(() => {
    setAccount((prev) => ({ ...prev, isSignedIn: false }));
    showToast(lang === 'en' ? 'Signed out.' : 'সাইন আউট হয়েছে।');
  }, [lang, showToast]);

  const handleUpdateWholesaleStatus = useCallback(
    (id: string, status: WholesaleInquiry['status']) => {
      setWholesaleInquiries((prev) =>
        prev.map((w) => (w.id === id ? { ...w, status } : w))
      );
    },
    []
  );

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const activeProduct =
    route.page === 'product'
      ? products.find((p) => p.slug === route.slug) ?? products[0]
      : null;

  return (
    <div
      className={`min-h-screen flex flex-col bg-[#FAF7F2] text-[#1E1916] ${
        lang === 'bn' ? 'lang-bn' : ''
      }`}
    >
      <Header
        lang={lang}
        route={route}
        cartCount={totalCartItems}
        cms={cmsContent}
        account={account}
        onNavigate={navigate}
        onOpenCart={() => setCartOpen(true)}
        onOpenSearch={() => navigate({ page: 'shop' })}
        onSignOut={handleSignOut}
      />

      {/* Quiet Sub-Bar Language Switcher on non-Home pages so EN/বাংলা stays reachable everywhere */}
      {route.page !== 'home' && (
        <div className="border-b border-[#E5DDD0] bg-[#FAF7F2]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4">
            <p className="text-xs text-[#655A52]">{cmsContent.subBarText[lang]}</p>
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center p-0.5 rounded-lg bg-[#F3EDE2] border border-[#E5DDD0]"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md cursor-pointer ${
                  lang === 'en' ? 'bg-white text-[#1E1916] shadow-xs' : 'text-[#655A52]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('bn')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md cursor-pointer ${
                  lang === 'bn' ? 'bg-white text-[#1E1916] shadow-xs' : 'text-[#655A52]'
                }`}
              >
                বাংলা
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1">
        {route.page === 'home' && (
          <>
            <Hero lang={lang} cms={cmsContent} onChangeLang={setLang} onNavigate={navigate} />
            <CatalogSection
              lang={lang}
              mode="home"
              products={products}
              reviews={reviews}
              wishlistIds={wishlistIds}
              compareIds={compareIds}
              onToggleWishlist={handleToggleWishlist}
              onToggleCompare={handleToggleCompare}
              onClearCompare={() => setCompareIds([])}
              onAddToCart={(p, w) => handleAddToCart(p, w, 1)}
              onNavigate={navigate}
            />
            <SourcingSection lang={lang} cms={cmsContent} />
          </>
        )}

        {route.page === 'shop' && (
          <CatalogSection
            key={`${route.initialCategory ?? 'all'}-${route.initialSearch ?? ''}`}
            lang={lang}
            mode="shop"
            initialCategory={route.initialCategory}
            initialSearch={route.initialSearch}
            products={products}
            reviews={reviews}
            wishlistIds={wishlistIds}
            compareIds={compareIds}
            onToggleWishlist={handleToggleWishlist}
            onToggleCompare={handleToggleCompare}
            onClearCompare={() => setCompareIds([])}
            onAddToCart={(p, w) => handleAddToCart(p, w, 1)}
            onNavigate={navigate}
          />
        )}

        {route.page === 'offers' && (
          <OffersPage lang={lang} promos={promos} onNavigate={navigate} />
        )}

        {route.page === 'why-chalbari' && (
          <WhyChalbariPage lang={lang} onNavigate={navigate} />
        )}

        {route.page === 'contact' && <ContactPage lang={lang} cms={cmsContent} />}

        {(route.page === 'delivery-info' ||
          route.page === 'return-policy' ||
          route.page === 'privacy' ||
          route.page === 'terms') && <PolicyPage lang={lang} type={route.page} />}

        {route.page === 'product' && activeProduct && (
          <ProductDetailPage
            lang={lang}
            product={activeProduct}
            allProducts={products}
            reviews={reviews}
            wishlistIds={wishlistIds}
            compareIds={compareIds}
            onToggleWishlist={handleToggleWishlist}
            onToggleCompare={handleToggleCompare}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            onSubmitReview={handleSubmitReview}
            onNavigate={navigate}
          />
        )}

        {route.page === 'checkout' && (
          <CheckoutPage
            lang={lang}
            items={cart}
            products={products}
            promos={promos}
            savedAddresses={savedAddresses}
            onOrderConfirmed={handleOrderConfirmed}
            onNavigate={navigate}
          />
        )}

        {route.page === 'track' && (
          <TrackOrderPage
            lang={lang}
            initialOrderId={route.orderId}
            orders={orders}
            products={products}
            onReorder={handleReorder}
            onNavigate={navigate}
          />
        )}

        {route.page === 'account' && (
          <AccountPage
            lang={lang}
            initialTab={route.tab}
            account={account}
            orders={orders}
            products={products}
            reviews={reviews}
            wishlistIds={wishlistIds}
            compareIds={compareIds}
            savedAddresses={savedAddresses}
            onSignIn={handleSignInOrRegister}
            onUpdateProfile={handleUpdateProfile}
            onSignOut={handleSignOut}
            onToggleWishlist={handleToggleWishlist}
            onToggleCompare={handleToggleCompare}
            onAddToCart={(p, w) => handleAddToCart(p, w, 1)}
            onReorder={handleReorder}
            onAddAddress={handleAddAddress}
            onSetDefaultAddress={handleSetDefaultAddress}
            onDeleteAddress={handleDeleteAddress}
            onNavigate={navigate}
          />
        )}

        {route.page === 'wholesale' && (
          <WholesalePage
            lang={lang}
            products={products}
            onSubmitInquiry={handleSubmitWholesale}
          />
        )}

        {route.page === 'admin' && (
          <AdminDashboardPage
            lang={lang}
            products={products}
            orders={orders}
            promos={promos}
            wholesaleInquiries={wholesaleInquiries}
            cms={cmsContent}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onUpdateProductStock={handleUpdateProductStock}
            onToggleProductStockFlag={handleToggleProductStockFlag}
            onUpdateProductBasePrice={handleUpdateProductBasePrice}
            onAddProduct={handleAddProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
            onTogglePromo={handleTogglePromo}
            onAddPromo={handleAddPromo}
            onUpdateWholesaleStatus={handleUpdateWholesaleStatus}
            onUpdateCms={handleUpdateCms}
            onResetCms={handleResetCms}
            onNavigate={navigate}
          />
        )}
      </main>

      <Footer lang={lang} cms={cmsContent} onChangeLang={setLang} onNavigate={navigate} />

      <MobileBottomNav
        lang={lang}
        route={route}
        cartCount={totalCartItems}
        onNavigate={navigate}
        onOpenCart={() => setCartOpen(true)}
        onOpenSearch={() => navigate({ page: 'shop' })}
      />

      <CartCheckoutDrawer
        lang={lang}
        isOpen={cartOpen}
        items={cart}
        products={products}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={() => {
          setCartOpen(false);
          navigate({ page: 'checkout' });
        }}
        onNavigate={navigate}
      />

      {/* Quiet Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 bg-[#1E1916] text-white text-xs sm:text-sm px-4 py-3 rounded-lg shadow-lg border border-white/10 max-w-sm"
        >
          <span className="truncate">{toast.text}</span>
          {toast.actionLabel && toast.onAction && (
            <button
              type="button"
              onClick={() => {
                const action = toast.onAction;
                setToast(null);
                action?.();
              }}
              className="text-xs font-semibold text-[#D6CBB8] hover:text-white underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {toast.actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
