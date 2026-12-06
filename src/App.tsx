/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import {
  AppRoute,
  CartItem,
  CustomerUser,
  DeliveryZone,
  Lang,
  OrderReceipt,
  OrderStatus,
  PackWeight,
  ProductReview,
  PromoCode,
  RiceProduct,
  SavedAddress,
  ToastMessage,
  WholesaleInquiry,
} from './types';
import {
  INITIAL_PROMO_CODES,
  INITIAL_REVIEWS,
  INITIAL_RICE_PRODUCTS,
  INITIAL_SAMPLE_ORDERS,
  INITIAL_SAVED_ADDRESSES,
  INITIAL_WHOLESALE_INQUIRIES,
} from './data/products';
import { formatWeight, UI_COPY } from './data/translations';
import { Header } from './components/Header';
import { Hero, TrustStrip } from './components/Hero';
import { CatalogSection } from './components/CatalogSection';
import { SourcingSection } from './components/SourcingSection';
import { Footer } from './components/Footer';

const ProductDetailPage = lazy(() =>
  import('./components/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const CheckoutPage = lazy(() =>
  import('./components/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const TrackOrderPage = lazy(() =>
  import('./components/TrackOrderPage').then((m) => ({ default: m.TrackOrderPage }))
);
const AccountPage = lazy(() =>
  import('./components/AccountPage').then((m) => ({ default: m.AccountPage }))
);
const WholesalePage = lazy(() =>
  import('./components/WholesalePage').then((m) => ({ default: m.WholesalePage }))
);
const HowToOrderPage = lazy(() =>
  import('./components/HowToOrderPage').then((m) => ({ default: m.HowToOrderPage }))
);
const ContactPage = lazy(() =>
  import('./components/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const AuthModal = lazy(() =>
  import('./components/AuthModal').then((m) => ({ default: m.AuthModal }))
);
const LoginPage = lazy(() =>
  import('./components/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const SignUpPage = lazy(() =>
  import('./components/SignUpPage').then((m) => ({ default: m.SignUpPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./components/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const CartCheckoutDrawer = lazy(() =>
  import('./components/CartCheckoutDrawer').then((m) => ({ default: m.CartCheckoutDrawer }))
);

const STORAGE_KEYS = {
  lang: 'chalbari_lang_v3',
  products: 'chalbari_products_v4',
  cart: 'chalbari_cart_v4',
  orders: 'chalbari_orders_v4',
  reviews: 'chalbari_reviews_v4',
  wishlist: 'chalbari_wishlist_v4',
  addresses: 'chalbari_addresses_v4',
  promos: 'chalbari_promos_v4',
  wholesale: 'chalbari_wholesale_v4',
  users: 'chalbari_users_v1',
  currentUser: 'chalbari_current_user_v1',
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
  if (clean === 'how-to-order') return { page: 'how-to-order' };
  if (clean === 'contact') return { page: 'contact' };
  if (clean === 'login') return { page: 'login' };
  if (clean === 'signup') return { page: 'signup' };
  if (clean === 'checkout') return { page: 'checkout' };
  if (clean === 'track') return { page: 'track' };
  if (clean.startsWith('track/')) {
    return { page: 'track', orderId: clean.slice('track/'.length) };
  }
  if (clean === 'account') return { page: 'account', tab: 'orders' };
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
    case 'how-to-order':
      return '#how-to-order';
    case 'contact':
      return '#contact';
    case 'login':
      return '#login';
    case 'signup':
      return '#signup';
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
    readStorage<OrderReceipt[]>(STORAGE_KEYS.orders, INITIAL_SAMPLE_ORDERS)
  );
  const [reviews, setReviews] = useState<ProductReview[]>(() =>
    readStorage<ProductReview[]>(STORAGE_KEYS.reviews, INITIAL_REVIEWS)
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.wishlist, [
      'pusti-sugondhi-chinigura-25kg',
      'johura-miniket',
    ])
  );
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>(() =>
    readStorage<SavedAddress[]>(STORAGE_KEYS.addresses, INITIAL_SAVED_ADDRESSES)
  );
  const [promos, setPromos] = useState<PromoCode[]>(() =>
    readStorage<PromoCode[]>(STORAGE_KEYS.promos, INITIAL_PROMO_CODES)
  );
  const [wholesaleInquiries, setWholesaleInquiries] = useState<WholesaleInquiry[]>(() =>
    readStorage<WholesaleInquiry[]>(STORAGE_KEYS.wholesale, INITIAL_WHOLESALE_INQUIRIES)
  );

  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [users, setUsers] = useState<CustomerUser[]>(() =>
    readStorage<CustomerUser[]>(STORAGE_KEYS.users, [])
  );
  const [currentUser, setCurrentUser] = useState<CustomerUser | null>(() =>
    readStorage<CustomerUser | null>(STORAGE_KEYS.currentUser, null)
  );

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
  useEffect(() => writeStorage(STORAGE_KEYS.users, users), [users]);
  useEffect(() => writeStorage(STORAGE_KEYS.currentUser, currentUser), [currentUser]);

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

  const handleUpdateProductBasePrice = useCallback((productId: string, newBasePrice: number) => {
    if (!Number.isFinite(newBasePrice) || newBasePrice < 50) return;
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const firstWeight = p.packs[0]?.weightKg ?? 5;
        if (firstWeight === 1) {
          return {
            ...p,
            packs: [
              { weightKg: 1, priceBdt: Math.round(newBasePrice) },
              { weightKg: 5, priceBdt: Math.round(newBasePrice * 4.8) },
              { weightKg: 10, priceBdt: Math.round(newBasePrice * 9.4) },
            ],
          };
        }
        return {
          ...p,
          packs: [
            { weightKg: 5, priceBdt: Math.round(newBasePrice) },
            { weightKg: 10, priceBdt: Math.round(newBasePrice * 1.94) },
            { weightKg: 25, priceBdt: Math.round(newBasePrice * 4.65) },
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

  const handleTogglePromo = useCallback((code: string) => {
    setPromos((prev) =>
      prev.map((p) => (p.code === code ? { ...p, active: !p.active } : p))
    );
  }, []);

  const handleUpdateWholesaleStatus = useCallback(
    (id: string, status: WholesaleInquiry['status']) => {
      setWholesaleInquiries((prev) =>
        prev.map((w) => (w.id === id ? { ...w, status } : w))
      );
    },
    []
  );

  const handleSignUp = useCallback(
    (payload: {
      fullName: string;
      phone: string;
      email: string;
      password: string;
      zone: DeliveryZone;
    }): { ok: boolean; error?: string } => {
      const exists = users.some(
        (u) =>
          u.phone === payload.phone ||
          (payload.email && u.email.toLowerCase() === payload.email.toLowerCase())
      );
      if (exists) {
        return {
          ok: false,
          error:
            lang === 'en'
              ? 'An account with this phone or email already exists.'
              : 'এই মোবাইল নম্বর বা ইমেইল দিয়ে আগেই অ্যাকাউন্ট খোলা হয়েছে।',
        };
      }
      const created: CustomerUser = {
        id: `usr-${Date.now().toString(36)}`,
        fullName: payload.fullName,
        phone: payload.phone,
        email: payload.email,
        password: payload.password,
        zone: payload.zone,
        createdAt: new Date().toISOString(),
      };
      setUsers((prev) => [created, ...prev]);
      setCurrentUser(created);
      showToast(
        lang === 'en'
          ? `Welcome to চালবাড়ি, ${created.fullName}!`
          : `চালবাড়িতে স্বাগতম, ${created.fullName}!`
      );
      return { ok: true };
    },
    [lang, showToast, users]
  );

  const handleLogin = useCallback(
    (identifier: string, password: string): { ok: boolean; error?: string } => {
      const clean = identifier.trim().toLowerCase();
      const found = users.find(
        (u) =>
          (u.phone === identifier.trim() || u.email.toLowerCase() === clean) &&
          u.password === password
      );
      if (!found) {
        return {
          ok: false,
          error:
            lang === 'en'
              ? 'Invalid mobile number/email or password.'
              : 'মোবাইল নম্বর/ইমেইল বা পাসওয়ার্ড সঠিক নয়।',
        };
      }
      setCurrentUser(found);
      showToast(
        lang === 'en'
          ? `Signed in as ${found.fullName}`
          : `${found.fullName} হিসেবে লগ ইন হয়েছে`
      );
      return { ok: true };
    },
    [lang, showToast, users]
  );

  const handleLogout = useCallback(() => {
    setCurrentUser(null);
    showToast(lang === 'en' ? 'Logged out.' : 'লগ আউট হয়েছে।');
  }, [lang, showToast]);

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const activeProduct =
    route.page === 'product'
      ? products.find((p) => p.slug === route.slug) ?? products[0]
      : null;

  return (
    <div
      className={`min-h-screen flex flex-col bg-[#F3FAF5] text-[#12261B] ${lang === 'bn' ? 'lang-bn' : ''
        }`}
    >
      <Header
        lang={lang}
        route={route}
        cartCount={totalCartItems}
        wishlistCount={wishlistIds.length}
        isSignedIn={Boolean(currentUser)}
        onNavigate={navigate}
        onOpenCart={() => setCartOpen(true)}
        onOpenAccount={() => setAuthModalOpen(true)}
      />

      {/* Quiet Sub-Bar Language Switcher on non-Home pages so EN/বাংলা stays reachable everywhere */}
      {route.page !== 'home' && (
        <div className="border-b border-[#CCE5D4] bg-[#F3FAF5]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4">
            <p className="text-xs text-[#4A6355]">
              {lang === 'en'
                ? 'Free Dhaka delivery on orders ৳2,500+ · COD · bKash · Nagad'
                : '৳২,৫০০+ অর্ডারে ঢাকায় ফ্রি ডেলিভারি · ক্যাশ · বিকাশ · নগদ'}
            </p>
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center p-0.5 rounded-lg bg-[#E6F4EA] border border-[#CCE5D4]"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md cursor-pointer ${lang === 'en' ? 'bg-white text-[#12261B] shadow-xs' : 'text-[#4A6355]'
                  }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('bn')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md cursor-pointer ${lang === 'bn' ? 'bg-white text-[#12261B] shadow-xs' : 'text-[#4A6355]'
                  }`}
              >
                বাংলা
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1">
        <Suspense
          fallback={
            <div className="py-20 text-center text-sm text-[#4A6355]">
              {lang === 'en' ? 'Loading...' : 'লোড হচ্ছে...'}
            </div>
          }
        >
        {route.page === 'home' && (
          <>
            <Hero lang={lang} onChangeLang={setLang} onNavigate={navigate} />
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
            <TrustStrip lang={lang} />
            <SourcingSection lang={lang} />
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

        {route.page === 'how-to-order' && (
          <HowToOrderPage lang={lang} onNavigate={navigate} />
        )}

        {route.page === 'contact' && <ContactPage lang={lang} onNavigate={navigate} />}

        {route.page === 'login' && (
          <LoginPage lang={lang} onLogin={handleLogin} onNavigate={navigate} />
        )}

        {route.page === 'signup' && (
          <SignUpPage lang={lang} onSignUp={handleSignUp} onNavigate={navigate} />
        )}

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
            orders={orders}
            products={products}
            reviews={reviews}
            wishlistIds={wishlistIds}
            compareIds={compareIds}
            savedAddresses={savedAddresses}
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
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onUpdateProductStock={handleUpdateProductStock}
            onToggleProductStockFlag={handleToggleProductStockFlag}
            onUpdateProductBasePrice={handleUpdateProductBasePrice}
            onAddProduct={handleAddProduct}
            onTogglePromo={handleTogglePromo}
            onUpdateWholesaleStatus={handleUpdateWholesaleStatus}
          />
        )}
        </Suspense>
      </main>

      <Footer lang={lang} onChangeLang={setLang} onNavigate={navigate} />

      <Suspense fallback={null}>
        {cartOpen && (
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
        )}

        {authModalOpen && (
          <AuthModal
            lang={lang}
            isOpen={authModalOpen}
            currentUser={currentUser}
            onClose={() => setAuthModalOpen(false)}
            onNavigate={navigate}
            onLogout={handleLogout}
          />
        )}
      </Suspense>

      {/* Quiet Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 bg-[#12261B] text-white text-xs sm:text-sm px-4 py-3 rounded-lg shadow-lg border border-white/10 max-w-sm"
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
              className="text-xs font-semibold text-[#A7D7BE] hover:text-white underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {toast.actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
