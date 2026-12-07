import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Boxes,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Download,
  MapPin,
  PackageCheck,
  Plus,
  RefreshCw,
  ShieldAlert,
  Sliders,
  TrendingUp,
  Warehouse,
} from 'lucide-react';
import {
  BusinessLocation,
  BusinessLocationType,
  ExpenseRecord,
  GoodsReceiptRecord,
  InventoryBatchRecord,
  InventoryQuarantineRecord,
  Lang,
  LocationInventoryBalance,
  LocationPriceOverride,
  OrderReceipt,
  PurchaseOrder,
  PurchaseRequestRecord,
  QualityInspectionRecord,
  ReplenishmentRecommendation,
  RiceProduct,
  StockTransferRecord,
  Supplier,
  SupplyChainConfig,
  WarehouseStorageZone,
} from '../../types';
import { FeatureFlagsConfig } from '../../utils/featureFlags';
import {
  buildSupplierComparison,
  computeBranchFinancials,
  computeLocationCapacitySnapshot,
  createBusinessLocationSafe,
  dispatchStockTransfer,
  generateReplenishmentRecommendations,
  receiveStockTransfer,
  reconcileLocationInventoryTotals,
} from '../../utils/supplyChainEngine';

interface SupplyChainModuleProps {
  lang: Lang;
  config: SupplyChainConfig;
  featureFlags: FeatureFlagsConfig;
  locations: BusinessLocation[];
  zones: WarehouseStorageZone[];
  balances: LocationInventoryBalance[];
  batches: InventoryBatchRecord[];
  transfers: StockTransferRecord[];
  purchaseRequests: PurchaseRequestRecord[];
  goodsReceipts: GoodsReceiptRecord[];
  inspections: QualityInspectionRecord[];
  quarantines: InventoryQuarantineRecord[];
  priceOverrides: LocationPriceOverride[];
  replenishments: ReplenishmentRecommendation[];
  products: RiceProduct[];
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  orders: OrderReceipt[];
  expenses: ExpenseRecord[];
  currentActor: string;
  onUpdateConfig: (next: SupplyChainConfig) => void;
  onUpdateFeatureFlags: (next: FeatureFlagsConfig) => void;
  onSaveLocations: (next: BusinessLocation[]) => void;
  onSaveBalances: (next: LocationInventoryBalance[]) => void;
  onSaveTransfers: (next: StockTransferRecord[]) => void;
  onSaveReplenishments: (next: ReplenishmentRecommendation[]) => void;
}

type SupplyChainTab =
  | 'dashboard'
  | 'locations'
  | 'inventory'
  | 'transfers'
  | 'procurement'
  | 'quality'
  | 'replenishment'
  | 'financials'
  | 'settings';

export function SupplyChainModule({
  lang,
  config,
  featureFlags,
  locations,
  zones,
  balances,
  batches,
  transfers,
  purchaseRequests,
  goodsReceipts,
  inspections,
  quarantines,
  replenishments,
  products,
  purchaseOrders,
  orders,
  expenses,
  currentActor,
  onUpdateConfig,
  onUpdateFeatureFlags,
  onSaveLocations,
  onSaveBalances,
  onSaveTransfers,
  onSaveReplenishments,
}: SupplyChainModuleProps) {
  const [tab, setTab] = useState<SupplyChainTab>('dashboard');
  const [selectedLocationId, setSelectedLocationId] = useState<string>('all');

  // New Location form state
  const [newCode, setNewCode] = useState('');
  const [newNameEn, setNewNameEn] = useState('');
  const [newNameBn, setNewNameBn] = useState('');
  const [newType, setNewType] = useState<BusinessLocationType>('regional_warehouse');
  const [newAddress, setNewAddress] = useState('');
  const [newCapacityKg, setNewCapacityKg] = useState('25000');
  const [locFeedback, setLocFeedback] = useState('');

  // Quick Transfer draft
  const [txSrcId, setTxSrcId] = useState(locations[0]?.id || '');
  const [txDstId, setTxDstId] = useState(locations[1]?.id || '');
  const [txProdId, setTxProdId] = useState(products[0]?.id || '');
  const [txQty, setTxQty] = useState('10');
  const [txFeedback, setTxFeedback] = useState('');

  const filteredBalances = useMemo(() => {
    if (selectedLocationId === 'all') return balances;
    return balances.filter((b) => b.locationId === selectedLocationId);
  }, [balances, selectedLocationId]);

  const reconciliation = useMemo(
    () => reconcileLocationInventoryTotals(products, balances),
    [products, balances]
  );

  const metrics = useMemo(() => {
    const activeLocs = locations.filter((l) => l.active).length;
    const totalValueBdt = filteredBalances.reduce(
      (s, b) => s + b.physicalPackages * b.avgCostPerPackageBdt,
      0
    );
    const availableWeightKg = filteredBalances.reduce(
      (s, b) => s + b.availablePackages * b.unitWeightKg,
      0
    );
    const reservedPacks = filteredBalances.reduce((s, b) => s + b.reservedPackages, 0);
    const inTransitPacks = filteredBalances.reduce((s, b) => s + b.inTransitPackages, 0);
    const quarantinedPacks = filteredBalances.reduce((s, b) => s + b.quarantinedPackages, 0);
    const lowStockCount = filteredBalances.filter(
      (b) => b.availablePackages < b.safetyStockPackages
    ).length;
    const pendingTransfers = transfers.filter(
      (t) => t.status === 'requested' || t.status === 'approved' || t.status === 'in_transit'
    ).length;
    return {
      activeLocs,
      totalValueBdt: Math.round(totalValueBdt),
      availableWeightKg: Math.round(availableWeightKg),
      reservedPacks,
      inTransitPacks,
      quarantinedPacks,
      lowStockCount,
      pendingTransfers,
    };
  }, [filteredBalances, locations, transfers]);

  const branchFinancials = useMemo(
    () =>
      computeBranchFinancials({
        locations,
        orders,
        expenses,
        primaryLocationId: config.primaryLocationId,
      }),
    [locations, orders, expenses, config.primaryLocationId]
  );

  const supplierComparison = useMemo(
    () => buildSupplierComparison({ purchaseOrders, goodsReceipts }),
    [purchaseOrders, goodsReceipts]
  );

  const handleCreateLocation = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createBusinessLocationSafe({
      existing: locations,
      draft: {
        code: newCode,
        nameEn: newNameEn.trim(),
        nameBn: newNameBn.trim() || newNameEn.trim(),
        type: newType,
        legalEntityId: 'chalbari-bd-main',
        address: newAddress.trim(),
        contactPhone: '01700000000',
        managerName: currentActor,
        operatingHours: '09:00 - 21:00',
        maxCapacityKg: Math.max(500, Number(newCapacityKg) || 25000),
        maxCapacityPackages: Math.max(20, Math.round((Number(newCapacityKg) || 25000) / 25)),
        supportedFulfillmentMethods: ['store_pickup'],
        associatedDeliveryZones: [], // Never auto-expands home delivery coverage
        routingPriority: locations.length + 1,
        rackTrackingEnabled: false,
        active: true,
        openingDate: new Date().toISOString().slice(0, 10),
      },
      explicitZoneApproval: false,
    });
    if (!res.ok || !res.location) {
      setLocFeedback(res.error || 'Could not create location.');
      return;
    }
    onSaveLocations([...locations, res.location]);
    setNewCode('');
    setNewNameEn('');
    setNewNameBn('');
    setNewAddress('');
    setLocFeedback(
      `Location ${res.location.code} added (delivery coverage remains restricted until explicitly approved).`
    );
  };

  const handleCreateTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!txSrcId || !txDstId || txSrcId === txDstId) {
      setTxFeedback('Select distinct source and destination locations.');
      return;
    }
    const qty = Math.max(1, Math.floor(Number(txQty) || 0));
    const prod = products.find((p) => p.id === txProdId);
    if (!prod) return;

    const nowIso = new Date().toISOString();
    const draft: StockTransferRecord = {
      id: `trf-${Date.now()}`,
      transferRef: `TRF-${String(transfers.length + 1).padStart(4, '0')}`,
      sourceLocationId: txSrcId,
      destinationLocationId: txDstId,
      items: [
        {
          productId: prod.id,
          variantKey: `${prod.variants?.[0]?.weightKg ?? 25}kg`,
          unitWeightKg: prod.variants?.[0]?.weightKg ?? 25,
          unitCostBdt: prod.purchasePriceBdt ?? 1400,
          requestedPackages: qty,
          approvedPackages: qty,
          dispatchedPackages: 0,
          receivedPackages: 0,
          damagedPackages: 0,
          missingPackages: 0,
        },
      ],
      transportMethod: 'Dedicated Truck',
      transferCostBdt: 0,
      responsibleStaff: currentActor,
      status: 'approved',
      history: [{ status: 'approved', actor: currentActor, note: 'Transfer approved', at: nowIso }],
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    onSaveTransfers([draft, ...transfers]);
    setTxFeedback(`Transfer ${draft.transferRef} created in 'approved' state.`);
  };

  const handleDispatch = (trf: StockTransferRecord) => {
    const res = dispatchStockTransfer({
      transfer: trf,
      balances,
      actor: currentActor,
      idempotencyKey: `disp-${trf.id}`,
    });
    if (!res.ok) {
      setTxFeedback(res.error || 'Dispatch blocked.');
      return;
    }
    onSaveBalances(res.balances);
    onSaveTransfers(transfers.map((t) => (t.id === trf.id ? res.transfer : t)));
    setTxFeedback(`${trf.transferRef} dispatched into In-Transit.`);
  };

  const handleReceive = (trf: StockTransferRecord) => {
    const res = receiveStockTransfer({
      transfer: trf,
      balances,
      receivedItems: trf.items.map((i) => ({
        productId: i.productId,
        receivedIntactPackages: i.dispatchedPackages,
      })),
      actor: currentActor,
      idempotencyKey: `recv-${trf.id}`,
    });
    if (!res.ok) {
      setTxFeedback(res.error || 'Receiving blocked.');
      return;
    }
    onSaveBalances(res.balances);
    onSaveTransfers(transfers.map((t) => (t.id === trf.id ? res.transfer : t)));
    setTxFeedback(`${trf.transferRef} received and verified.`);
  };

  const handleExportCsv = () => {
    const header = 'LocationId,ProductId,Variant,Physical,Available,Reserved,Damaged,Quarantined,InTransit,WeightKg';
    const rows = filteredBalances.map((b) =>
      [
        b.locationId,
        b.productId,
        b.variantKey,
        b.physicalPackages,
        b.availablePackages,
        b.reservedPackages,
        b.damagedPackages,
        b.quarantinedPackages,
        b.inTransitPackages,
        b.physicalPackages * b.unitWeightKg,
      ].join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chalbari-location-inventory-${selectedLocationId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 bg-[#F5F7F6] p-4 sm:p-6 rounded-2xl border border-[#CCE5D4]">
      {/* Header + Global Location Selector */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#202124] flex items-center gap-2">
            <Warehouse className="w-5 h-5 text-[#188038]" />
            {lang === 'en'
              ? 'Phase 10: Multi-Warehouse, Branch & Supply Chain'
              : 'ফেজ ১০: মাল্টি-ওয়্যারহাউস, শাখা ও সাপ্লাই চেইন'}
          </h2>
          <p className="text-xs text-[#5F6368] mt-1">
            Centralized catalog & ledger · Single-location reconciled:{' '}
            <strong className="text-[#188038]">
              {reconciliation.reconciled ? 'YES' : `${reconciliation.mismatches.length} mismatch`}
            </strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-[#CCE5D4]">
            <MapPin className="w-4 h-4 text-[#188038]" />
            <span className="text-xs text-[#5F6368]">Location View:</span>
            <select
              value={selectedLocationId}
              onChange={(e) => setSelectedLocationId(e.target.value)}
              className="text-xs font-semibold text-[#202124] bg-transparent focus:outline-none"
            >
              <option value="all">Consolidated Business View ({locations.length})</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.code} — {lang === 'en' ? loc.nameEn : loc.nameBn}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#CCE5D4] text-xs font-medium text-[#202124] hover:bg-[#E6F4EA] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-1.5 border-b border-[#CCE5D4] pb-3">
        {(
          [
            { id: 'dashboard', label: 'Dashboard', icon: TrendingUp },
            { id: 'locations', label: `Locations & Warehouses (${locations.length})`, icon: Building2 },
            { id: 'inventory', label: `Inventory (${filteredBalances.length})`, icon: Boxes },
            { id: 'transfers', label: `Transfers & Transit (${transfers.length})`, icon: ArrowLeftRight },
            { id: 'procurement', label: `Procurement & Receiving`, icon: PackageCheck },
            { id: 'quality', label: `Batches & QC (${batches.length})`, icon: ClipboardCheck },
            { id: 'replenishment', label: `Replenishment (${replenishments.length})`, icon: RefreshCw },
            { id: 'financials', label: 'Branch P&L', icon: TrendingUp },
            { id: 'settings', label: 'Feature Flags', icon: Sliders },
          ] as { id: SupplyChainTab; label: string; icon: typeof Warehouse }[]
        ).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                tab === item.id
                  ? 'bg-[#188038] text-white'
                  : 'bg-white text-[#5F6368] hover:text-[#202124] border border-[#CCE5D4]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === 'dashboard' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-white border border-[#CCE5D4]">
              <p className="text-xs text-[#5F6368]">Active Locations & Inventory Value</p>
              <p className="text-2xl font-bold text-[#202124] mt-1 tabular-nums">
                ৳{metrics.totalValueBdt.toLocaleString()}
              </p>
              <p className="text-xs text-[#188038] mt-0.5">{metrics.activeLocs} active locations</p>
            </div>
            <div className="p-4 rounded-xl bg-white border border-[#CCE5D4]">
              <p className="text-xs text-[#5F6368]">Available Stock Weight</p>
              <p className="text-2xl font-bold text-[#202124] mt-1 tabular-nums">
                {metrics.availableWeightKg.toLocaleString()} kg
              </p>
              <p className="text-xs text-[#5F6368] mt-0.5">
                Reserved: {metrics.reservedPacks} packs · Low stock: {metrics.lowStockCount}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white border border-[#CCE5D4]">
              <p className="text-xs text-[#5F6368]">Goods in Transit & Transfers</p>
              <p className="text-2xl font-bold text-amber-700 mt-1 tabular-nums">
                {metrics.inTransitPacks} packs
              </p>
              <p className="text-xs text-[#5F6368] mt-0.5">
                {metrics.pendingTransfers} active transfers
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white border border-[#CCE5D4]">
              <p className="text-xs text-[#5F6368]">Quarantined & Reconciliation</p>
              <p className="text-lg font-bold mt-1 flex items-center gap-1.5 text-[#188038]">
                {reconciliation.reconciled ? (
                  <>
                    <CheckCircle2 className="w-5 h-5" /> Reconciled
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-5 h-5 text-red-600" /> Discrepancy
                  </>
                )}
              </p>
              <p className="text-xs text-[#5F6368] mt-0.5">
                Quarantined: {metrics.quarantinedPacks} packs
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#CCE5D4] p-4 space-y-3">
            <h3 className="text-sm font-semibold text-[#202124]">Warehouse Capacity Utilization</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {locations.map((loc) => {
                const cap = computeLocationCapacitySnapshot(loc, balances);
                return (
                  <div key={loc.id} className="p-3 rounded-lg bg-[#F5F7F6] border border-[#CCE5D4] text-xs">
                    <div className="flex justify-between font-semibold text-[#202124]">
                      <span>
                        {loc.code} — {loc.nameEn}
                      </span>
                      <span className="tabular-nums">{cap.utilizationPercent}%</span>
                    </div>
                    <div className="w-full h-2 bg-[#E6F4EA] rounded-full mt-2 overflow-hidden">
                      <div
                        className={`h-full ${cap.overCapacity ? 'bg-red-600' : 'bg-[#188038]'}`}
                        style={{ width: `${Math.min(100, cap.utilizationPercent)}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-[#5F6368] mt-1 tabular-nums">
                      Occupied: {cap.occupiedKg.toLocaleString()} kg / {cap.maxCapacityKg.toLocaleString()} kg ·
                      Remaining: {cap.remainingKg.toLocaleString()} kg
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'locations' && (
        <div className="space-y-5">
          <form
            onSubmit={handleCreateLocation}
            className="bg-white p-4 rounded-xl border border-[#CCE5D4] grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3 items-end text-xs"
          >
            <div>
              <label className="block text-[#5F6368] mb-1">Code</label>
              <input
                type="text"
                required
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                placeholder="RNG-WH-02"
                className="w-full px-2.5 py-2 border border-[#CCE5D4] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[#5F6368] mb-1">English Name</label>
              <input
                type="text"
                required
                value={newNameEn}
                onChange={(e) => setNewNameEn(e.target.value)}
                placeholder="Rangpur Hub"
                className="w-full px-2.5 py-2 border border-[#CCE5D4] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[#5F6368] mb-1">Type</label>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as BusinessLocationType)}
                className="w-full px-2.5 py-2 border border-[#CCE5D4] rounded-lg"
              >
                <option value="retail_branch">Retail Branch</option>
                <option value="regional_warehouse">Regional Warehouse</option>
                <option value="distribution_center">Distribution Center</option>
                <option value="fulfillment_center">Fulfillment Center</option>
                <option value="pickup_location">Pickup Location</option>
              </select>
            </div>
            <div>
              <label className="block text-[#5F6368] mb-1">Address</label>
              <input
                type="text"
                required
                value={newAddress}
                onChange={(e) => setNewAddress(e.target.value)}
                placeholder="Station Road"
                className="w-full px-2.5 py-2 border border-[#CCE5D4] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[#5F6368] mb-1">Max Capacity (kg)</label>
              <input
                type="number"
                value={newCapacityKg}
                onChange={(e) => setNewCapacityKg(e.target.value)}
                className="w-full px-2.5 py-2 border border-[#CCE5D4] rounded-lg"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 px-4 py-2 rounded-lg bg-[#188038] text-white font-medium cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Location
            </button>
            {locFeedback && <p className="sm:col-span-6 text-[#188038] font-medium">{locFeedback}</p>}
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {locations.map((loc) => (
              <div key={loc.id} className="bg-white p-4 rounded-xl border border-[#CCE5D4] text-xs space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-sm text-[#202124]">
                    {loc.code} · {loc.nameEn}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#E6F4EA] text-[#188038] font-semibold">
                    {loc.type}
                  </span>
                </div>
                <p className="text-[#5F6368]">{loc.address}</p>
                <p className="text-[#5F6368]">
                  Zones covered: {loc.associatedDeliveryZones.length ? loc.associatedDeliveryZones.join(', ') : 'None (Approval required)'} ·
                  Storage Zones: {zones.filter((z) => z.locationId === loc.id).length}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'inventory' && (
        <div className="bg-white rounded-xl border border-[#CCE5D4] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#E6F4EA] text-[#202124]">
              <tr>
                <th className="py-2.5 px-3">Location</th>
                <th className="py-2.5 px-3">Product / Variant</th>
                <th className="py-2.5 px-3">Physical</th>
                <th className="py-2.5 px-3">Available</th>
                <th className="py-2.5 px-3">Reserved</th>
                <th className="py-2.5 px-3">In Transit</th>
                <th className="py-2.5 px-3">Damaged / Quar.</th>
                <th className="py-2.5 px-3">Total Weight</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6F4EA]">
              {filteredBalances.map((b) => {
                const prod = products.find((p) => p.id === b.productId);
                return (
                  <tr key={b.id}>
                    <td className="py-2.5 px-3 font-mono">{b.locationId}</td>
                    <td className="py-2.5 px-3 font-medium">
                      {prod?.name.en || b.productId} ({b.variantKey} {b.unit})
                    </td>
                    <td className="py-2.5 px-3 tabular-nums">{b.physicalPackages}</td>
                    <td className="py-2.5 px-3 tabular-nums font-semibold text-[#188038]">
                      {b.availablePackages}
                    </td>
                    <td className="py-2.5 px-3 tabular-nums">{b.reservedPackages}</td>
                    <td className="py-2.5 px-3 tabular-nums text-amber-700">{b.inTransitPackages}</td>
                    <td className="py-2.5 px-3 tabular-nums">
                      {b.damagedPackages} / {b.quarantinedPackages}
                    </td>
                    <td className="py-2.5 px-3 tabular-nums">
                      {(b.physicalPackages * b.unitWeightKg).toLocaleString()} kg
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'transfers' && (
        <div className="space-y-4">
          <form
            onSubmit={handleCreateTransfer}
            className="bg-white p-4 rounded-xl border border-[#CCE5D4] grid grid-cols-1 sm:grid-cols-5 gap-3 items-end text-xs"
          >
            <div>
              <label className="block text-[#5F6368] mb-1">Source Location</label>
              <select
                value={txSrcId}
                onChange={(e) => setTxSrcId(e.target.value)}
                className="w-full px-2.5 py-2 border border-[#CCE5D4] rounded-lg"
              >
                {locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.code}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[#5F6368] mb-1">Destination Location</label>
              <select
                value={txDstId}
                onChange={(e) => setTxDstId(e.target.value)}
                className="w-full px-2.5 py-2 border border-[#CCE5D4] rounded-lg"
              >
                <option value="">Select destination...</option>
                {locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.code}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[#5F6368] mb-1">Product</label>
              <select
                value={txProdId}
                onChange={(e) => setTxProdId(e.target.value)}
                className="w-full px-2.5 py-2 border border-[#CCE5D4] rounded-lg"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name.en}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[#5F6368] mb-1">Packages</label>
              <input
                type="number"
                min={1}
                value={txQty}
                onChange={(e) => setTxQty(e.target.value)}
                className="w-full px-2.5 py-2 border border-[#CCE5D4] rounded-lg"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#188038] text-white font-medium cursor-pointer"
            >
              Create Approved Transfer
            </button>
            {txFeedback && <p className="sm:col-span-5 text-[#188038] font-medium">{txFeedback}</p>}
          </form>

          <div className="bg-white rounded-xl border border-[#CCE5D4] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#E6F4EA]">
                <tr>
                  <th className="py-2.5 px-3">Ref</th>
                  <th className="py-2.5 px-3">Route</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6F4EA]">
                {transfers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-[#5F6368]">
                      No stock transfers recorded yet.
                    </td>
                  </tr>
                ) : (
                  transfers.map((trf) => (
                    <tr key={trf.id}>
                      <td className="py-2.5 px-3 font-mono font-semibold">{trf.transferRef}</td>
                      <td className="py-2.5 px-3">
                        {trf.sourceLocationId} → {trf.destinationLocationId}
                      </td>
                      <td className="py-2.5 px-3 uppercase font-semibold">{trf.status}</td>
                      <td className="py-2.5 px-3 flex gap-2">
                        {trf.status === 'approved' && (
                          <button
                            type="button"
                            onClick={() => handleDispatch(trf)}
                            className="px-2.5 py-1 rounded bg-amber-600 text-white cursor-pointer"
                          >
                            Dispatch
                          </button>
                        )}
                        {(trf.status === 'in_transit' || trf.status === 'partially_received') && (
                          <button
                            type="button"
                            onClick={() => handleReceive(trf)}
                            className="px-2.5 py-1 rounded bg-[#188038] text-white cursor-pointer"
                          >
                            Receive & Verify
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'procurement' && (
        <div className="bg-white rounded-xl border border-[#CCE5D4] p-4 space-y-3 text-xs">
          <h3 className="text-sm font-semibold text-[#202124]">
            Supplier Performance & Procurement Overview ({purchaseRequests.length} Requests ·{' '}
            {goodsReceipts.length} Goods Receipts)
          </h3>
          {supplierComparison.length === 0 ? (
            <p className="text-[#5F6368]">No documented purchase orders yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {supplierComparison.map((s) => (
                <div key={s.supplierId} className="p-3 rounded-lg bg-[#F5F7F6] border border-[#CCE5D4]">
                  <p className="font-semibold text-[#202124]">Supplier: {s.supplierId}</p>
                  <p className="text-[#5F6368]">
                    POs: {s.poCount} · Total Spend: ৳{s.totalSpendBdt.toLocaleString()}
                  </p>
                  <p className="text-[#5F6368]">
                    Verified Receipts: {s.receivedCount} · Damaged: {s.damagedCount}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'quality' && (
        <div className="bg-white rounded-xl border border-[#CCE5D4] p-4 space-y-3 text-xs">
          <h3 className="text-sm font-semibold text-[#202124] flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-[#188038]" />
            Batch Traceability ({batches.length}), Inspections ({inspections.length}) & Quarantines (
            {quarantines.length})
          </h3>
          <p className="text-[#5F6368]">
            Allocation Policy: <strong className="uppercase">{config.defaultAllocationPolicy}</strong> ·
            Quarantined and recalled batches are blocked from customer allocation.
          </p>
        </div>
      )}

      {tab === 'replenishment' && (
        <div className="bg-white rounded-xl border border-[#CCE5D4] p-4 space-y-3 text-xs">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-semibold text-[#202124]">
              Replenishment Recommendations (Approval Required)
            </h3>
            <button
              type="button"
              onClick={() =>
                onSaveReplenishments(
                  generateReplenishmentRecommendations({ locations, balances })
                )
              }
              className="px-3 py-1.5 rounded-lg bg-[#188038] text-white font-medium cursor-pointer"
            >
              Generate Recommendations
            </button>
          </div>
          {replenishments.length === 0 ? (
            <p className="text-[#5F6368]">All locations are currently above safety stock.</p>
          ) : (
            replenishments.map((r) => (
              <div key={r.id} className="p-3 rounded-lg bg-[#F5F7F6] border border-[#CCE5D4]">
                <p className="font-semibold">
                  {r.locationId} · {r.productId} → {r.recommendedAction} ({r.recommendedPackages} packs)
                </p>
                <p className="text-[#5F6368]">{r.reason}</p>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'financials' && (
        <div className="bg-white rounded-xl border border-[#CCE5D4] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#E6F4EA]">
              <tr>
                <th className="py-2.5 px-3">Location</th>
                <th className="py-2.5 px-3">External Revenue</th>
                <th className="py-2.5 px-3">COGS</th>
                <th className="py-2.5 px-3">Operating Expenses</th>
                <th className="py-2.5 px-3">Contribution Profit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6F4EA]">
              {branchFinancials.map((bf) => {
                const opex =
                  bf.deliveryExpenseBdt +
                  bf.rentBdt +
                  bf.staffExpenseBdt +
                  bf.utilitiesBdt +
                  bf.packagingBdt +
                  bf.marketingBdt +
                  bf.otherExpenseBdt;
                return (
                  <tr key={bf.locationId}>
                    <td className="py-2.5 px-3 font-semibold">{bf.locationName}</td>
                    <td className="py-2.5 px-3 tabular-nums">৳{bf.revenueBdt.toLocaleString()}</td>
                    <td className="py-2.5 px-3 tabular-nums">৳{bf.cogsBdt.toLocaleString()}</td>
                    <td className="py-2.5 px-3 tabular-nums">৳{opex.toLocaleString()}</td>
                    <td className="py-2.5 px-3 tabular-nums font-bold text-[#188038]">
                      ৳{bf.contributionProfitBdt.toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'settings' && (
        <div className="bg-white rounded-xl border border-[#CCE5D4] p-4 space-y-4 text-xs">
          <h3 className="text-sm font-semibold text-[#202124]">
            Phase 10 Feature Flags (Controlled Activation)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(
              [
                ['multiLocationInventoryEnabled', 'Multi-Location Inventory'],
                ['branchManagementEnabled', 'Branch Management'],
                ['warehouseManagementEnabled', 'Warehouse Management'],
                ['storageBinTrackingEnabled', 'Storage Bin & Rack Tracking'],
                ['stockTransfersEnabled', 'Stock Transfers & Transit'],
                ['advancedProcurementEnabled', 'Advanced Procurement'],
                ['batchTrackingEnabled', 'Batch & Lot Tracking'],
                ['qualityControlEnabled', 'Rice Quality Control & Quarantine'],
                ['locationSpecificPricingEnabled', 'Location-Specific Pricing'],
                ['autoFulfillmentRoutingEnabled', 'Automatic Fulfillment Routing'],
                ['splitFulfillmentEnabled', 'Split Fulfillment (Optional)'],
                ['replenishmentRecommendationsEnabled', 'Replenishment Recommendations'],
              ] as [keyof FeatureFlagsConfig, string][]
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex items-center justify-between p-3 rounded-lg bg-[#F5F7F6] border border-[#CCE5D4] cursor-pointer"
              >
                <span className="font-medium text-[#202124]">{label}</span>
                <input
                  type="checkbox"
                  checked={Boolean(featureFlags[key])}
                  onChange={(e) =>
                    onUpdateFeatureFlags({
                      ...featureFlags,
                      [key]: e.target.checked,
                    })
                  }
                  className="accent-[#188038]"
                />
              </label>
            ))}
          </div>
          <div className="pt-2">
            <label className="block text-[#5F6368] mb-1">Default Batch Allocation Policy</label>
            <select
              value={config.defaultAllocationPolicy}
              onChange={(e) =>
                onUpdateConfig({
                  ...config,
                  defaultAllocationPolicy: e.target.value as SupplyChainConfig['defaultAllocationPolicy'],
                  updatedAt: new Date().toISOString(),
                })
              }
              className="px-3 py-2 border border-[#CCE5D4] rounded-lg"
            >
              <option value="fifo">FIFO (First Received, First Dispatched)</option>
              <option value="fefo">FEFO (Earliest Expiration First)</option>
              <option value="quality_priority">Quality-Approved Priority</option>
              <option value="manual">Manual Batch Selection</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );
}
