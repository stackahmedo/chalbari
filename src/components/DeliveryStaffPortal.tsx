import { FormEvent, useState } from 'react';
import { CheckCircle2, LogOut, MapPin, Phone, Truck, XCircle } from 'lucide-react';
import {
  AppRoute,
  DeliveryAssignment,
  DeliveryProof,
  DeliveryStaffMember,
  DeliveryStatus,
  Lang,
  OrderReceipt,
  RiceProduct,
} from '../types';
import { formatBDT } from '../data/translations';
import { getDeliveryStatusLabel } from '../utils/deliveryWorkflow';

interface DeliveryStaffPortalProps {
  lang: Lang;
  staffList: DeliveryStaffMember[];
  assignments: DeliveryAssignment[];
  orders: OrderReceipt[];
  products: RiceProduct[];
  onUpdateStatus: (
    orderId: string,
    nextStatus: DeliveryStatus,
    note?: string,
    proof?: DeliveryProof,
    collectedCodBdt?: number
  ) => void;
  onNavigate: (route: AppRoute) => void;
}

const STAFF_SESSION_KEY = 'chalbari_delivery_staff_id_v1';

export function DeliveryStaffPortal({
  lang,
  staffList,
  assignments,
  orders,
  products,
  onUpdateStatus,
  onNavigate,
}: DeliveryStaffPortalProps) {
  const [staffId, setStaffId] = useState<string | null>(() => {
    try {
      return window.sessionStorage.getItem(STAFF_SESSION_KEY);
    } catch {
      return null;
    }
  });
  const [phoneInput, setPhoneInput] = useState('01755-100200');
  const [pinInput, setPinInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  // Proof of Delivery modal state
  const [podOrderId, setPodOrderId] = useState<string | null>(null);
  const [recipientName, setRecipientName] = useState('');
  const [podMethod, setPodMethod] = useState<DeliveryProof['method']>('confirmation');
  const [codCollected, setCodCollected] = useState(0);
  const [podNotes, setPodNotes] = useState('');

  const activeStaff = staffList.find((s) => s.id === staffId) ?? null;

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const cleanPhone = phoneInput.replace(/[\s-]/g, '');
    const found = staffList.find(
      (s) =>
        s.status === 'active' &&
        s.phone.replace(/[\s-]/g, '') === cleanPhone &&
        s.pin === pinInput.trim()
    );
    if (!found) {
      setAuthError('Invalid phone number or PIN.');
      return;
    }
    try {
      window.sessionStorage.setItem(STAFF_SESSION_KEY, found.id);
    } catch {
      // ignore
    }
    setStaffId(found.id);
    setPinInput('');
  };

  const handleLogout = () => {
    try {
      window.sessionStorage.removeItem(STAFF_SESSION_KEY);
    } catch {
      // ignore
    }
    setStaffId(null);
  };

  if (!activeStaff) {
    return (
      <div className="min-h-screen bg-[#F5F7F6] text-[#202124] flex items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm bg-white rounded-lg border border-[#DADCE0] p-6 space-y-4"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#E6F4EA] text-[#188038] flex items-center justify-center">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#188038]">delivery.chalbari.com</p>
              <h1 className="text-base font-semibold">
                {lang === 'en' ? 'Delivery Staff Portal' : 'ডেলিভারি স্টাফ পোর্টাল'}
              </h1>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-[#5F6368] mb-1">Phone Number</label>
              <input
                type="text"
                required
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#DADCE0] bg-[#F8FAF9]"
              />
            </div>
            <div>
              <label className="block text-[#5F6368] mb-1">Staff PIN</label>
              <input
                type="password"
                required
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="2026"
                className="w-full px-3 py-2.5 rounded-lg border border-[#DADCE0] bg-[#F8FAF9]"
              />
            </div>
          </div>

          {authError && <p className="text-xs text-[#D93025] font-medium">{authError}</p>}

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-[#188038] text-white text-sm font-semibold cursor-pointer"
          >
            Sign In
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ page: 'home' })}
            className="w-full py-1.5 text-xs text-[#5F6368] cursor-pointer"
          >
            ← Back to Storefront
          </button>
        </form>
      </div>
    );
  }

  // Strictly filter assignments belonging ONLY to this delivery staff member
  const myAssignments = assignments.filter((a) => a.staffId === activeStaff.id);

  const handleSubmitPod = (e: FormEvent) => {
    e.preventDefault();
    if (!podOrderId) return;
    onUpdateStatus(
      podOrderId,
      'delivered',
      podNotes.trim() || 'Delivered with POD',
      {
        method: podMethod,
        recipientName: recipientName.trim() || 'Customer',
        otpVerified: podMethod === 'otp',
        notes: podNotes.trim(),
        recordedAt: new Date().toISOString(),
        recordedBy: activeStaff.name,
      },
      codCollected
    );
    setPodOrderId(null);
    setRecipientName('');
    setPodNotes('');
  };

  return (
    <div className="min-h-screen bg-[#F5F7F6] text-[#202124] pb-10">
      <header className="sticky top-0 z-20 bg-white border-b border-[#DADCE0] px-4 py-3 flex items-center justify-between">
        <div>
          <p className="text-[11px] font-semibold text-[#188038]">Chal Bari Rider</p>
          <p className="text-sm font-semibold">{activeStaff.name}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DADCE0] text-xs font-medium cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Logout</span>
        </button>
      </header>

      <main className="max-w-lg mx-auto p-4 space-y-4">
        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="bg-white border border-[#DADCE0] rounded-lg p-3">
            <p className="text-[#5F6368]">Assigned Deliveries</p>
            <p className="mt-1 text-lg font-semibold tabular-nums">{myAssignments.length}</p>
          </div>
          <div className="bg-white border border-[#DADCE0] rounded-lg p-3">
            <p className="text-[#5F6368]">Collected COD</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-[#188038]">
              {formatBDT(
                myAssignments.reduce((s, a) => s + a.collectedCodBdt, 0),
                lang
              )}
            </p>
          </div>
        </div>

        {myAssignments.length === 0 ? (
          <div className="bg-white border border-[#DADCE0] rounded-lg p-8 text-center text-xs text-[#5F6368]">
            No deliveries assigned to you yet.
          </div>
        ) : (
          myAssignments.map((asg) => {
            const order = orders.find((o) => o.id === asg.orderId);
            if (!order) return null;
            const totalKg = order.items.reduce((s, i) => s + i.weightKg * i.quantity, 0);

            return (
              <div
                key={asg.id}
                className="bg-white border border-[#DADCE0] rounded-lg p-4 space-y-3 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-sm">
                      #{order.id} · {order.customerName}
                    </p>
                    <p className="text-[#5F6368] mt-0.5">{order.address}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-[#E6F4EA] text-[#188038] font-medium whitespace-nowrap">
                    {getDeliveryStatusLabel(asg.status, lang)}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 text-[11px] text-[#5F6368]">
                  <span>Weight: {totalKg} kg</span>
                  <span>·</span>
                  <span>
                    COD:{' '}
                    <strong className="text-[#202124]">
                      {asg.expectedCodBdt > 0 ? formatBDT(asg.expectedCodBdt, lang) : 'Prepaid'}
                    </strong>
                  </span>
                </div>

                <div className="bg-[#F8FAF9] border border-[#DADCE0] rounded p-2 space-y-1">
                  {order.items.map((it) => {
                    const p = products.find((x) => x.id === it.productId);
                    return (
                      <p key={it.key} className="flex justify-between">
                        <span>{p?.name[lang] ?? it.productId}</span>
                        <span className="tabular-nums">
                          {it.weightKg}kg × {it.quantity}
                        </span>
                      </p>
                    );
                  })}
                </div>

                <div className="flex gap-2">
                  <a
                    href={`tel:${order.phone}`}
                    className="flex-1 py-2 rounded-lg border border-[#DADCE0] flex items-center justify-center gap-1.5 font-medium"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#188038]" />
                    <span>Call Customer</span>
                  </a>
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(order.address)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-2 rounded-lg border border-[#DADCE0] flex items-center justify-center gap-1.5 font-medium"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#1A73E8]" />
                    <span>Directions</span>
                  </a>
                </div>

                {asg.status !== 'delivered' && asg.status !== 'failed' && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {asg.status === 'assigned' && (
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(order.id, 'accepted', 'Rider accepted')}
                        className="flex-1 py-2 rounded-lg bg-[#188038] text-white font-semibold cursor-pointer"
                      >
                        Accept
                      </button>
                    )}
                    {asg.status === 'accepted' && (
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(order.id, 'picked_up', 'Picked up from mill')}
                        className="flex-1 py-2 rounded-lg bg-[#188038] text-white font-semibold cursor-pointer"
                      >
                        Mark Picked Up
                      </button>
                    )}
                    {asg.status === 'picked_up' && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateStatus(order.id, 'out_for_delivery', 'Out for delivery')
                        }
                        className="flex-1 py-2 rounded-lg bg-[#1A73E8] text-white font-semibold cursor-pointer"
                      >
                        Out for Delivery
                      </button>
                    )}
                    {(asg.status === 'out_for_delivery' || asg.status === 'picked_up') && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setPodOrderId(order.id);
                            setRecipientName(order.customerName);
                            setCodCollected(asg.expectedCodBdt);
                          }}
                          className="flex-1 py-2 rounded-lg bg-[#188038] text-white font-semibold flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Complete + POD</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateStatus(order.id, 'failed', 'Customer unavailable')
                          }
                          className="px-3 py-2 rounded-lg border border-red-200 text-[#D93025] font-medium flex items-center gap-1 cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Failed</span>
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </main>

      {/* Proof of Delivery Modal */}
      {podOrderId && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 bg-black/50"
          onClick={() => setPodOrderId(null)}
        >
          <form
            onSubmit={handleSubmitPod}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-lg bg-white border border-[#DADCE0] p-5 space-y-3 text-xs"
          >
            <h2 className="text-sm font-semibold">Proof of Delivery · #{podOrderId}</h2>
            <div>
              <label className="block text-[#5F6368] mb-1">Method</label>
              <select
                value={podMethod}
                onChange={(e) => setPodMethod(e.target.value as DeliveryProof['method'])}
                className="w-full px-2.5 py-2 rounded border border-[#DADCE0] bg-[#F8FAF9]"
              >
                <option value="confirmation">Direct Confirmation</option>
                <option value="otp">Customer OTP</option>
                <option value="signature">Recipient Signature</option>
              </select>
            </div>
            <div>
              <label className="block text-[#5F6368] mb-1">Recipient Name</label>
              <input
                type="text"
                required
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="w-full px-2.5 py-2 rounded border border-[#DADCE0] bg-[#F8FAF9]"
              />
            </div>
            <div>
              <label className="block text-[#5F6368] mb-1">COD Collected (৳)</label>
              <input
                type="number"
                min={0}
                value={codCollected}
                onChange={(e) => setCodCollected(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-2.5 py-2 rounded border border-[#DADCE0] bg-[#F8FAF9] tabular-nums"
              />
            </div>
            <input
              type="text"
              value={podNotes}
              onChange={(e) => setPodNotes(e.target.value)}
              placeholder="Delivery notes (optional)"
              className="w-full px-2.5 py-2 rounded border border-[#DADCE0] bg-[#F8FAF9]"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#188038] text-white font-semibold cursor-pointer"
            >
              Confirm Delivery & Record COD
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
