import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Star,
  Sun,
  User,
  X,
} from 'lucide-react';
import { AppRoute, Lang, OrderReceipt, RiceProduct, WholesaleInquiry } from '../../types';
import { toLocaleDigits } from '../../data/translations';
import { DEFAULT_FEATURE_FLAGS } from '../../utils/featureFlags';
import { ADMIN_NAV_GROUPS, AdminModuleId, AdminRole, findNavItem } from './adminNav';

interface AdminLayoutProps {
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  activeModule: AdminModuleId;
  onSelectModule: (moduleId: AdminModuleId) => void;
  currentRole: AdminRole;
  username: string;
  products: RiceProduct[];
  orders: OrderReceipt[];
  wholesaleInquiries: WholesaleInquiry[];
  onNavigateStorefront: (route: AppRoute) => void;
  onLogout: () => void;
  children: ReactNode;
}

const SIDEBAR_COLLAPSED_KEY = 'chalbari_admin_sidebar_collapsed_v1';
const ADMIN_THEME_KEY = 'chalbari_admin_theme_v1';
const ADMIN_FAVS_KEY = 'chalbari_admin_favorites_v1';
const ADMIN_RECENT_KEY = 'chalbari_admin_recent_v1';

export function AdminLayout({
  lang,
  onChangeLang,
  activeModule,
  onSelectModule,
  currentRole,
  username,
  products,
  orders,
  wholesaleInquiries,
  onNavigateStorefront,
  onLogout,
  children,
}: AdminLayoutProps) {
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(ADMIN_THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [favoriteIds, setFavoriteIds] = useState<AdminModuleId[]>(() => {
    try {
      const raw = window.localStorage.getItem(ADMIN_FAVS_KEY);
      return raw ? (JSON.parse(raw) as AdminModuleId[]) : ['dashboard', 'orders', 'products'];
    } catch {
      return ['dashboard', 'orders', 'products'];
    }
  });
  const [recentIds, setRecentIds] = useState<AdminModuleId[]>(() => {
    try {
      const raw = window.localStorage.getItem(ADMIN_RECENT_KEY);
      return raw ? (JSON.parse(raw) as AdminModuleId[]) : [];
    } catch {
      return [];
    }
  });

  // Popovers & Command Search
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_COLLAPSED_KEY, collapsed ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }, [collapsed]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ADMIN_THEME_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  // Ctrl/Cmd + K global search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setQuickCreateOpen(false);
        setNotificationsOpen(false);
        setProfileMenuOpen(false);
        setMobileDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 20);
    } else {
      setSearchQuery('');
    }
  }, [searchOpen]);

  // Permission & Feature-Flag filtered navigation groups + sidebar search
  const visibleGroups = useMemo(() => {
    const q = sidebarSearch.trim().toLowerCase();
    return ADMIN_NAV_GROUPS.filter((g) => (g.id === 'pos' ? DEFAULT_FEATURE_FLAGS.posEnabled : true))
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (item) =>
            item.roles.includes(currentRole) &&
            (!q ||
              item.labelEn.toLowerCase().includes(q) ||
              item.labelBn.toLowerCase().includes(q) ||
              item.keywords.some((k) => k.includes(q)))
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [currentRole, sidebarSearch]);

  // Live alerts from real store state
  const pendingOrdersCount = orders.filter((o) => o.status === 'pending').length;
  const lowStockProducts = products.filter((p) => !p.inStock || p.stockSacks <= 10);
  const newWholesaleCount = wholesaleInquiries.filter((w) => w.status === 'new').length;
  const totalAlerts =
    (pendingOrdersCount > 0 ? 1 : 0) +
    (lowStockProducts.length > 0 ? 1 : 0) +
    (newWholesaleCount > 0 ? 1 : 0);

  const activeNav = findNavItem(activeModule);

  const toggleGroup = (groupId: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const handleSelect = (id: AdminModuleId) => {
    onSelectModule(id);
    setMobileDrawerOpen(false);
    setSearchOpen(false);
    setRecentIds((prev) => {
      const next = [id, ...prev.filter((x) => x !== id)].slice(0, 5);
      try {
        window.localStorage.setItem(ADMIN_RECENT_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const toggleFavorite = (id: AdminModuleId) => {
    setFavoriteIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0, 8);
      try {
        window.localStorage.setItem(ADMIN_FAVS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Global search results across modules, products, and orders
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const allModules = visibleGroups.flatMap((g) =>
      g.items.map((item) => ({ ...item, groupLabel: lang === 'en' ? g.labelEn : g.labelBn }))
    );

    const moduleMatches = allModules
      .filter((m) =>
        !q
          ? m.status === 'live'
          : m.labelEn.toLowerCase().includes(q) ||
            m.labelBn.toLowerCase().includes(q) ||
            m.keywords.some((k) => k.includes(q))
      )
      .slice(0, 6);

    const productMatches = q
      ? products
          .filter(
            (p) =>
              p.name.en.toLowerCase().includes(q) ||
              p.name.bn.toLowerCase().includes(q) ||
              p.slug.toLowerCase().includes(q)
          )
          .slice(0, 4)
      : [];

    const orderMatches = q
      ? orders
          .filter(
            (o) =>
              o.id.toLowerCase().includes(q) ||
              o.customerName.toLowerCase().includes(q) ||
              o.phone.includes(q)
          )
          .slice(0, 4)
      : [];

    return { moduleMatches, productMatches, orderMatches };
  }, [lang, orders, products, searchQuery, visibleGroups]);

  const renderSidebarContent = (isCompact: boolean) => (
    <div className="flex flex-col h-full">
      {/* Brand Bar */}
      <div className="h-14 px-3 flex items-center justify-between border-b border-[var(--adm-border)] shrink-0">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
        >
          <span className="w-8 h-8 rounded-lg bg-[var(--adm-primary)] text-white flex items-center justify-center font-bold text-sm shrink-0">
            C
          </span>
          {!isCompact && (
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-[var(--adm-text)] leading-tight truncate">
                Chal Bari
              </span>
              <span className="block text-[10px] font-medium text-[var(--adm-text-muted)] truncate">
                admin.chalbari.com
              </span>
            </span>
          )}
        </button>
      </div>

      {/* Sidebar Search & Pinned Favorites */}
      {!isCompact && (
        <div className="px-2.5 pt-2.5 space-y-2 shrink-0">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[var(--adm-text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={sidebarSearch}
              onChange={(e) => setSidebarSearch(e.target.value)}
              placeholder={lang === 'en' ? 'Filter menu...' : 'মেনু খুঁজুন...'}
              className="w-full pl-8 pr-2 py-1 text-xs rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            />
          </div>
          {favoriteIds.length > 0 && !sidebarSearch.trim() && (
            <div className="flex flex-wrap gap-1">
              {favoriteIds.slice(0, 4).map((fid) => {
                const found = findNavItem(fid);
                if (!found) return null;
                return (
                  <button
                    key={fid}
                    type="button"
                    onClick={() => handleSelect(fid)}
                    className={`px-2 py-0.5 rounded text-[11px] border cursor-pointer truncate max-w-[110px] ${
                      activeModule === fid
                        ? 'bg-[var(--adm-primary-soft)] text-[var(--adm-primary)] border-[var(--adm-primary)]/30 font-semibold'
                        : 'border-[var(--adm-border)] text-[var(--adm-text-muted)] hover:text-[var(--adm-text)]'
                    }`}
                  >
                    ★ {lang === 'en' ? found.item.labelEn : found.item.labelBn}
                  </button>
                );
              })}
            </div>
          )}
          {recentIds.length > 0 && !sidebarSearch.trim() && (
            <p className="text-[10px] text-[var(--adm-text-muted)] truncate px-1">
              Recent: {recentIds.slice(0, 2).map((rid) => findNavItem(rid)?.item.labelEn ?? rid).join(' · ')}
            </p>
          )}
        </div>
      )}

      {/* Collapsible Navigation Groups */}
      <nav
        aria-label="Administration navigation"
        className="flex-1 overflow-y-auto px-2 py-3 space-y-3"
      >
        {visibleGroups.map((group) => {
          const isGroupCollapsed = Boolean(collapsedGroups[group.id]) && !isCompact;
          return (
            <div key={group.id} className="space-y-1">
              {!isCompact ? (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  className="w-full flex items-center justify-between px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--adm-text-muted)] hover:text-[var(--adm-text)] cursor-pointer"
                >
                  <span className="truncate">{lang === 'en' ? group.labelEn : group.labelBn}</span>
                  {isGroupCollapsed ? (
                    <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                </button>
              ) : (
                <div className="h-px bg-[var(--adm-border)] mx-2 my-1.5" />
              )}

              {!isGroupCollapsed && (
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeModule === item.id;
                    const label = lang === 'en' ? item.labelEn : item.labelBn;

                    let badgeCount: number | undefined;
                    if (item.id === 'orders' && pendingOrdersCount > 0) badgeCount = pendingOrdersCount;
                    if (item.id === 'products') badgeCount = products.length;
                    if (item.id === 'wholesale' && newWholesaleCount > 0) badgeCount = newWholesaleCount;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        title={isCompact ? label : undefined}
                        onClick={() => handleSelect(item.id)}
                        className={`group w-full flex items-center ${
                          isCompact ? 'justify-center px-2' : 'justify-between px-2.5'
                        } py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[var(--adm-primary-soft)] text-[var(--adm-primary)] font-semibold'
                            : 'text-[var(--adm-text)] hover:bg-[var(--adm-surface-alt)]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive
                                ? 'text-[var(--adm-primary)]'
                                : item.status === 'planned'
                                ? 'text-[var(--adm-text-muted)]/70'
                                : 'text-[var(--adm-text-muted)]'
                            }`}
                            aria-hidden="true"
                          />
                          {!isCompact && (
                            <span
                              className={`truncate ${
                                item.status === 'planned' && !isActive
                                  ? 'text-[var(--adm-text-muted)]'
                                  : ''
                              }`}
                            >
                              {label}
                            </span>
                          )}
                        </span>

                        {!isCompact && (
                          <span className="flex items-center gap-1 shrink-0">
                            <span
                              role="button"
                              tabIndex={-1}
                              onClick={(ev) => {
                                ev.stopPropagation();
                                toggleFavorite(item.id);
                              }}
                              title="Pin favorite"
                              className={`p-0.5 rounded hover:text-amber-500 ${
                                favoriteIds.includes(item.id)
                                  ? 'text-amber-500'
                                  : 'opacity-0 group-hover:opacity-60'
                              }`}
                            >
                              <Star className="w-3 h-3" />
                            </span>
                            {badgeCount !== undefined && (
                              <span className="px-1.5 py-0.5 rounded text-[11px] font-semibold tabular-nums bg-[var(--adm-surface-alt)] border border-[var(--adm-border)] text-[var(--adm-text-muted)]">
                                {toLocaleDigits(badgeCount, lang)}
                              </span>
                            )}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Bottom Storefront Link */}
      <div className="p-2 border-t border-[var(--adm-border)] shrink-0">
        <button
          type="button"
          onClick={() => onNavigateStorefront({ page: 'home' })}
          title={lang === 'en' ? 'View Storefront' : 'স্টোর দেখুন'}
          className={`w-full flex items-center ${
            isCompact ? 'justify-center px-2' : 'justify-between px-2.5'
          } py-2 rounded-lg text-xs font-medium text-[var(--adm-text)] hover:bg-[var(--adm-surface-alt)] cursor-pointer`}
        >
          <span className="flex items-center gap-2 min-w-0">
            <ExternalLink className="w-4 h-4 text-[var(--adm-primary)] shrink-0" aria-hidden="true" />
            {!isCompact && (
              <span className="truncate">{lang === 'en' ? 'View Storefront' : 'স্টোর দেখুন'}</span>
            )}
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <div
      className={`admin-shell min-h-screen flex bg-[var(--adm-bg)] text-[var(--adm-text)] ${
        darkMode ? 'admin-dark' : ''
      } ${lang === 'bn' ? 'lang-bn' : ''}`}
    >
      {/* Desktop Collapsible Sidebar (232px / 64px) */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-[var(--adm-surface)] border-r border-[var(--adm-border)] sticky top-0 h-screen transition-[width] duration-150 ${
          collapsed ? 'w-[64px]' : 'w-[232px]'
        }`}
      >
        {renderSidebarContent(collapsed)}
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[260px] max-w-[85vw] bg-[var(--adm-surface)] border-r border-[var(--adm-border)] h-full flex flex-col">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(false)}
              aria-label="Close navigation menu"
              className="absolute top-3 right-3 p-1.5 rounded-lg text-[var(--adm-text-muted)] hover:bg-[var(--adm-surface-alt)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            {renderSidebarContent(false)}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Sticky Top Navigation */}
        <header className="sticky top-0 z-30 h-14 bg-[var(--adm-surface)] border-b border-[var(--adm-border)] px-3 sm:px-5 flex items-center justify-between gap-2">
          {/* Left: Sidebar toggles + Breadcrumbs */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open navigation drawer"
              className="lg:hidden p-2 rounded-lg text-[var(--adm-text-muted)] hover:bg-[var(--adm-surface-alt)] cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden lg:inline-flex p-2 rounded-lg text-[var(--adm-text-muted)] hover:bg-[var(--adm-surface-alt)] cursor-pointer"
            >
              {collapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs min-w-0">
              <span className="hidden sm:inline text-[var(--adm-text-muted)]">
                {activeNav ? (lang === 'en' ? activeNav.group.labelEn : activeNav.group.labelBn) : 'Admin'}
              </span>
              <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-[var(--adm-text-muted)] shrink-0" />
              <span className="font-semibold text-[var(--adm-text)] truncate">
                {activeNav
                  ? lang === 'en'
                    ? activeNav.item.labelEn
                    : activeNav.item.labelBn
                  : 'Dashboard'}
              </span>
            </nav>
          </div>

          {/* Right: Global Search, Quick Create, Notifications, Lang, Theme, Profile */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Global Search (Ctrl/Cmd + K) */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 h-8 px-2.5 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] hover:border-[var(--adm-text-muted)] text-xs text-[var(--adm-text-muted)] cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden md:inline">{lang === 'en' ? 'Search...' : 'খুঁজুন...'}</span>
              <kbd className="hidden sm:inline px-1.5 py-0.5 text-[10px] font-medium rounded border border-[var(--adm-border)] bg-[var(--adm-surface)]">
                Ctrl+K
              </kbd>
            </button>

            {/* Quick Create Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setQuickCreateOpen((v) => !v);
                  setNotificationsOpen(false);
                  setProfileMenuOpen(false);
                }}
                aria-label="Quick create"
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-[var(--adm-primary)] hover:bg-[var(--adm-primary-hover)] text-white text-xs font-medium cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{lang === 'en' ? 'Create' : 'তৈরি'}</span>
              </button>
              {quickCreateOpen && (
                <div className="absolute right-0 mt-1.5 w-48 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface)] shadow-sm py-1 z-40">
                  <button
                    type="button"
                    onClick={() => {
                      setQuickCreateOpen(false);
                      handleSelect('products');
                    }}
                    className="w-full px-3 py-2 text-left text-xs text-[var(--adm-text)] hover:bg-[var(--adm-surface-alt)] cursor-pointer"
                  >
                    {lang === 'en' ? '+ Add / Edit Product' : '+ পণ্য যোগ / সম্পাদনা'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickCreateOpen(false);
                      handleSelect('coupons');
                    }}
                    className="w-full px-3 py-2 text-left text-xs text-[var(--adm-text)] hover:bg-[var(--adm-surface-alt)] cursor-pointer"
                  >
                    {lang === 'en' ? '+ New Coupon Code' : '+ নতুন কুপন কোড'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickCreateOpen(false);
                      handleSelect('cms-homepage');
                    }}
                    className="w-full px-3 py-2 text-left text-xs text-[var(--adm-text)] hover:bg-[var(--adm-surface-alt)] cursor-pointer"
                  >
                    {lang === 'en' ? '+ Edit Homepage & Slogan' : '+ হোমপেজ ও স্লোগান'}
                  </button>
                </div>
              )}
            </div>

            {/* Notification Center */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen((v) => !v);
                  setQuickCreateOpen(false);
                  setProfileMenuOpen(false);
                }}
                aria-label="Notifications"
                className="relative p-2 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface)] hover:bg-[var(--adm-surface-alt)] text-[var(--adm-text-muted)] cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                {totalAlerts > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[var(--adm-error)] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                    {totalAlerts}
                  </span>
                )}
              </button>
              {notificationsOpen && (
                <div className="absolute right-0 mt-1.5 w-72 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface)] shadow-sm p-3 space-y-2 z-40">
                  <p className="text-xs font-semibold text-[var(--adm-text)]">
                    {lang === 'en' ? 'Store Alerts' : 'স্টোর সতর্কতা'}
                  </p>
                  {totalAlerts === 0 ? (
                    <p className="text-xs text-[var(--adm-text-muted)] py-2">
                      {lang === 'en' ? 'All caught up.' : 'কোনো নতুন সতর্কতা নেই।'}
                    </p>
                  ) : (
                    <div className="space-y-1.5 text-xs">
                      {pendingOrdersCount > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setNotificationsOpen(false);
                            handleSelect('orders');
                          }}
                          className="w-full text-left p-2 rounded-lg bg-[var(--adm-surface-alt)] hover:border-[var(--adm-primary)] border border-[var(--adm-border)] cursor-pointer"
                        >
                          <span className="font-semibold text-[var(--adm-text)]">
                            {toLocaleDigits(pendingOrdersCount, lang)}{' '}
                            {lang === 'en' ? 'pending orders' : 'টি পেন্ডিং অর্ডার'}
                          </span>
                        </button>
                      )}
                      {lowStockProducts.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setNotificationsOpen(false);
                            handleSelect('inventory');
                          }}
                          className="w-full text-left p-2 rounded-lg bg-[var(--adm-surface-alt)] hover:border-[var(--adm-warning)] border border-[var(--adm-border)] cursor-pointer"
                        >
                          <span className="font-semibold text-[var(--adm-text)]">
                            {toLocaleDigits(lowStockProducts.length, lang)}{' '}
                            {lang === 'en' ? 'low-stock / out-of-stock SKUs' : 'টি পণ্যের স্টক কম'}
                          </span>
                        </button>
                      )}
                      {newWholesaleCount > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setNotificationsOpen(false);
                            handleSelect('wholesale');
                          }}
                          className="w-full text-left p-2 rounded-lg bg-[var(--adm-surface-alt)] hover:border-[var(--adm-info)] border border-[var(--adm-border)] cursor-pointer"
                        >
                          <span className="font-semibold text-[var(--adm-text)]">
                            {toLocaleDigits(newWholesaleCount, lang)}{' '}
                            {lang === 'en' ? 'new wholesale inquiries' : 'টি নতুন পাইকারি অনুরোধ'}
                          </span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Language Switcher */}
            <button
              type="button"
              onClick={() => onChangeLang(lang === 'en' ? 'bn' : 'en')}
              className="h-8 px-2 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface)] hover:bg-[var(--adm-surface-alt)] text-xs font-semibold text-[var(--adm-text)] cursor-pointer"
              title="Switch language"
            >
              {lang === 'en' ? 'বাংলা' : 'EN'}
            </button>

            {/* Theme Switcher */}
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface)] hover:bg-[var(--adm-surface-alt)] text-[var(--adm-text-muted)] cursor-pointer"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            {/* Profile Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen((v) => !v);
                  setQuickCreateOpen(false);
                  setNotificationsOpen(false);
                }}
                className="inline-flex items-center gap-1.5 h-8 pl-1.5 pr-2.5 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface)] hover:bg-[var(--adm-surface-alt)] text-xs font-medium text-[var(--adm-text)] cursor-pointer"
              >
                <span className="w-5 h-5 rounded bg-[var(--adm-primary)] text-white flex items-center justify-center text-[11px] font-semibold">
                  {username.slice(0, 1).toUpperCase()}
                </span>
                <span className="hidden sm:inline">{username}</span>
                <ChevronDown className="w-3 h-3 text-[var(--adm-text-muted)]" />
              </button>
              {profileMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-48 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface)] shadow-sm py-1 z-40">
                  <div className="px-3 py-2 border-b border-[var(--adm-border)]">
                    <p className="text-xs font-semibold text-[var(--adm-text)] flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-[var(--adm-primary)]" />
                      <span>{username}</span>
                    </p>
                    <p className="text-[11px] text-[var(--adm-text-muted)] capitalize">
                      {currentRole.replace('_', ' ')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onNavigateStorefront({ page: 'home' });
                    }}
                    className="w-full px-3 py-2 text-left text-xs text-[var(--adm-text)] hover:bg-[var(--adm-surface-alt)] flex items-center gap-2 cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[var(--adm-text-muted)]" />
                    <span>{lang === 'en' ? 'View Storefront' : 'স্টোর দেখুন'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onLogout();
                    }}
                    className="w-full px-3 py-2 text-left text-xs text-[var(--adm-error)] hover:bg-[var(--adm-surface-alt)] flex items-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{lang === 'en' ? 'Secure Logout' : 'লগ আউট'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Workspace Content */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto min-w-0">
          {children}
        </main>
      </div>

      {/* Global Search Modal (Ctrl/Cmd + K) */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-black/45"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface)] shadow-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 px-3.5 py-2.5 border-b border-[var(--adm-border)]">
              <Search className="w-4 h-4 text-[var(--adm-text-muted)] shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  lang === 'en'
                    ? 'Jump to module, product, or order...'
                    : 'মডিউল, পণ্য বা অর্ডার খুঁজুন...'
                }
                className="flex-1 bg-transparent text-sm text-[var(--adm-text)] placeholder:text-[var(--adm-text-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1 rounded text-[var(--adm-text-muted)] hover:bg-[var(--adm-surface-alt)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2 space-y-2">
              {searchResults.moduleMatches.length > 0 && (
                <div>
                  <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--adm-text-muted)]">
                    {lang === 'en' ? 'Modules' : 'মডিউল'}
                  </p>
                  {searchResults.moduleMatches.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleSelect(m.id)}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs text-[var(--adm-text)] hover:bg-[var(--adm-surface-alt)] cursor-pointer"
                    >
                      <span className="font-medium">
                        {lang === 'en' ? m.labelEn : m.labelBn}
                      </span>
                      <span className="text-[11px] text-[var(--adm-text-muted)]">
                        {m.groupLabel}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {searchResults.productMatches.length > 0 && (
                <div>
                  <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--adm-text-muted)]">
                    {lang === 'en' ? 'Products' : 'পণ্য'}
                  </p>
                  {searchResults.productMatches.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelect('products')}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs text-[var(--adm-text)] hover:bg-[var(--adm-surface-alt)] cursor-pointer"
                    >
                      <span className="font-medium">{p.name[lang]}</span>
                      <span className="text-[11px] text-[var(--adm-text-muted)] tabular-nums">
                        {p.stockSacks} sacks
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {searchResults.orderMatches.length > 0 && (
                <div>
                  <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--adm-text-muted)]">
                    {lang === 'en' ? 'Orders' : 'অর্ডার'}
                  </p>
                  {searchResults.orderMatches.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => handleSelect('orders')}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs text-[var(--adm-text)] hover:bg-[var(--adm-surface-alt)] cursor-pointer"
                    >
                      <span className="font-medium">
                        #{o.id} · {o.customerName}
                      </span>
                      <span className="text-[11px] text-[var(--adm-text-muted)]">{o.status}</span>
                    </button>
                  ))}
                </div>
              )}

              {searchResults.moduleMatches.length === 0 &&
                searchResults.productMatches.length === 0 &&
                searchResults.orderMatches.length === 0 && (
                  <p className="px-3 py-6 text-center text-xs text-[var(--adm-text-muted)]">
                    {lang === 'en' ? 'No matching results.' : 'কোনো ফলাফল পাওয়া যায়নি।'}
                  </p>
                )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
