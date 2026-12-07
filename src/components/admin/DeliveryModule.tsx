import { FormEvent, useMemo, useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  Plus,
  Truck,
  UserCheck,
  Zap,
} from 'lucide-react';
import {
  CodSettlement,
  CourierCode,
  CourierProviderConfig,
  DeliveryAssignment,
  DeliveryStaffMember,
  DeliveryStatus,
  DeliveryZoneConfig,
  Lang,
  OrderReceipt,
} from '../../types';
import { formatBDT, toLocaleDigits } from '../../data/translations';
import {
  findEligibleStaffForOrder,
  getDeliveryStatusLabel,
  getStaffActiveLoad,
} from '../../utils/deliveryWorkflow';
import { AdminModuleId } from './adminNav';
import { getDhakaDateKey, StatusBadge } from './AdminUi';

interface DeliveryModuleProps {
  lang: Lang;
  subModule: AdminModuleId;
  orders: OrderReceipt[];
  zones: DeliveryZoneConfig[];
  staff: DeliveryStaffMember[];
  couriers: CourierProviderConfig[];
  assignments: DeliveryAssignment[];
  settlements: CodSettlement[];
  onSaveZone: (zone: DeliveryZoneConfig) => void;
  onSaveStaff: (member: DeliveryStaffMember) => void;
  onSaveCourier: (courier: CourierProviderConfig) => void;
  onAssignStaff: (order: OrderReceipt, staffMember: DeliveryStaffMember) => void;
  onBookCourier: (
    order: OrderReceipt,
    courierCode: CourierCode,
    trackingNumber: string,
    consignmentId: string
  ) => void;
  onUpdateDeliveryStatus: (orderId: string, nextStatus: DeliveryStatus, note?: string) => void;
  onReconcileCod: (settlement: CodSettlement) => void;
}

export function DeliveryModule({
  lang,
  subModule,
  orders,
  zones,
  staff,
  couriers,
  assignments,
  settlements,
  onSaveZone,
  onSaveStaff,
  onSaveCourier,
  onAssignStaff,
  onBookCourier,
  onUpdateDeliveryStatus,
  onReconcileCod,
}: DeliveryModuleProps) {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [courierModalOrder, setCourierModalOrder] = useState<OrderReceipt | null>(null);
  const [bookCourierCode, setBookCourierCode] = useState<CourierCode>('steadfast');
  const [bookTracking, setBookTracking] = useState('');
  const [bookConsignment, setBookConsignment] = useState('');

  // New Staff state
  const [stName, setStName] = useState('');
  const [stPhone, setStPhone] = useState('');
  const [stPin, setStPin] = useState('2028');
  const [stVehicle, setStVehicle] = useState<DeliveryStaffMember['vehicleType']>('motorbike');

  // COD settlement quick input
  const [settleRef, setSettleRef] = useState('');
  const [settleCollected, setSettleCollected] = useState(0);

  const todayKey = getDhakaDateKey(new Date());

  const stats = useMemo(() => {
    const todayDeliveries = assignments.filter(
      (a) => getDhakaDateKey(a.createdAt) === todayKey
    ).length;
    const pendingAssign = orders.filter(
      (o) =>
        o.status !== 'cancelled' &&
        o.status !== 'delivered' &&
        !assignments.some((a) => a.orderId === o.id)
    ).length;
    const outForDelivery = assignments.filter(
      (a) => a.status === 'out_for_delivery' || a.status === 'in_transit'
    ).length;
    const delivered = assignments.filter((a) => a.status === 'delivered').length;
    const failed = assignments.filter(
      (a) => a.status === 'failed' || a.status === 'returned'
    ).length;
    const activeStaff = staff.filter((s) => s.status === 'active').length;
    const availableStaff = staff.filter((s) => s.status === 'active' && s.available).length;
    const pendingCod = assignments
      .filter((a) => !a.codSettled && a.expectedCodBdt > 0)
      .reduce((s, a) => s + a.expectedCodBdt, 0);
    const collectedUnreconciled = assignments
      .filter((a) => !a.codSettled && a.collectedCodBdt > 0)
      .reduce((s, a) => s + a.collectedCodBdt, 0);

    return {
      todayDeliveries,
      pendingAssign,
      outForDelivery,
      delivered,
      failed,
      activeStaff,
      availableStaff,
      pendingCod,
      collectedUnreconciled,
    };
  }, [assignments, orders, staff, todayKey]);

  const handleAutoAssign = (order: OrderReceipt) => {
    const eligible = findEligibleStaffForOrder(staff, assignments, 'zone-saidpur-pourashava');
    if (eligible) {
      onAssignStaff(order, eligible);
    }
  };

  const handleBookCourierSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!courierModalOrder) return;
    onBookCourier(
      courierModalOrder,
      bookCourierCode,
      bookTracking.trim() || `TRK-${Date.now().toString().slice(-6)}`,
      bookConsignment.trim() || `CNS-${Date.now().toString().slice(-5)}`
    );
    setCourierModalOrder(null);
    setBookTracking('');
    setBookConsignment('');
  };

  const handleAddStaff = (e: FormEvent) => {
    e.preventDefault();
    if (!stName.trim() || !stPhone.trim()) return;
    onSaveStaff({
      id: `staff-${Date.now().toString().slice(-5)}`,
      name: stName.trim(),
      phone: stPhone.trim(),
      pin: stPin.trim() || '1234',
      status: 'active',
      assignedZoneIds: ['zone-saidpur-pourashava'],
      vehicleType: stVehicle,
      available: true,
      maxCapacity: 10,
      completedCount: 0,
      failedCount: 0,
      outstandingCodBdt: 0,
    });
    setStName('');
    setStPhone('');
  };

  const handleSettleAllCollected = () => {
    const unsettled = assignments.filter((a) => !a.codSettled && a.collectedCodBdt > 0);
    if (unsettled.length === 0) return;
    const expected = unsettled.reduce((s, a) => s + a.expectedCodBdt, 0);
    const collected = settleCollected > 0 ? settleCollected : unsettled.reduce((s, a) => s + a.collectedCodBdt, 0);
    onReconcileCod({
      id: `settle-${Date.now().toString().slice(-5)}`,
      orderIds: unsettled.map((a) => a.orderId),
      expectedBdt: expected,
      collectedBdt: collected,
      discrepancyBdt: collected - expected,
      reference: settleRef.trim() || `CASH-${new Date().toISOString().slice(0, 10)}`,
      status: collected === expected ? 'reconciled' : 'partial',
      recordedAt: new Date().toISOString(),
    });
    setSettleRef('');
    setSettleCollected(0);
  };

  // ZONES & PRICING RULES VIEW
  if (subModule === 'delivery-zones' || subModule === 'delivery-charges') {
    return (
      <div className="space-y-4">
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4">
          <h2 className="text-sm font-semibold flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[var(--adm-primary)]" />
            <span>
              {lang === 'en'
                ? 'Centralized Delivery Zones & Pricing Rules'
                : 'ডেলিভারি জোন ও চার্জ কনফিগারেশন'}
            </span>
          </h2>
          <p className="mt-1 text-xs text-[var(--adm-text-muted)]">
            {lang === 'en'
              ? 'Local home delivery is restricted strictly to Saidpur Pourashava. All other districts use nationwide courier pricing.'
              : 'হোম ডেলিভারি শুধুমাত্র সৈয়দপুর পৌরসভার জন্য। অন্যান্য জেলায় কুরিয়ার প্রযোজ্য।'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {zones.map((z) => (
            <div
              key={z.id}
              className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-sm">{z.name[lang]}</p>
                  <p className="text-[11px] text-[var(--adm-text-muted)]">
                    {z.division} · {z.district} · {z.upazila}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSaveZone({ ...z, active: !z.active })}
                  className={`px-2.5 py-1 rounded border font-medium cursor-pointer ${
                    z.active
                      ? 'bg-[var(--adm-primary-soft)] text-[var(--adm-primary)] border-[var(--adm-primary)]/30'
                      : 'bg-[var(--adm-surface-alt)] text-[var(--adm-text-muted)] border-[var(--adm-border)]'
                  }`}
                >
                  {z.active ? 'Active' : 'Inactive'}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div>
                  <label className="block text-[10px] text-[var(--adm-text-muted)] mb-1">Base Fee ৳</label>
                  <input
                    type="number"
                    value={z.baseFeeBdt}
                    onChange={(e) =>
                      onSaveZone({ ...z, baseFeeBdt: Math.max(0, Number(e.target.value) || 0) })
                    }
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-[var(--adm-text-muted)] mb-1">Per-Kg ৳</label>
                  <input
                    type="number"
                    value={z.perKgFeeBdt}
                    onChange={(e) =>
                      onSaveZone({ ...z, perKgFeeBdt: Math.max(0, Number(e.target.value) || 0) })
                    }
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-[var(--adm-text-muted)] mb-1">Free Above ৳</label>
                  <input
                    type="number"
                    value={z.freeThresholdBdt}
                    onChange={(e) =>
                      onSaveZone({
                        ...z,
                        freeThresholdBdt: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-[var(--adm-text-muted)] mb-1">Max kg</label>
                  <input
                    type="number"
                    value={z.maxWeightKg}
                    onChange={(e) =>
                      onSaveZone({
                        ...z,
                        maxWeightKg: Math.max(1, Number(e.target.value) || 100),
                      })
                    }
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-[var(--adm-text-muted)] mb-1">Min Order ৳</label>
                  <input
                    type="number"
                    value={z.minOrderBdt}
                    onChange={(e) =>
                      onSaveZone({ ...z, minOrderBdt: Math.max(0, Number(e.target.value) || 0) })
                    }
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-[var(--adm-text-muted)] mb-1">Operating Hours</label>
                  <input
                    type="text"
                    value={z.operatingHours}
                    onChange={(e) => onSaveZone({ ...z, operatingHours: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // DELIVERY STAFF MANAGEMENT VIEW
  if (subModule === 'delivery-staff') {
    return (
      <div className="space-y-4">
        <form
          onSubmit={handleAddStaff}
          className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 grid grid-cols-2 sm:grid-cols-5 gap-2.5 items-end text-xs"
        >
          <div>
            <label className="block text-[10px] text-[var(--adm-text-muted)] mb-1">Staff Name</label>
            <input
              type="text"
              required
              value={stName}
              onChange={(e) => setStName(e.target.value)}
              placeholder="Md. Hasan"
              className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            />
          </div>
          <div>
            <label className="block text-[10px] text-[var(--adm-text-muted)] mb-1">Phone</label>
            <input
              type="text"
              required
              value={stPhone}
              onChange={(e) => setStPhone(e.target.value)}
              placeholder="017XXXXXXXX"
              className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            />
          </div>
          <div>
            <label className="block text-[10px] text-[var(--adm-text-muted)] mb-1">Portal PIN</label>
            <input
              type="text"
              value={stPin}
              onChange={(e) => setStPin(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[10px] text-[var(--adm-text-muted)] mb-1">Vehicle</label>
            <select
              value={stVehicle}
              onChange={(e) => setStVehicle(e.target.value as DeliveryStaffMember['vehicleType'])}
              className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            >
              <option value="bicycle">Bicycle</option>
              <option value="motorbike">Motorbike</option>
              <option value="van">Van</option>
              <option value="pickup">Pickup</option>
            </select>
          </div>
          <button
            type="submit"
            className="py-1.5 px-3 rounded-lg bg-[var(--adm-primary)] text-white font-semibold flex items-center justify-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Rider</span>
          </button>
        </form>

        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--adm-border)] text-[var(--adm-text-muted)]">
                <th className="py-2.5 px-4 font-medium">Staff</th>
                <th className="py-2.5 px-4 font-medium">Vehicle & PIN</th>
                <th className="py-2.5 px-4 font-medium">Workload</th>
                <th className="py-2.5 px-4 font-medium">Outstanding COD</th>
                <th className="py-2.5 px-4 font-medium">Availability</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--adm-border)]">
              {staff.map((s) => {
                const load = getStaffActiveLoad(s.id, assignments);
                return (
                  <tr key={s.id}>
                    <td className="py-3 px-4">
                      <p className="font-semibold">{s.name}</p>
                      <p className="text-[11px] text-[var(--adm-text-muted)] tabular-nums">
                        {s.phone}
                      </p>
                    </td>
                    <td className="py-3 px-4 capitalize">
                      {s.vehicleType} · PIN: <span className="font-mono">{s.pin}</span>
                    </td>
                    <td className="py-3 px-4 tabular-nums">
                      {load} / {s.maxCapacity} active
                    </td>
                    <td className="py-3 px-4 font-semibold tabular-nums">
                      {formatBDT(s.outstandingCodBdt, lang)}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => onSaveStaff({ ...s, available: !s.available })}
                        className={`px-2.5 py-1 rounded border font-medium cursor-pointer ${
                          s.available
                            ? 'bg-[var(--adm-primary-soft)] text-[var(--adm-primary)] border-[var(--adm-primary)]/30'
                            : 'bg-[var(--adm-surface-alt)] text-[var(--adm-text-muted)] border-[var(--adm-border)]'
                        }`}
                      >
                        {s.available ? 'Available' : 'Busy / Off'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // COURIER MANAGEMENT VIEW
  if (subModule === 'couriers') {
    return (
      <div className="space-y-4">
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--adm-border)] text-[var(--adm-text-muted)]">
                <th className="py-2.5 px-4 font-medium">Courier Provider</th>
                <th className="py-2.5 px-4 font-medium">Mode</th>
                <th className="py-2.5 px-4 font-medium">Base Fee</th>
                <th className="py-2.5 px-4 font-medium">Per-Kg Fee</th>
                <th className="py-2.5 px-4 font-medium">Max Weight</th>
                <th className="py-2.5 px-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--adm-border)]">
              {couriers.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 px-4">
                    <p className="font-semibold">{c.name}</p>
                    <p className="text-[11px] text-[var(--adm-text-muted)]">{c.coverageNote}</p>
                  </td>
                  <td className="py-3 px-4 uppercase">{c.mode}</td>
                  <td className="py-3 px-4 tabular-nums">
                    <input
                      type="number"
                      value={c.baseFeeBdt}
                      onChange={(e) =>
                        onSaveCourier({ ...c, baseFeeBdt: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="w-20 px-2 py-1 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
                    />
                  </td>
                  <td className="py-3 px-4 tabular-nums">
                    <input
                      type="number"
                      value={c.perKgFeeBdt}
                      onChange={(e) =>
                        onSaveCourier({ ...c, perKgFeeBdt: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="w-16 px-2 py-1 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
                    />
                  </td>
                  <td className="py-3 px-4 tabular-nums">{c.maxWeightKg} kg</td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => onSaveCourier({ ...c, active: !c.active })}
                      className={`px-2.5 py-1 rounded border font-medium cursor-pointer ${
                        c.active
                          ? 'bg-[var(--adm-primary-soft)] text-[var(--adm-primary)] border-[var(--adm-primary)]/30'
                          : 'bg-[var(--adm-surface-alt)] text-[var(--adm-text-muted)] border-[var(--adm-border)]'
                      }`}
                    >
                      {c.active ? 'Active' : 'Disabled'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // DEFAULT: DELIVERY DASHBOARD + ASSIGNMENTS + COD RECONCILIATION
  const activeOrders = orders.filter((o) => o.status !== 'cancelled');

  return (
    <div className="space-y-5">
      {/* Delivery KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-3">
        {[
          { label: "Today's Deliveries", val: toLocaleDigits(stats.todayDeliveries, lang) },
          { label: 'Pending Assign', val: toLocaleDigits(stats.pendingAssign, lang), tone: 'text-[#F9AB00]' },
          { label: 'Out for Delivery', val: toLocaleDigits(stats.outForDelivery, lang), tone: 'text-[#1A73E8]' },
          { label: 'Delivered', val: toLocaleDigits(stats.delivered, lang), tone: 'text-[var(--adm-primary)]' },
          { label: 'Failed / Returned', val: toLocaleDigits(stats.failed, lang), tone: 'text-[#D93025]' },
          { label: 'Available Staff', val: `${stats.availableStaff}/${stats.activeStaff}` },
          { label: 'Pending COD', val: formatBDT(stats.pendingCod, lang) },
        ].map((k) => (
          <div
            key={k.label}
            className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3"
          >
            <p className="text-[11px] text-[var(--adm-text-muted)] truncate">{k.label}</p>
            <p className={`mt-1 text-base font-semibold tabular-nums ${k.tone ?? ''}`}>{k.val}</p>
          </div>
        ))}
      </div>

      {/* COD Cash Handover Reconciliation Bar */}
      {stats.collectedUnreconciled > 0 && (
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-primary)] rounded-lg p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div>
            <p className="font-semibold text-[var(--adm-text)]">
              Collected COD awaiting reconciliation: {formatBDT(stats.collectedUnreconciled, lang)}
            </p>
            <p className="text-[11px] text-[var(--adm-text-muted)]">
              Confirm cash handover from delivery staff or courier settlement before marking settled.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="number"
              value={settleCollected || stats.collectedUnreconciled}
              onChange={(e) => setSettleCollected(Number(e.target.value) || 0)}
              className="w-24 px-2 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] tabular-nums"
            />
            <input
              type="text"
              value={settleRef}
              onChange={(e) => setSettleRef(e.target.value)}
              placeholder="Settlement ref"
              className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            />
            <button
              type="button"
              onClick={handleSettleAllCollected}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[var(--adm-primary)] text-white font-semibold cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Reconcile COD</span>
            </button>
          </div>
        </div>
      )}

      {/* Delivery Assignments Table */}
      <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--adm-border)] flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold flex items-center gap-1.5">
            <Truck className="w-4 h-4 text-[var(--adm-primary)]" />
            <span>Dispatch & Delivery Queue</span>
          </h2>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-1 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] text-xs"
          >
            <option value="all">All</option>
            <option value="unassigned">Unassigned</option>
            <option value="assigned">Assigned / Active</option>
            <option value="delivered">Delivered</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--adm-border)] text-[var(--adm-text-muted)]">
                <th className="py-2.5 px-4 font-medium">Order</th>
                <th className="py-2.5 px-4 font-medium">Destination & Zone</th>
                <th className="py-2.5 px-4 font-medium">Method / Courier</th>
                <th className="py-2.5 px-4 font-medium">Status</th>
                <th className="py-2.5 px-4 font-medium">COD</th>
                <th className="py-2.5 px-4 font-medium text-right">Dispatch Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--adm-border)]">
              {activeOrders
                .filter((o) => {
                  const asg = assignments.find((a) => a.orderId === o.id);
                  if (statusFilter === 'unassigned') return !asg;
                  if (statusFilter === 'assigned') return Boolean(asg && asg.status !== 'delivered');
                  if (statusFilter === 'delivered') return asg?.status === 'delivered';
                  return true;
                })
                .map((order) => {
                  const asg = assignments.find((a) => a.orderId === order.id);
                  const isLocal = order.zone === 'saidpur' || order.zone === 'dhaka';
                  return (
                    <tr key={order.id}>
                      <td className="py-3 px-4 font-semibold tabular-nums">
                        #{order.id}
                        <span className="block text-[11px] font-normal text-[var(--adm-text-muted)]">
                          {order.customerName}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-medium">
                          {isLocal ? 'Saidpur Pourashava' : order.district ?? 'Nationwide'}
                        </span>
                        <span className="block text-[11px] text-[var(--adm-text-muted)] max-w-[200px] truncate">
                          {order.address}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {asg ? (
                          <div>
                            <span className="font-medium">
                              {asg.staffName ?? asg.courierCode?.toUpperCase()}
                            </span>
                            {asg.trackingNumber && (
                              <span className="block text-[11px] font-mono text-[var(--adm-text-muted)]">
                                #{asg.trackingNumber}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-[var(--adm-text-muted)]">Unassigned</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge
                          tone={
                            asg?.status === 'delivered'
                              ? 'green'
                              : asg?.status === 'failed' || asg?.status === 'returned'
                              ? 'red'
                              : asg
                              ? 'blue'
                              : 'amber'
                          }
                        >
                          {asg ? getDeliveryStatusLabel(asg.status, lang) : 'Pending'}
                        </StatusBadge>
                      </td>
                      <td className="py-3 px-4 tabular-nums">
                        {order.paymentMethod === 'cod' ? formatBDT(order.totalBdt, lang) : 'Paid'}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                        {!asg && isLocal && (
                          <button
                            type="button"
                            onClick={() => handleAutoAssign(order)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--adm-primary)] text-white font-medium cursor-pointer"
                          >
                            <Zap className="w-3 h-3" />
                            <span>Auto-Assign</span>
                          </button>
                        )}
                        {!asg && (
                          <select
                            defaultValue=""
                            onChange={(e) => {
                              const st = staff.find((x) => x.id === e.target.value);
                              if (st) onAssignStaff(order, st);
                            }}
                            className="px-2 py-1 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
                          >
                            <option value="" disabled>
                              Assign Rider...
                            </option>
                            {staff
                              .filter((s) => s.status === 'active')
                              .map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.name} ({getStaffActiveLoad(s.id, assignments)}/{s.maxCapacity})
                                </option>
                              ))}
                          </select>
                        )}
                        {(!asg || asg.method === 'courier') && (
                          <button
                            type="button"
                            onClick={() => setCourierModalOrder(order)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] cursor-pointer"
                          >
                            <UserCheck className="w-3 h-3" />
                            <span>Book Courier</span>
                          </button>
                        )}
                        {asg && asg.status !== 'delivered' && (
                          <button
                            type="button"
                            onClick={() => onUpdateDeliveryStatus(order.id, 'delivered', 'Admin marked delivered')}
                            className="px-2 py-1 rounded border border-[var(--adm-primary)] text-[var(--adm-primary)] cursor-pointer"
                          >
                            Mark Delivered
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Settlement History */}
      {settlements.length > 0 && (
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2 text-xs">
          <h3 className="font-semibold">Recent COD Settlements</h3>
          <div className="divide-y divide-[var(--adm-border)]">
            {settlements.map((st) => (
              <div key={st.id} className="py-2 flex justify-between">
                <span>
                  {st.reference} · {st.orderIds.length} orders
                </span>
                <span className="font-semibold tabular-nums">
                  {formatBDT(st.collectedBdt, lang)} ({st.status})
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Book Courier Modal */}
      {courierModalOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/50"
          onClick={() => setCourierModalOrder(null)}
        >
          <form
            onSubmit={handleBookCourierSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface)] p-5 space-y-3 text-xs"
          >
            <h3 className="text-sm font-semibold">
              Book Courier for #{courierModalOrder.id}
            </h3>
            <select
              value={bookCourierCode}
              onChange={(e) => setBookCourierCode(e.target.value as CourierCode)}
              className="w-full px-2.5 py-2 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            >
              {couriers.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={bookConsignment}
              onChange={(e) => setBookConsignment(e.target.value)}
              placeholder="Consignment ID"
              className="w-full px-2.5 py-2 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            />
            <input
              type="text"
              value={bookTracking}
              onChange={(e) => setBookTracking(e.target.value)}
              placeholder="Tracking Number"
              className="w-full px-2.5 py-2 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            />
            <button
              type="submit"
              className="w-full py-2 rounded-lg bg-[var(--adm-primary)] text-white font-semibold cursor-pointer"
            >
              Confirm Courier Booking
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
