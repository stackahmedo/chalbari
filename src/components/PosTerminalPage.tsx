import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Barcode,
  CheckCircle2,
  Clock,
  PauseCircle,
  PlayCircle,
  Printer,
  Search,
  Trash2,
  User,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import {
  AppRoute,
  CustomerRecord,
  Lang,
  LooseRiceStock,
  OrderReceipt,
  PosCartLine,
  PosHeldTransaction,
  PosPaymentSplit,
  PosRegister,
  PosShift,
  RiceCategory,
  RiceProduct,
} from '../types';
import { formatBDT } from '../data/translations';
import { getAvailableStock } from '../utils/inventorySync';
import { resolveCatalogUnitPrice } from '../utils/pricing';
import {
  calculateSplitPayment,
  gramsToKg,
  lookupProductByBarcodeOrSku,
  validateCashierDiscount,
} from '../utils/posEngine';

interface PosTerminalPageProps {
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  products: RiceProduct[];
  looseStock: LooseRiceStock[];
  customers: CustomerRecord[];
  registers: PosRegister[];
  activeShift: PosShift | null;
  heldTransactions: PosHeldTransaction[];
  onOpenShift: (registerId: string, openingCashBdt: number, cashierName: string) => void;
  onCloseShift: (shiftId: string, actualCashBdt: number, notes: string) => void;
  onHoldTransaction: (held: PosHeldTransaction) => void;
  onDeleteHeldTransaction: (id: string) => void;
  onCompletePosSale: (params: {
    lines: PosCartLine[];
    customer?: CustomerRecord;
    discountBdt: number;
    splits: PosPaymentSplit[];
    changeDueBdt: number;
    isWholesale: boolean;
    notes: string;
  }) => { ok: boolean; order?: OrderReceipt; error?: string };
  onNavigate: (route: AppRoute) => void;
}

const POS_DRAFT_CART_KEY = 'chalbari_pos_draft_cart_v1';

export function PosTerminalPage({
  lang,
  onChangeLang,
  products,
  looseStock,
  customers,
  registers,
  activeShift,
  heldTransactions,
  onOpenShift,
  onCloseShift,
  onHoldTransaction,
  onDeleteHeldTransaction,
  onCompletePosSale,
  onNavigate,
}: PosTerminalPageProps) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<RiceCategory>('all');
  const [isWholesale, setIsWholesale] = useState(false);
  const [cart, setCart] = useState<PosCartLine[]>(() => {
    try {
      const raw = window.localStorage.getItem(POS_DRAFT_CART_KEY);
      return raw ? (JSON.parse(raw) as PosCartLine[]) : [];
    } catch {
      return [];
    }
  });
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [discountBdt, setDiscountBdt] = useState(0);
  const [managerApprovedDiscount, setManagerApprovedDiscount] = useState(false);
  const [txNotes, setTxNotes] = useState('');

  // Shift & Hardware/Connection state
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [clock, setClock] = useState(() => new Date().toLocaleTimeString());
  const [openShiftModal, setOpenShiftModal] = useState(false);
  const [closeShiftModal, setCloseShiftModal] = useState(false);
  const [shiftRegId, setShiftRegId] = useState(registers[0]?.id ?? 'reg-1');
  const [shiftCashier, setShiftCashier] = useState('tohriyo');
  const [shiftOpeningCash, setShiftOpeningCash] = useState(2000);
  const [shiftActualCash, setShiftActualCash] = useState(0);
  const [shiftCloseNotes, setShiftCloseNotes] = useState('');

  // Payment & Receipt modals
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [heldModalOpen, setHeldModalOpen] = useState(false);
  const [cashTendered, setCashTendered] = useState(0);
  const [bkashAmount, setBkashAmount] = useState(0);
  const [nagadAmount, setNagadAmount] = useState(0);
  const [creditAmount, setCreditAmount] = useState(0);
  const [payError, setPayError] = useState<string | null>(null);

  const [lastReceipt, setLastReceipt] = useState<{
    order: OrderReceipt;
    changeDueBdt: number;
    lines: PosCartLine[];
  } | null>(null);
  const [receiptPaper, setReceiptPaper] = useState<'80mm' | '58mm' | 'a4'>('80mm');
  const [scanToast, setScanToast] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const customerSelectRef = useRef<HTMLSelectElement>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(POS_DRAFT_CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    const t = window.setInterval(() => setClock(new Date().toLocaleTimeString()), 1000);
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.clearInterval(t);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Keyboard shortcuts (F2, F3, F4, F6, F8, F9, Esc)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'F2') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'F3') {
        e.preventDefault();
        customerSelectRef.current?.focus();
      } else if (e.key === 'F4') {
        e.preventDefault();
        if (cart.length > 0) handleHoldCurrent();
      } else if (e.key === 'F6') {
        e.preventDefault();
        setHeldModalOpen(true);
      } else if (e.key === 'F8') {
        e.preventDefault();
        if (cart.length > 0) openPaymentDialog();
      } else if (e.key === 'F9') {
        e.preventDefault();
        if (lastReceipt) window.print();
      } else if (e.key === 'Escape') {
        setPayModalOpen(false);
        setHeldModalOpen(false);
        setOpenShiftModal(false);
        setCloseShiftModal(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const activeProducts = useMemo(
    () =>
      products.filter((p) => {
        if (p.status === 'archived' || p.status === 'draft') return false;
        if (catFilter !== 'all' && p.category !== catFilter) return false;
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
          p.name.en.toLowerCase().includes(q) ||
          p.name.bn.toLowerCase().includes(q) ||
          (p.sku ?? '').toLowerCase().includes(q) ||
          (p.barcode ?? '').toLowerCase().includes(q)
        );
      }),
    [products, catFilter, search]
  );

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId);
  const subtotalBdt = cart.reduce((s, l) => s + l.unitPriceBdt * l.quantity, 0);
  const totalPayableBdt = Math.max(0, subtotalBdt - discountBdt);

  const addPackagedToCart = (prod: RiceProduct, weightKg?: number) => {
    const pack =
      (weightKg ? prod.packs.find((pk) => pk.weightKg === weightKg) : prod.packs[0]) ??
      prod.packs[0];
    if (!pack) return;
    const key = `${prod.id}-${pack.weightKg}-pkg`;
    const price = resolveCatalogUnitPrice(prod, pack.weightKg, 1, isWholesale);

    setCart((prev) => {
      const idx = prev.findIndex((l) => l.key === key);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [
        ...prev,
        {
          key,
          productId: prod.id,
          name: prod.name,
          sku: prod.sku ?? prod.id.toUpperCase(),
          unit: 'sack',
          weightKgPerUnit: pack.weightKg,
          quantity: 1,
          unitPriceBdt: price,
          discountBdt: 0,
        },
      ];
    });
  };

  const addLooseToCart = (loose: LooseRiceStock, kgQty: number) => {
    const key = `${loose.productId}-loose`;
    setCart((prev) => {
      const idx = prev.findIndex((l) => l.key === key);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          quantity: Math.round((next[idx].quantity + kgQty) * 100) / 100,
        };
        return next;
      }
      return [
        ...prev,
        {
          key,
          productId: loose.productId,
          name: loose.productName,
          sku: `${loose.productId.slice(0, 6).toUpperCase()}-LOOSE`,
          unit: 'kg',
          weightKgPerUnit: 1,
          quantity: kgQty,
          unitPriceBdt: loose.sellingPerKgBdt,
          discountBdt: 0,
          isLoose: true,
        },
      ];
    });
  };

  const handleBarcodeSubmit = (e: FormEvent) => {
    e.preventDefault();
    const matched = lookupProductByBarcodeOrSku(products, search);
    if (matched) {
      addPackagedToCart(matched);
      setScanToast(`Added ${matched.name[lang]}`);
      setSearch('');
      window.setTimeout(() => setScanToast(null), 1800);
    } else if (search.trim()) {
      setScanToast(`No barcode/SKU match for "${search.trim()}"`);
      window.setTimeout(() => setScanToast(null), 2000);
    }
  };

  const handleHoldCurrent = () => {
    if (cart.length === 0) return;
    onHoldTransaction({
      id: `hold-${Date.now().toString().slice(-5)}`,
      reference: `H-${Date.now().toString().slice(-4)}`,
      customerName: selectedCustomer?.name ?? 'Walk-in Customer',
      lines: cart,
      notes: txNotes,
      cashierName: activeShift?.cashierName ?? 'tohriyo',
      heldAt: new Date().toISOString(),
    });
    setCart([]);
    setDiscountBdt(0);
    setTxNotes('');
  };

  const openPaymentDialog = () => {
    setPayError(null);
    setCashTendered(totalPayableBdt);
    setBkashAmount(0);
    setNagadAmount(0);
    setCreditAmount(0);
    setPayModalOpen(true);
  };

  const handleConfirmPayment = (e: FormEvent) => {
    e.preventDefault();
    setPayError(null);

    if (!isOnline) {
      setPayError('Offline: reconnect to validate server stock before completing sale.');
      return;
    }
    if (!activeShift) {
      setPayError('Open a cashier shift before completing sales.');
      return;
    }

    const discCheck = validateCashierDiscount({
      subtotalBdt,
      discountBdt,
      maxCashierPct: 10,
      managerApproved: managerApprovedDiscount,
    });
    if (!discCheck.valid) {
      setPayError(discCheck.reason ?? 'Discount exceeds limit.');
      return;
    }

    const splits: PosPaymentSplit[] = [];
    if (cashTendered > 0) splits.push({ method: 'cash', amountBdt: cashTendered });
    if (bkashAmount > 0) splits.push({ method: 'bkash', amountBdt: bkashAmount });
    if (nagadAmount > 0) splits.push({ method: 'nagad', amountBdt: nagadAmount });
    if (creditAmount > 0) splits.push({ method: 'credit', amountBdt: creditAmount });

    const payCheck = calculateSplitPayment({
      totalPayableBdt,
      splits,
      hasRegisteredCustomer: Boolean(selectedCustomer),
    });
    if (!payCheck.valid) {
      setPayError(payCheck.error ?? 'Invalid payment allocation.');
      return;
    }

    const saleRes = onCompletePosSale({
      lines: cart,
      customer: selectedCustomer,
      discountBdt,
      splits,
      changeDueBdt: payCheck.changeDueBdt,
      isWholesale,
      notes: txNotes,
    });

    if (!saleRes.ok || !saleRes.order) {
      setPayError(saleRes.error ?? 'Failed to commit POS sale.');
      return;
    }

    setLastReceipt({
      order: saleRes.order,
      changeDueBdt: payCheck.changeDueBdt,
      lines: cart,
    });
    setCart([]);
    setDiscountBdt(0);
    setManagerApprovedDiscount(false);
    setTxNotes('');
    setPayModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F5F7F6] text-[#202124] flex flex-col">
      {/* Top Bar */}
      <header className="print:hidden h-14 bg-white border-b border-[#DADCE0] px-3 sm:px-5 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'admin' })}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#DADCE0] text-xs font-medium hover:bg-[#F5F7F6] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Admin</span>
          </button>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#188038] truncate">Chal Bari POS</p>
            <p className="text-[11px] text-[#5F6368] truncate">
              {activeShift
                ? `${activeShift.registerName} · ${activeShift.cashierName}`
                : 'No Active Shift'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span
            className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium ${
              isOnline ? 'bg-[#E6F4EA] text-[#188038]' : 'bg-red-50 text-[#D93025]'
            }`}
          >
            {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
            <span className="hidden sm:inline">{isOnline ? 'Online' : 'Offline'}</span>
          </span>

          <span className="hidden md:inline-flex items-center gap-1 text-[#5F6368] tabular-nums">
            <Clock className="w-3.5 h-3.5" />
            <span>{clock}</span>
          </span>

          {!activeShift ? (
            <button
              type="button"
              onClick={() => setOpenShiftModal(true)}
              className="px-3 py-1.5 rounded-lg bg-[#188038] text-white font-semibold cursor-pointer"
            >
              Open Shift
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setShiftActualCash(activeShift.expectedCashBdt);
                setCloseShiftModal(true);
              }}
              className="px-3 py-1.5 rounded-lg border border-[#DADCE0] bg-[#F8FAF9] font-medium cursor-pointer"
            >
              Close Shift
            </button>
          )}

          <button
            type="button"
            onClick={() => onChangeLang(lang === 'en' ? 'bn' : 'en')}
            className="px-2 py-1.5 rounded-lg border border-[#DADCE0] font-semibold cursor-pointer"
          >
            {lang === 'en' ? 'বাংলা' : 'EN'}
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="print:hidden flex-1 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-4 p-3 sm:p-4 max-w-[1600px] w-full mx-auto">
        {/* LEFT: Product Search, Scanner, Categories, Packaged & Loose Rice */}
        <div className="space-y-3 min-w-0">
          <form onSubmit={handleBarcodeSubmit} className="flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-[#5F6368] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search rice (EN/বাংলা), SKU, or scan barcode [F2]..."
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#188038]"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#DADCE0] bg-white text-xs font-semibold cursor-pointer"
            >
              <Barcode className="w-4 h-4 text-[#188038]" />
              <span>Scan / Lookup</span>
            </button>
          </form>

          {scanToast && (
            <div className="px-3 py-2 rounded-lg bg-[#E6F4EA] text-[#188038] text-xs font-semibold">
              {scanToast}
            </div>
          )}

          <div className="flex flex-wrap gap-1.5 text-xs">
            {(['all', 'miniket', 'nazirshail', 'chinigura', 'fiber', 'basmati'] as RiceCategory[]).map(
              (c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCatFilter(c)}
                  className={`px-3 py-1.5 rounded-lg border capitalize cursor-pointer ${
                    catFilter === c
                      ? 'bg-[#188038] text-white border-[#188038]'
                      : 'bg-white border-[#DADCE0] text-[#5F6368]'
                  }`}
                >
                  {c}
                </button>
              )
            )}
          </div>

          {/* Packaged Rice Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2.5">
            {activeProducts.map((p) => {
              const avail = getAvailableStock(p);
              return (
                <div
                  key={p.id}
                  className="bg-white border border-[#DADCE0] rounded-lg p-2.5 flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <img
                        src={p.image}
                        alt={p.name[lang]}
                        className="w-10 h-10 rounded object-cover border border-[#DADCE0] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">{p.name[lang]}</p>
                        <p className="text-[11px] text-[#5F6368] tabular-nums">
                          {avail} sacks avail
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {p.packs.map((pk) => (
                      <button
                        key={pk.weightKg}
                        type="button"
                        disabled={avail <= 0}
                        onClick={() => addPackagedToCart(p, pk.weightKg)}
                        className="flex-1 min-w-[60px] py-1.5 px-1.5 rounded bg-[#E6F4EA] hover:bg-[#188038] hover:text-white text-[#188038] text-[11px] font-semibold tabular-nums disabled:opacity-40 cursor-pointer transition-colors"
                      >
                        {pk.weightKg}kg · ৳{pk.priceBdt}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Loose Rice Fractional Kg Section */}
          {looseStock.length > 0 && (
            <div className="bg-white border border-[#DADCE0] rounded-lg p-3 space-y-2">
              <p className="text-xs font-semibold text-[#202124]">
                Loose Rice Counter (Fractional Weight)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {looseStock.map((l) => (
                  <div
                    key={l.productId}
                    className="p-2.5 rounded border border-[#DADCE0] bg-[#F8FAF9] flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{l.productName[lang]}</p>
                      <p className="text-[11px] text-[#5F6368] tabular-nums">
                        {gramsToKg(l.availableGrams)} kg avail · ৳{l.sellingPerKgBdt}/kg
                      </p>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      {[0.5, 1, 2, 5].map((w) => (
                        <button
                          key={w}
                          type="button"
                          disabled={l.availableGrams < w * 1000}
                          onClick={() => addLooseToCart(l, w)}
                          className="px-2 py-1 rounded bg-[#188038] text-white text-[11px] font-semibold disabled:opacity-40 cursor-pointer"
                        >
                          +{w}kg
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: POS Cart & Payment Trigger */}
        <aside className="bg-white border border-[#DADCE0] rounded-lg p-4 flex flex-col justify-between space-y-3 h-fit lg:sticky lg:top-16">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold">Current Sale ({cart.length})</span>
              <div className="flex items-center gap-1 text-xs">
                <button
                  type="button"
                  onClick={() => setIsWholesale((w) => !w)}
                  className={`px-2 py-1 rounded border font-medium cursor-pointer ${
                    isWholesale
                      ? 'bg-[#E6F4EA] text-[#188038] border-[#188038]/30'
                      : 'bg-[#F8FAF9] border-[#DADCE0]'
                  }`}
                >
                  {isWholesale ? 'Wholesale' : 'Retail'}
                </button>
                <button
                  type="button"
                  onClick={() => setHeldModalOpen(true)}
                  className="px-2 py-1 rounded border border-[#DADCE0] bg-[#F8FAF9] cursor-pointer"
                >
                  Held ({heldTransactions.length})
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <User className="w-3.5 h-3.5 text-[#5F6368] shrink-0" />
              <select
                ref={customerSelectRef}
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="flex-1 px-2.5 py-1.5 rounded border border-[#DADCE0] bg-[#F8FAF9]"
              >
                <option value="">Walk-in Customer (Anonymous)</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.phone})
                  </option>
                ))}
              </select>
            </div>

            <div className="divide-y divide-[#DADCE0] max-h-[280px] overflow-y-auto text-xs">
              {cart.length === 0 ? (
                <p className="py-8 text-center text-[#5F6368]">
                  Tap a rice pack or scan barcode to add items.
                </p>
              ) : (
                cart.map((line) => (
                  <div key={line.key} className="py-2 flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold truncate">{line.name[lang]}</p>
                      <p className="text-[11px] text-[#5F6368] tabular-nums">
                        {line.isLoose ? `${line.quantity} kg` : `${line.weightKgPerUnit}kg × ${line.quantity}`} · ৳
                        {line.unitPriceBdt}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="font-semibold tabular-nums">
                        {formatBDT(Math.round(line.unitPriceBdt * line.quantity), lang)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setCart((prev) => prev.filter((l) => l.key !== line.key))}
                        className="p-1 text-[#D93025] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-[#DADCE0] space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#5F6368]">Discount (৳)</span>
              <input
                type="number"
                min={0}
                value={discountBdt}
                onChange={(e) => setDiscountBdt(Math.max(0, Number(e.target.value) || 0))}
                className="w-24 px-2 py-1 rounded border border-[#DADCE0] bg-[#F8FAF9] text-right tabular-nums"
              />
            </div>
            <label className="inline-flex items-center gap-1.5 text-[11px] text-[#5F6368]">
              <input
                type="checkbox"
                checked={managerApprovedDiscount}
                onChange={(e) => setManagerApprovedDiscount(e.target.checked)}
              />
              <span>Manager approval (&gt;10% discount)</span>
            </label>

            <div className="flex justify-between text-base font-bold pt-1">
              <span>Total Payable</span>
              <span className="text-[#188038] tabular-nums">{formatBDT(totalPayableBdt, lang)}</span>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                disabled={cart.length === 0}
                onClick={handleHoldCurrent}
                className="py-2 rounded-lg border border-[#DADCE0] font-medium flex items-center justify-center gap-1 disabled:opacity-40 cursor-pointer"
              >
                <PauseCircle className="w-3.5 h-3.5" />
                <span>Hold [F4]</span>
              </button>
              <button
                type="button"
                disabled={cart.length === 0}
                onClick={() => {
                  setCart([]);
                  setDiscountBdt(0);
                }}
                className="py-2 rounded-lg border border-red-200 text-[#D93025] font-medium disabled:opacity-40 cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                disabled={cart.length === 0}
                onClick={openPaymentDialog}
                className="py-2 rounded-lg bg-[#188038] text-white font-semibold disabled:opacity-40 cursor-pointer"
              >
                Pay [F8]
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Bottom Shortcut Bar */}
      <footer className="print:hidden bg-white border-t border-[#DADCE0] px-4 py-1.5 text-[11px] text-[#5F6368] flex flex-wrap gap-4 justify-center">
        <span>F2: Search/Scan</span>
        <span>F3: Customer</span>
        <span>F4: Hold</span>
        <span>F6: Resume</span>
        <span>F8: Pay</span>
        <span>F9: Print Last Receipt</span>
      </footer>

      {/* OPEN SHIFT MODAL */}
      {openShiftModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/50">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onOpenShift(shiftRegId, shiftOpeningCash, shiftCashier);
              setOpenShiftModal(false);
            }}
            className="w-full max-w-sm rounded-lg bg-white border border-[#DADCE0] p-5 space-y-3 text-xs"
          >
            <h2 className="text-sm font-semibold">Open Cashier Shift</h2>
            <select
              value={shiftRegId}
              onChange={(e) => setShiftRegId(e.target.value)}
              className="w-full px-2.5 py-2 rounded border border-[#DADCE0] bg-[#F8FAF9]"
            >
              {registers.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={shiftCashier}
              onChange={(e) => setShiftCashier(e.target.value)}
              placeholder="Cashier Name"
              className="w-full px-2.5 py-2 rounded border border-[#DADCE0] bg-[#F8FAF9]"
            />
            <div>
              <label className="block text-[#5F6368] mb-1">Opening Cash Float (৳)</label>
              <input
                type="number"
                min={0}
                value={shiftOpeningCash}
                onChange={(e) => setShiftOpeningCash(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-2.5 py-2 rounded border border-[#DADCE0] bg-[#F8FAF9] tabular-nums"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setOpenShiftModal(false)}
                className="flex-1 py-2 rounded border border-[#DADCE0] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2 rounded bg-[#188038] text-white font-semibold cursor-pointer"
              >
                Start Shift
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CLOSE SHIFT MODAL */}
      {closeShiftModal && activeShift && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/50">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onCloseShift(activeShift.id, shiftActualCash, shiftCloseNotes);
              setCloseShiftModal(false);
            }}
            className="w-full max-w-sm rounded-lg bg-white border border-[#DADCE0] p-5 space-y-3 text-xs"
          >
            <h2 className="text-sm font-semibold">Close Shift · {activeShift.registerName}</h2>
            <p className="text-[#5F6368]">
              Expected Drawer Cash:{' '}
              <strong className="text-[#202124]">{formatBDT(activeShift.expectedCashBdt, lang)}</strong>
            </p>
            <div>
              <label className="block text-[#5F6368] mb-1">Actual Counted Cash (৳)</label>
              <input
                type="number"
                min={0}
                value={shiftActualCash}
                onChange={(e) => setShiftActualCash(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-2.5 py-2 rounded border border-[#DADCE0] bg-[#F8FAF9] tabular-nums"
              />
            </div>
            <p className="font-semibold tabular-nums">
              Difference: {formatBDT(shiftActualCash - activeShift.expectedCashBdt, lang)}
            </p>
            <input
              type="text"
              value={shiftCloseNotes}
              onChange={(e) => setShiftCloseNotes(e.target.value)}
              placeholder="Shift notes..."
              className="w-full px-2.5 py-2 rounded border border-[#DADCE0] bg-[#F8FAF9]"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setCloseShiftModal(false)}
                className="flex-1 py-2 rounded border border-[#DADCE0] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2 rounded bg-[#188038] text-white font-semibold cursor-pointer"
              >
                Reconcile & Close
              </button>
            </div>
          </form>
        </div>
      )}

      {/* PAYMENT SPLIT & CASH DENOMINATION MODAL */}
      {payModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/50">
          <form
            onSubmit={handleConfirmPayment}
            className="w-full max-w-md rounded-lg bg-white border border-[#DADCE0] p-5 space-y-3.5 text-xs"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">
                Payment · {formatBDT(totalPayableBdt, lang)}
              </h2>
              <button type="button" onClick={() => setPayModalOpen(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[100, 200, 500, 1000].map((denom) => (
                <button
                  key={denom}
                  type="button"
                  onClick={() => setCashTendered((c) => c + denom)}
                  className="px-2.5 py-1 rounded border border-[#DADCE0] bg-[#F8FAF9] font-semibold tabular-nums cursor-pointer"
                >
                  +৳{denom}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setCashTendered(totalPayableBdt);
                  setBkashAmount(0);
                  setNagadAmount(0);
                  setCreditAmount(0);
                }}
                className="px-2.5 py-1 rounded bg-[#E6F4EA] text-[#188038] font-semibold cursor-pointer"
              >
                Exact Cash
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[#5F6368] mb-1">Cash Tendered (৳)</label>
                <input
                  type="number"
                  min={0}
                  value={cashTendered}
                  onChange={(e) => setCashTendered(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-2.5 py-1.5 rounded border border-[#DADCE0] bg-[#F8FAF9] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[#5F6368] mb-1">bKash Merchant (৳)</label>
                <input
                  type="number"
                  min={0}
                  value={bkashAmount}
                  onChange={(e) => setBkashAmount(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-2.5 py-1.5 rounded border border-[#DADCE0] bg-[#F8FAF9] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[#5F6368] mb-1">Nagad Merchant (৳)</label>
                <input
                  type="number"
                  min={0}
                  value={nagadAmount}
                  onChange={(e) => setNagadAmount(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-2.5 py-1.5 rounded border border-[#DADCE0] bg-[#F8FAF9] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[#5F6368] mb-1">Customer Credit / Due (৳)</label>
                <input
                  type="number"
                  min={0}
                  value={creditAmount}
                  onChange={(e) => setCreditAmount(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-2.5 py-1.5 rounded border border-[#DADCE0] bg-[#F8FAF9] tabular-nums"
                />
              </div>
            </div>

            <div className="p-2.5 rounded bg-[#F8FAF9] border border-[#DADCE0] flex justify-between font-semibold">
              <span>Change Due</span>
              <span className="text-[#188038] tabular-nums">
                {formatBDT(
                  Math.max(0, cashTendered - Math.max(0, totalPayableBdt - bkashAmount - nagadAmount - creditAmount)),
                  lang
                )}
              </span>
            </div>

            {payError && <p className="text-[#D93025] font-medium">{payError}</p>}

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#188038] text-white font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Complete Sale & Generate Receipt</span>
            </button>
          </form>
        </div>
      )}

      {/* HELD TRANSACTIONS MODAL */}
      {heldModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/50">
          <div className="w-full max-w-md rounded-lg bg-white border border-[#DADCE0] p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Held Transactions</h2>
              <button type="button" onClick={() => setHeldModalOpen(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            {heldTransactions.length === 0 ? (
              <p className="text-[#5F6368] py-4 text-center">No held transactions.</p>
            ) : (
              <div className="divide-y divide-[#DADCE0]">
                {heldTransactions.map((h) => (
                  <div key={h.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold">
                        {h.reference} · {h.customerName}
                      </p>
                      <p className="text-[11px] text-[#5F6368]">{h.lines.length} items</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCart(h.lines);
                        setTxNotes(h.notes);
                        onDeleteHeldTransaction(h.id);
                        setHeldModalOpen(false);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#188038] text-white font-medium cursor-pointer"
                    >
                      <PlayCircle className="w-3.5 h-3.5" />
                      <span>Resume</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* THERMAL RECEIPT MODAL (58mm / 80mm / A4) */}
      {lastReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/50 print:static print:bg-white print:p-0">
          <div className="w-full max-w-md rounded-lg bg-white border border-[#DADCE0] overflow-hidden print:border-0">
            <div className="print:hidden px-4 py-2.5 border-b border-[#DADCE0] bg-[#F5F7F6] flex items-center justify-between text-xs">
              <div className="flex gap-1">
                {(['80mm', '58mm', 'a4'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setReceiptPaper(sz)}
                    className={`px-2 py-1 rounded uppercase cursor-pointer ${
                      receiptPaper === sz ? 'bg-[#188038] text-white' : 'bg-white border border-[#DADCE0]'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#188038] text-white font-semibold cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLastReceipt(null)}
                  className="p-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              className={`mx-auto p-4 space-y-2 text-xs ${
                receiptPaper === '58mm'
                  ? 'max-w-[220px] text-[11px]'
                  : receiptPaper === '80mm'
                  ? 'max-w-[300px]'
                  : 'max-w-[680px] text-sm'
              }`}
            >
              <div className="text-center border-b border-dashed border-[#DADCE0] pb-2">
                <p className="font-bold text-sm">চালবাড়ি · Chal Bari</p>
                <p className="text-[11px] text-[#5F6368]">Saidpur Pourashava · 01302-059685</p>
                <p className="text-[11px] font-mono">Receipt #{lastReceipt.order.id}</p>
              </div>
              <div className="divide-y divide-dashed divide-[#DADCE0]">
                {lastReceipt.lines.map((l) => (
                  <div key={l.key} className="py-1 flex justify-between">
                    <span>
                      {l.name[lang]} ({l.quantity}
                      {l.isLoose ? 'kg' : `×${l.weightKgPerUnit}kg`})
                    </span>
                    <span className="tabular-nums font-semibold">
                      {formatBDT(Math.round(l.unitPriceBdt * l.quantity), lang)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-dashed border-[#DADCE0] pt-2 space-y-1 font-semibold">
                <div className="flex justify-between">
                  <span>Total</span>
                  <span className="tabular-nums">{formatBDT(lastReceipt.order.totalBdt, lang)}</span>
                </div>
                <div className="flex justify-between text-[11px] font-normal">
                  <span>Change Due</span>
                  <span className="tabular-nums">{formatBDT(lastReceipt.changeDueBdt, lang)}</span>
                </div>
              </div>
              <p className="text-center text-[10px] text-[#5F6368] pt-2">
                Thank you for shopping at Chal Bari!
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
