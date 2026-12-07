import { ChangeEvent, useMemo, useRef, useState } from 'react';
import {
  Archive,
  Copy,
  Download,
  Edit3,
  Plus,
  RotateCcw,
  Save,
  Search,
  Upload,
  X,
} from 'lucide-react';
import {
  Lang,
  PriceHistoryEntry,
  ProductStatus,
  ProductVariant,
  RiceCategory,
  RiceProduct,
  Supplier,
} from '../../types';
import { formatBDT } from '../../data/translations';
import { calculatePricingMetrics, getEstimatedPurchasePrice } from '../../utils/pricing';
import { getAvailableStock } from '../../utils/inventorySync';
import { CmsImagePicker } from '../CmsImagePicker';
import { EmptyState, PaginationBar, StatusBadge } from './AdminUi';

interface ProductsModuleProps {
  lang: Lang;
  products: RiceProduct[];
  suppliers: Supplier[];
  priceHistory: PriceHistoryEntry[];
  onSaveProduct: (product: RiceProduct, priceChanges?: PriceHistoryEntry[]) => void;
  onAddProduct: (product: RiceProduct) => void;
  onBulkUpdateProducts: (nextProducts: RiceProduct[]) => void;
}

type EditorTab =
  | 'general'
  | 'pricing'
  | 'variants'
  | 'inventory'
  | 'images'
  | 'supplier'
  | 'seo'
  | 'history';

const CATEGORIES: { value: Exclude<RiceCategory, 'all'>; label: string }[] = [
  { value: 'miniket', label: 'Miniket' },
  { value: 'nazirshail', label: 'Nazirshail' },
  { value: 'basmati', label: 'Basmati' },
  { value: 'fiber', label: 'Brown / Fiber' },
  { value: 'black', label: 'Black Rice' },
  { value: 'aromatic', label: 'Aromatic' },
  { value: 'katari', label: 'Kataribhog' },
  { value: 'chinigura', label: 'Chinigura' },
  { value: 'specialty', label: 'Specialty' },
  { value: 'khud', label: 'Khud' },
];

function createBlankProduct(rank: number): RiceProduct {
  const ts = Date.now().toString().slice(-4);
  return {
    id: `rice-${ts}`,
    slug: `new-rice-${ts}`,
    sku: `CB-${ts}`,
    brand: 'Chal Bari',
    variety: 'Miniket',
    category: 'miniket',
    featuredRank: rank,
    fiberScore: 40,
    status: 'active',
    name: { en: 'New Rice Variety', bn: 'নতুন চালের জাত' },
    tagline: { en: 'Freshly milled Bangladeshi rice.', bn: 'সরাসরি মিল থেকে সংগৃহীত খাঁটি চাল।' },
    origin: { en: 'Dinajpur', bn: 'দিনাজপুর' },
    harvestSeason: { en: 'Current Harvest', bn: 'নতুন ফসল' },
    dietNote: { en: 'Clean Grain', bn: 'খাঁটি দানা' },
    description: { en: 'Single-origin mill rice.', bn: 'একক উৎসের খাঁটি মিলের চাল।' },
    grainType: { en: 'Parboiled', bn: 'সিদ্ধ' },
    fiberLevel: { en: 'Standard', bn: 'মাঝারি' },
    waterRatio: { en: '1 : 2', bn: '১ : ২' },
    soakTime: { en: '15 mins', bn: '১৫ মিনিট' },
    cookTime: { en: '20 mins', bn: '২০ মিনিট' },
    bestFor: { en: 'Daily meals', bn: 'প্রতিদিনের খাবার' },
    cookingTip: { en: 'Rinse gently twice.', bn: 'দুবার ধুয়ে রান্না করুন।' },
    image: '/src/assets/images/rice_miniket_daily_1795860160303.jpg',
    defaultWeight: 5,
    packs: [
      { weightKg: 5, priceBdt: 450 },
      { weightKg: 10, priceBdt: 880 },
      { weightKg: 25, priceBdt: 2150 },
    ],
    purchasePriceBdt: 370,
    wholesalePriceBdt: 410,
    inStock: true,
    stockSacks: 25,
    reservedSacks: 0,
    lowStockThreshold: 10,
    updatedAt: new Date().toISOString(),
  };
}

export function ProductsModule({
  lang,
  products,
  suppliers,
  priceHistory,
  onSaveProduct,
  onAddProduct,
  onBulkUpdateProducts,
}: ProductsModuleProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProductStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState<RiceCategory>('all');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkPricePct, setBulkPricePct] = useState(5);
  const [bulkStockDelta, setBulkStockDelta] = useState(10);
  const [bulkCategory, setBulkCategory] = useState<Exclude<RiceCategory, 'all'>>('miniket');

  const [editingProduct, setEditingProduct] = useState<RiceProduct | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [editorTab, setEditorTab] = useState<EditorTab>('general');
  const [csvNotice, setCsvNotice] = useState<string | null>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const status = p.status ?? 'active';
      if (statusFilter !== 'all' && status !== statusFilter) return false;
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        p.name.en.toLowerCase().includes(q) ||
        p.name.bn.toLowerCase().includes(q) ||
        (p.sku ?? '').toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        (p.brand ?? '').toLowerCase().includes(q)
      );
    });
  }, [products, search, statusFilter, categoryFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSelectAll = () => {
    if (paged.every((p) => selectedIds.includes(p.id))) {
      setSelectedIds((prev) => prev.filter((id) => !paged.some((p) => p.id === id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...paged.map((p) => p.id)])));
    }
  };

  const handleBulkStatus = (status: ProductStatus) => {
    const next = products.map((p) =>
      selectedIds.includes(p.id) ? { ...p, status, updatedAt: new Date().toISOString() } : p
    );
    onBulkUpdateProducts(next);
    setSelectedIds([]);
  };

  const handleBulkPrice = () => {
    const factor = 1 + bulkPricePct / 100;
    const next = products.map((p) => {
      if (!selectedIds.includes(p.id)) return p;
      return {
        ...p,
        packs: p.packs.map((pk) => ({
          ...pk,
          priceBdt: Math.max(50, Math.round(pk.priceBdt * factor)),
        })),
        updatedAt: new Date().toISOString(),
      };
    });
    onBulkUpdateProducts(next);
    setSelectedIds([]);
  };

  const handleBulkStock = () => {
    const next = products.map((p) => {
      if (!selectedIds.includes(p.id)) return p;
      const nextStock = Math.max(p.reservedSacks ?? 0, p.stockSacks + bulkStockDelta);
      return {
        ...p,
        stockSacks: nextStock,
        inStock: nextStock - (p.reservedSacks ?? 0) > 0,
        updatedAt: new Date().toISOString(),
      };
    });
    onBulkUpdateProducts(next);
    setSelectedIds([]);
  };

  const handleBulkCategory = () => {
    const next = products.map((p) =>
      selectedIds.includes(p.id)
        ? { ...p, category: bulkCategory, updatedAt: new Date().toISOString() }
        : p
    );
    onBulkUpdateProducts(next);
    setSelectedIds([]);
  };

  const handleExportCsv = () => {
    const headers = ['id', 'sku', 'name_en', 'name_bn', 'category', 'origin_en', 'base_weight_kg', 'selling_price_bdt', 'purchase_price_bdt', 'stock_sacks', 'status'];
    const rows = products.map((p) => [
      p.id,
      p.sku ?? p.id.toUpperCase(),
      `"${p.name.en.replace(/"/g, '""')}"`,
      `"${p.name.bn.replace(/"/g, '""')}"`,
      p.category,
      `"${p.origin.en.replace(/"/g, '""')}"`,
      p.packs[0]?.weightKg ?? 5,
      p.packs[0]?.priceBdt ?? 450,
      getEstimatedPurchasePrice(p, p.packs[0]?.weightKg ?? 5),
      p.stockSacks,
      p.status ?? 'active',
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chalbari-products-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportCsv = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      if (lines.length < 2) return;
      let imported = 0;
      const updated = [...products];

      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(',').map((c) => c.replace(/^"|"$/g, '').trim());
        const [id, sku, nameEn, nameBn, cat, originEn, weightStr, sellStr, buyStr, stockStr] = cols;
        if (!nameEn) continue;
        const w = Math.max(1, Number(weightStr) || 5);
        const sell = Math.max(50, Number(sellStr) || 450);
        const buy = Math.max(0, Number(buyStr) || Math.round(sell * 0.82));
        const stock = Math.max(0, Number(stockStr) || 20);
        const existingIdx = updated.findIndex((p) => p.id === id);

        if (existingIdx >= 0) {
          updated[existingIdx] = {
            ...updated[existingIdx],
            sku: sku || updated[existingIdx].sku,
            name: { en: nameEn, bn: nameBn || nameEn },
            purchasePriceBdt: buy,
            stockSacks: stock,
            inStock: stock > 0,
            updatedAt: new Date().toISOString(),
          };
        } else {
          const blank = createBlankProduct(updated.length + 1);
          blank.id = id || `csv-${Date.now()}-${i}`;
          blank.slug = `${blank.id}`;
          blank.sku = sku || blank.id.toUpperCase();
          blank.name = { en: nameEn, bn: nameBn || nameEn };
          blank.category = (CATEGORIES.some((c) => c.value === cat) ? cat : 'miniket') as Exclude<RiceCategory, 'all'>;
          blank.origin = { en: originEn || 'Dinajpur', bn: originEn || 'দিনাজপুর' };
          blank.packs = [
            { weightKg: w, priceBdt: sell },
            { weightKg: w * 2, priceBdt: Math.round(sell * 1.94) },
          ];
          blank.purchasePriceBdt = buy;
          blank.stockSacks = stock;
          blank.inStock = stock > 0;
          updated.unshift(blank);
        }
        imported++;
      }
      onBulkUpdateProducts(updated);
      setCsvNotice(`Imported/updated ${imported} products from CSV.`);
    } catch {
      setCsvNotice('Failed to parse CSV file.');
    } finally {
      e.target.value = '';
    }
  };

  const openEditor = (prod: RiceProduct, asNew = false) => {
    setEditingProduct(JSON.parse(JSON.stringify(prod)) as RiceProduct);
    setIsNewProduct(asNew);
    setEditorTab('general');
  };

  const handleSaveEditor = () => {
    if (!editingProduct) return;
    const syncedPacks =
      editingProduct.variants && editingProduct.variants.length > 0
        ? editingProduct.variants.map((v) => ({
            weightKg: v.weightKg,
            priceBdt: v.discountPriceBdt && v.discountPriceBdt > 0 ? v.discountPriceBdt : v.sellingPriceBdt,
          }))
        : editingProduct.packs;

    const finalProduct: RiceProduct = {
      ...editingProduct,
      packs: syncedPacks,
      inStock: editingProduct.stockSacks - (editingProduct.reservedSacks ?? 0) > 0,
      updatedAt: new Date().toISOString(),
    };

    if (isNewProduct) {
      onAddProduct(finalProduct);
    } else {
      const original = products.find((p) => p.id === finalProduct.id);
      const changes: PriceHistoryEntry[] = [];
      if (original && (original.packs[0]?.priceBdt ?? 0) !== (finalProduct.packs[0]?.priceBdt ?? 0)) {
        changes.push({
          id: `ph-${Date.now()}`,
          productId: finalProduct.id,
          variantSku: finalProduct.sku ?? finalProduct.id.toUpperCase(),
          field: 'selling',
          oldPriceBdt: original.packs[0]?.priceBdt ?? 0,
          newPriceBdt: finalProduct.packs[0]?.priceBdt ?? 0,
          changedBy: 'tohriyo',
          createdAt: new Date().toISOString(),
        });
      }
      onSaveProduct(finalProduct, changes);
    }
    setEditingProduct(null);
  };

  const baseWeight = editingProduct?.packs[0]?.weightKg ?? 5;
  const baseSell = editingProduct?.packs[0]?.priceBdt ?? 450;
  const baseBuy = editingProduct?.purchasePriceBdt ?? Math.round(baseSell * 0.82);
  const editorMetrics = editingProduct
    ? calculatePricingMetrics({
        purchasePriceBdt: baseBuy,
        regularPriceBdt: baseSell,
        discountPriceBdt: editingProduct.discountPriceBdt,
        weightKg: baseWeight,
      })
    : null;

  const inputClass =
    'w-full px-3 py-2 text-xs sm:text-sm bg-[var(--adm-surface-alt)] border border-[var(--adm-border)] rounded-lg text-[var(--adm-text)] focus:outline-none focus:border-[var(--adm-primary)]';

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[220px]">
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search className="w-3.5 h-3.5 text-[var(--adm-text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={lang === 'en' ? 'Search name, SKU, brand...' : 'নাম, SKU খুঁজুন...'}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[var(--adm-surface-alt)] border border-[var(--adm-border)] rounded-lg"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'all' | ProductStatus);
              setPage(1);
            }}
            className="px-2.5 py-1.5 text-xs bg-[var(--adm-surface-alt)] border border-[var(--adm-border)] rounded-lg"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value as RiceCategory);
              setPage(1);
            }}
            className="px-2.5 py-1.5 text-xs bg-[var(--adm-surface-alt)] border border-[var(--adm-border)] rounded-lg"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input ref={csvInputRef} type="file" accept=".csv" onChange={handleImportCsv} className="hidden" />
          <button
            type="button"
            onClick={() => csvInputRef.current?.click()}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] text-xs font-medium cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>CSV Import</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] text-xs font-medium cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV Export</span>
          </button>
          <button
            type="button"
            onClick={() => openEditor(createBlankProduct(products.length + 1), true)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--adm-primary)] hover:bg-[var(--adm-primary-hover)] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{lang === 'en' ? 'Add Product' : 'নতুন পণ্য'}</span>
          </button>
        </div>
      </div>

      {csvNotice && (
        <div className="px-3.5 py-2 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-primary-soft)] text-xs font-medium text-[var(--adm-primary)] flex items-center justify-between">
          <span>{csvNotice}</span>
          <button type="button" onClick={() => setCsvNotice(null)} className="cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-primary)] rounded-lg p-3 flex flex-wrap items-center gap-2.5 text-xs">
          <span className="font-semibold text-[var(--adm-primary)]">
            {selectedIds.length} selected
          </span>
          <button
            type="button"
            onClick={() => handleBulkStatus('active')}
            className="px-2.5 py-1 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] cursor-pointer"
          >
            Publish
          </button>
          <button
            type="button"
            onClick={() => handleBulkStatus('archived')}
            className="px-2.5 py-1 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] cursor-pointer"
          >
            Archive
          </button>
          <div className="inline-flex items-center gap-1">
            <input
              type="number"
              value={bulkPricePct}
              onChange={(e) => setBulkPricePct(Number(e.target.value))}
              className="w-14 px-1.5 py-1 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] tabular-nums"
            />
            <button
              type="button"
              onClick={handleBulkPrice}
              className="px-2 py-1 rounded bg-[var(--adm-primary)] text-white cursor-pointer"
            >
              % Price
            </button>
          </div>
          <div className="inline-flex items-center gap-1">
            <input
              type="number"
              value={bulkStockDelta}
              onChange={(e) => setBulkStockDelta(Number(e.target.value))}
              className="w-14 px-1.5 py-1 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] tabular-nums"
            />
            <button
              type="button"
              onClick={handleBulkStock}
              className="px-2 py-1 rounded bg-[var(--adm-primary)] text-white cursor-pointer"
            >
              ± Stock
            </button>
          </div>
          <div className="inline-flex items-center gap-1">
            <select
              value={bulkCategory}
              onChange={(e) => setBulkCategory(e.target.value as Exclude<RiceCategory, 'all'>)}
              className="px-2 py-1 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleBulkCategory}
              className="px-2 py-1 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] cursor-pointer"
            >
              Set Category
            </button>
          </div>
        </div>
      )}

      {/* Compact Product Data Table */}
      <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg overflow-hidden">
        {paged.length === 0 ? (
          <EmptyState
            title={lang === 'en' ? 'No products match' : 'কোনো পণ্য পাওয়া যায়নি'}
            description={lang === 'en' ? 'Adjust your search or add a new rice variety.' : 'ফিল্টার পরিবর্তন করুন বা নতুন পণ্য যোগ করুন।'}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--adm-border)] text-[var(--adm-text-muted)]">
                  <th className="py-2.5 px-3 w-8">
                    <input
                      type="checkbox"
                      checked={paged.length > 0 && paged.every((p) => selectedIds.includes(p.id))}
                      onChange={toggleSelectAll}
                      aria-label="Select all"
                    />
                  </th>
                  <th className="py-2.5 px-3 font-medium">Product</th>
                  <th className="py-2.5 px-3 font-medium">SKU / Brand</th>
                  <th className="py-2.5 px-3 font-medium">Category</th>
                  <th className="py-2.5 px-3 font-medium">Buy</th>
                  <th className="py-2.5 px-3 font-medium">Sell</th>
                  <th className="py-2.5 px-3 font-medium">Avail Stock</th>
                  <th className="py-2.5 px-3 font-medium">Status</th>
                  <th className="py-2.5 px-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--adm-border)]">
                {paged.map((p) => {
                  const sell = p.packs[0]?.priceBdt ?? 0;
                  const buy = getEstimatedPurchasePrice(p, p.packs[0]?.weightKg ?? 5);
                  const avail = getAvailableStock(p);
                  const status = p.status ?? 'active';

                  return (
                    <tr key={p.id} className="hover:bg-[var(--adm-surface-alt)]">
                      <td className="py-2.5 px-3">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(p.id)}
                          onChange={() => toggleSelect(p.id)}
                          aria-label={`Select ${p.name.en}`}
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2.5 min-w-[180px]">
                          <img
                            src={p.image}
                            alt={p.name[lang]}
                            className="w-9 h-9 rounded object-cover border border-[var(--adm-border)] shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-[var(--adm-text)] truncate">
                              {p.name.en}
                            </p>
                            <p className="text-[11px] text-[var(--adm-text-muted)] truncate">
                              {p.name.bn}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span className="font-mono text-[11px]">{p.sku ?? p.id.slice(0, 10)}</span>
                        <span className="block text-[11px] text-[var(--adm-text-muted)]">
                          {p.brand ?? 'Chal Bari'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 capitalize whitespace-nowrap">{p.category}</td>
                      <td className="py-2.5 px-3 tabular-nums whitespace-nowrap text-[var(--adm-text-muted)]">
                        {formatBDT(buy, lang)}
                      </td>
                      <td className="py-2.5 px-3 tabular-nums whitespace-nowrap font-semibold">
                        {formatBDT(sell, lang)}/{p.packs[0]?.weightKg ?? 5}kg
                      </td>
                      <td className="py-2.5 px-3 tabular-nums whitespace-nowrap">
                        <span className={avail <= (p.lowStockThreshold ?? 10) ? 'text-[#D93025] font-semibold' : 'font-semibold'}>
                          {avail}
                        </span>
                        <span className="text-[11px] text-[var(--adm-text-muted)]">
                          {' '}
                          ({p.reservedSacks ?? 0} res)
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <StatusBadge
                          tone={status === 'active' ? 'green' : status === 'draft' ? 'amber' : 'neutral'}
                        >
                          {status}
                        </StatusBadge>
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditor(p, false)}
                            className="p-1.5 rounded border border-[var(--adm-border)] hover:border-[var(--adm-primary)] cursor-pointer"
                            title="Edit"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const copy = JSON.parse(JSON.stringify(p)) as RiceProduct;
                              copy.id = `${p.id}-copy-${Date.now().toString().slice(-3)}`;
                              copy.slug = `${p.slug}-copy-${Date.now().toString().slice(-3)}`;
                              copy.name = { en: `${p.name.en} (Copy)`, bn: `${p.name.bn} (কপি)` };
                              openEditor(copy, true);
                            }}
                            className="p-1.5 rounded border border-[var(--adm-border)] hover:border-[var(--adm-primary)] cursor-pointer"
                            title="Duplicate"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onSaveProduct({
                                ...p,
                                status: status === 'archived' ? 'active' : 'archived',
                                updatedAt: new Date().toISOString(),
                              })
                            }
                            className="p-1.5 rounded border border-[var(--adm-border)] hover:border-[var(--adm-warning)] cursor-pointer"
                            title={status === 'archived' ? 'Restore' : 'Archive'}
                          >
                            {status === 'archived' ? (
                              <RotateCcw className="w-3.5 h-3.5" />
                            ) : (
                              <Archive className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <PaginationBar
          page={page}
          totalPages={totalPages}
          totalItems={filtered.length}
          onPageChange={setPage}
          lang={lang}
        />
      </div>

      {/* 8-Tab Product Editor Modal */}
      {editingProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/50"
          onClick={() => setEditingProduct(null)}
        >
          <div
            className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface)] shadow-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-[var(--adm-border)] flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-[var(--adm-text)]">
                  {isNewProduct ? 'Add New Product' : `Edit: ${editingProduct.name[lang]}`}
                </h2>
                <p className="text-[11px] text-[var(--adm-text-muted)]">
                  SKU: {editingProduct.sku ?? editingProduct.id}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveEditor}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--adm-primary)] hover:bg-[var(--adm-primary-hover)] text-white text-xs font-semibold cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{lang === 'en' ? 'Save Product' : 'সংরক্ষণ করুন'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="p-1.5 rounded-lg text-[var(--adm-text-muted)] hover:bg-[var(--adm-surface-alt)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 8 Editor Tabs */}
            <div className="px-4 py-2 border-b border-[var(--adm-border)] bg-[var(--adm-surface-alt)] flex flex-wrap gap-1">
              {(
                [
                  { id: 'general', label: '1. General' },
                  { id: 'pricing', label: '2. Pricing' },
                  { id: 'variants', label: '3. Variants' },
                  { id: 'inventory', label: '4. Inventory' },
                  { id: 'images', label: '5. Images' },
                  { id: 'supplier', label: '6. Supplier' },
                  { id: 'seo', label: '7. SEO' },
                  { id: 'history', label: '8. History' },
                ] as { id: EditorTab; label: string }[]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setEditorTab(t.id)}
                  className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                    editorTab === t.id
                      ? 'bg-[var(--adm-primary)] text-white'
                      : 'text-[var(--adm-text-muted)] hover:text-[var(--adm-text)]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              {editorTab === 'general' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-[var(--adm-text-muted)] mb-1">Name (EN)</label>
                      <input
                        type="text"
                        value={editingProduct.name.en}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            name: { ...editingProduct.name, en: e.target.value },
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[var(--adm-text-muted)] mb-1">Name (বাংলা)</label>
                      <input
                        type="text"
                        value={editingProduct.name.bn}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            name: { ...editingProduct.name, bn: e.target.value },
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-xs text-[var(--adm-text-muted)] mb-1">Category</label>
                      <select
                        value={editingProduct.category}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            category: e.target.value as Exclude<RiceCategory, 'all'>,
                          })
                        }
                        className={inputClass}
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c.value} value={c.value}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-[var(--adm-text-muted)] mb-1">Brand</label>
                      <input
                        type="text"
                        value={editingProduct.brand ?? 'Chal Bari'}
                        onChange={(e) => setEditingProduct({ ...editingProduct, brand: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[var(--adm-text-muted)] mb-1">Variety</label>
                      <input
                        type="text"
                        value={editingProduct.variety ?? ''}
                        onChange={(e) => setEditingProduct({ ...editingProduct, variety: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[var(--adm-text-muted)] mb-1">Status</label>
                      <select
                        value={editingProduct.status ?? 'active'}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            status: e.target.value as ProductStatus,
                          })
                        }
                        className={inputClass}
                      >
                        <option value="active">Active</option>
                        <option value="draft">Draft</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs text-[var(--adm-text-muted)] mb-1">Origin District</label>
                      <input
                        type="text"
                        value={editingProduct.origin.en}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            origin: { ...editingProduct.origin, en: e.target.value },
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[var(--adm-text-muted)] mb-1">Processing Method</label>
                      <input
                        type="text"
                        value={editingProduct.processingMethod ?? 'Parboiled'}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, processingMethod: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[var(--adm-text-muted)] mb-1">Quality Grade</label>
                      <input
                        type="text"
                        value={editingProduct.qualityGrade ?? 'Grade A'}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, qualityGrade: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-[var(--adm-text-muted)] mb-1">Description (EN)</label>
                      <textarea
                        rows={3}
                        value={editingProduct.description.en}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            description: { ...editingProduct.description, en: e.target.value },
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[var(--adm-text-muted)] mb-1">Description (বাংলা)</label>
                      <textarea
                        rows={3}
                        value={editingProduct.description.bn}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            description: { ...editingProduct.description, bn: e.target.value },
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              )}

              {editorTab === 'pricing' && editorMetrics && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-xs text-[var(--adm-text-muted)] mb-1">
                        Purchase Cost ({baseWeight}kg ৳)
                      </label>
                      <input
                        type="number"
                        value={baseBuy}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            purchasePriceBdt: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className={`${inputClass} tabular-nums`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[var(--adm-text-muted)] mb-1">
                        Selling Price ({baseWeight}kg ৳)
                      </label>
                      <input
                        type="number"
                        value={baseSell}
                        onChange={(e) => {
                          const nextPacks = [...editingProduct.packs];
                          nextPacks[0] = { ...nextPacks[0], priceBdt: Math.max(50, Number(e.target.value) || 50) };
                          setEditingProduct({ ...editingProduct, packs: nextPacks });
                        }}
                        className={`${inputClass} tabular-nums`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[var(--adm-text-muted)] mb-1">
                        Discount Price (৳)
                      </label>
                      <input
                        type="number"
                        value={editingProduct.discountPriceBdt ?? 0}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            discountPriceBdt: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className={`${inputClass} tabular-nums`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[var(--adm-text-muted)] mb-1">
                        Wholesale Price (৳)
                      </label>
                      <input
                        type="number"
                        value={editingProduct.wholesalePriceBdt ?? Math.round(baseSell * 0.9)}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            wholesalePriceBdt: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className={`${inputClass} tabular-nums`}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 rounded-lg bg-[var(--adm-surface-alt)] border border-[var(--adm-border)] text-xs">
                    <div>
                      <span className="text-[var(--adm-text-muted)]">Profit / Unit</span>
                      <p className="font-semibold text-[var(--adm-primary)] tabular-nums">
                        {formatBDT(editorMetrics.profitPerUnitBdt, lang)}
                      </p>
                    </div>
                    <div>
                      <span className="text-[var(--adm-text-muted)]">Gross Margin</span>
                      <p className="font-semibold tabular-nums">{editorMetrics.grossMarginPct}%</p>
                    </div>
                    <div>
                      <span className="text-[var(--adm-text-muted)]">Price / kg</span>
                      <p className="font-semibold tabular-nums">
                        {formatBDT(editorMetrics.pricePerKgBdt, lang)}/kg
                      </p>
                    </div>
                    <div>
                      <span className="text-[var(--adm-text-muted)]">Discount</span>
                      <p className="font-semibold tabular-nums">{editorMetrics.discountPct}%</p>
                    </div>
                  </div>
                </div>
              )}

              {editorTab === 'variants' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-[var(--adm-text-muted)]">
                      Configurable weight variants with independent SKU, purchase, selling, and wholesale prices.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        const current: ProductVariant[] =
                          editingProduct.variants ??
                          editingProduct.packs.map((pk, i) => ({
                            id: `v-${i}-${pk.weightKg}`,
                            weightKg: pk.weightKg,
                            label: `${pk.weightKg}kg`,
                            sku: `${editingProduct.sku ?? editingProduct.id.slice(0, 6)}-${pk.weightKg}KG`,
                            purchasePriceBdt: Math.round(pk.priceBdt * 0.82),
                            sellingPriceBdt: pk.priceBdt,
                            wholesalePriceBdt: Math.round(pk.priceBdt * 0.9),
                            stockQty: editingProduct.stockSacks,
                            reservedQty: 0,
                            lowStockThreshold: 10,
                          }));
                        current.push({
                          id: `v-${Date.now()}`,
                          weightKg: 50,
                          label: '50kg',
                          sku: `${editingProduct.sku ?? 'CB'}-50KG`,
                          purchasePriceBdt: 3600,
                          sellingPriceBdt: 4200,
                          wholesalePriceBdt: 3900,
                          stockQty: 10,
                          reservedQty: 0,
                          lowStockThreshold: 5,
                        });
                        setEditingProduct({ ...editingProduct, variants: current });
                      }}
                      className="px-2.5 py-1 rounded bg-[var(--adm-primary)] text-white text-xs font-medium cursor-pointer"
                    >
                      + Add Variant
                    </button>
                  </div>
                  <div className="space-y-2">
                    {(
                      editingProduct.variants ??
                      editingProduct.packs.map((pk, i) => ({
                        id: `v-${i}-${pk.weightKg}`,
                        weightKg: pk.weightKg,
                        label: `${pk.weightKg}kg`,
                        sku: `${editingProduct.sku ?? editingProduct.id.slice(0, 6)}-${pk.weightKg}KG`,
                        purchasePriceBdt: Math.round(pk.priceBdt * 0.82),
                        sellingPriceBdt: pk.priceBdt,
                        wholesalePriceBdt: Math.round(pk.priceBdt * 0.9),
                        stockQty: editingProduct.stockSacks,
                        reservedQty: 0,
                        lowStockThreshold: 10,
                      }))
                    ).map((v, idx, arr) => (
                      <div
                        key={v.id}
                        className="grid grid-cols-2 sm:grid-cols-6 gap-2 p-2.5 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] text-xs items-end"
                      >
                        <div>
                          <label className="block text-[10px] text-[var(--adm-text-muted)]">Weight (kg)</label>
                          <input
                            type="number"
                            value={v.weightKg}
                            onChange={(e) => {
                              const next = [...arr];
                              next[idx] = { ...v, weightKg: Math.max(1, Number(e.target.value) || 1) };
                              setEditingProduct({ ...editingProduct, variants: next });
                            }}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-[var(--adm-text-muted)]">SKU</label>
                          <input
                            type="text"
                            value={v.sku}
                            onChange={(e) => {
                              const next = [...arr];
                              next[idx] = { ...v, sku: e.target.value };
                              setEditingProduct({ ...editingProduct, variants: next });
                            }}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-[var(--adm-text-muted)]">Buy ৳</label>
                          <input
                            type="number"
                            value={v.purchasePriceBdt}
                            onChange={(e) => {
                              const next = [...arr];
                              next[idx] = { ...v, purchasePriceBdt: Number(e.target.value) || 0 };
                              setEditingProduct({ ...editingProduct, variants: next });
                            }}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-[var(--adm-text-muted)]">Sell ৳</label>
                          <input
                            type="number"
                            value={v.sellingPriceBdt}
                            onChange={(e) => {
                              const next = [...arr];
                              next[idx] = { ...v, sellingPriceBdt: Number(e.target.value) || 0 };
                              setEditingProduct({ ...editingProduct, variants: next });
                            }}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-[var(--adm-text-muted)]">Wholesale ৳</label>
                          <input
                            type="number"
                            value={v.wholesalePriceBdt}
                            onChange={(e) => {
                              const next = [...arr];
                              next[idx] = { ...v, wholesalePriceBdt: Number(e.target.value) || 0 };
                              setEditingProduct({ ...editingProduct, variants: next });
                            }}
                            className={inputClass}
                          />
                        </div>
                        <button
                          type="button"
                          disabled={arr.length <= 1}
                          onClick={() => {
                            const next = arr.filter((_, i) => i !== idx);
                            setEditingProduct({ ...editingProduct, variants: next });
                          }}
                          className="py-2 px-2 rounded border border-red-200 text-[#D93025] disabled:opacity-40 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {editorTab === 'inventory' && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs text-[var(--adm-text-muted)] mb-1">SKU</label>
                    <input
                      type="text"
                      value={editingProduct.sku ?? editingProduct.id.toUpperCase()}
                      onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[var(--adm-text-muted)] mb-1">Barcode</label>
                    <input
                      type="text"
                      value={editingProduct.barcode ?? ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, barcode: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[var(--adm-text-muted)] mb-1">Stock Sacks</label>
                    <input
                      type="number"
                      min={editingProduct.reservedSacks ?? 0}
                      value={editingProduct.stockSacks}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          stockSacks: Math.max(editingProduct.reservedSacks ?? 0, Number(e.target.value) || 0),
                        })
                      }
                      className={`${inputClass} tabular-nums`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[var(--adm-text-muted)] mb-1">Low-Stock Alert</label>
                    <input
                      type="number"
                      min={1}
                      value={editingProduct.lowStockThreshold ?? 10}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          lowStockThreshold: Math.max(1, Number(e.target.value) || 10),
                        })
                      }
                      className={`${inputClass} tabular-nums`}
                    />
                  </div>
                </div>
              )}

              {editorTab === 'images' && (
                <CmsImagePicker
                  lang={lang}
                  label={lang === 'en' ? 'Primary Product Image' : 'মূল পণ্যের ছবি'}
                  value={editingProduct.image}
                  onChange={(image) => setEditingProduct({ ...editingProduct, image })}
                />
              )}

              {editorTab === 'supplier' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[var(--adm-text-muted)] mb-1">Supplier</label>
                    <select
                      value={editingProduct.supplierId ?? ''}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, supplierId: e.target.value })
                      }
                      className={inputClass}
                    >
                      <option value="">Select supplier...</option>
                      {suppliers.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.millName})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[var(--adm-text-muted)] mb-1">Mill Name</label>
                    <input
                      type="text"
                      value={editingProduct.millName ?? ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, millName: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                </div>
              )}

              {editorTab === 'seo' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-[var(--adm-text-muted)] mb-1">URL Slug</label>
                    <input
                      type="text"
                      value={editingProduct.slug}
                      onChange={(e) => setEditingProduct({ ...editingProduct, slug: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[var(--adm-text-muted)] mb-1">SEO Title</label>
                    <input
                      type="text"
                      value={editingProduct.seoTitle ?? editingProduct.name.en}
                      onChange={(e) => setEditingProduct({ ...editingProduct, seoTitle: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[var(--adm-text-muted)] mb-1">SEO Meta Description</label>
                    <textarea
                      rows={2}
                      value={editingProduct.seoDescription ?? editingProduct.tagline.en}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, seoDescription: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              )}

              {editorTab === 'history' && (
                <div className="space-y-2 text-xs">
                  <p className="font-semibold text-[var(--adm-text)]">Price Change History</p>
                  {priceHistory.filter((h) => h.productId === editingProduct.id).length === 0 ? (
                    <p className="text-[var(--adm-text-muted)]">No price changes recorded yet.</p>
                  ) : (
                    <div className="divide-y divide-[var(--adm-border)]">
                      {priceHistory
                        .filter((h) => h.productId === editingProduct.id)
                        .map((h) => (
                          <div key={h.id} className="py-2 flex justify-between">
                            <span>
                              {h.field}: {formatBDT(h.oldPriceBdt, lang)} →{' '}
                              <strong>{formatBDT(h.newPriceBdt, lang)}</strong> ({h.changedBy})
                            </span>
                            <span className="text-[var(--adm-text-muted)] tabular-nums">
                              {new Date(h.createdAt).toLocaleString()}
                            </span>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
