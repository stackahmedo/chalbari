import {
  DeliveryAssignment,
  DeliveryMethod,
  DeliveryStaffMember,
  DeliveryStatus,
} from '../types';

const ALLOWED_LOCAL_TRANSITIONS: Record<DeliveryStatus, DeliveryStatus[]> = {
  pending: ['assigned', 'cancelled'],
  assigned: ['accepted', 'assignment_rejected', 'picked_up', 'cancelled'],
  accepted: ['picked_up', 'assignment_rejected', 'delayed', 'cancelled'],
  picked_up: ['out_for_delivery', 'delayed', 'failed'],
  out_for_delivery: [
    'delivered',
    'delayed',
    'customer_unavailable',
    'address_incorrect',
    'failed',
    'returned',
  ],
  ready_for_dispatch: ['courier_booked', 'assigned', 'cancelled'],
  courier_booked: ['handed_over', 'cancelled'],
  handed_over: ['in_transit', 'returned'],
  in_transit: ['delivered', 'failed', 'returned'],
  delivered: ['returned'],
  assignment_rejected: ['assigned', 'pending', 'cancelled'],
  delayed: ['out_for_delivery', 'delivered', 'failed'],
  customer_unavailable: ['out_for_delivery', 'delivered', 'failed', 'returned'],
  address_incorrect: ['out_for_delivery', 'failed', 'returned', 'cancelled'],
  failed: ['assigned', 'out_for_delivery', 'returned', 'cancelled'],
  returned: [],
  cancelled: [],
};

export function validateDeliveryTransition(
  currentStatus: DeliveryStatus,
  nextStatus: DeliveryStatus,
  _method: DeliveryMethod
): { valid: boolean; reason?: string } {
  if (currentStatus === nextStatus) return { valid: true };
  const allowed = ALLOWED_LOCAL_TRANSITIONS[currentStatus] ?? [];
  if (!allowed.includes(nextStatus)) {
    return {
      valid: false,
      reason: `Invalid delivery status transition: ${currentStatus} → ${nextStatus}`,
    };
  }
  return { valid: true };
}

export function getDeliveryStatusLabel(status: DeliveryStatus, lang: 'en' | 'bn'): string {
  const map: Record<DeliveryStatus, { en: string; bn: string }> = {
    pending: { en: 'Pending', bn: 'অপেক্ষমাণ' },
    assigned: { en: 'Assigned', bn: 'স্টাফ নির্ধারিত' },
    accepted: { en: 'Accepted', bn: 'গৃহীত' },
    picked_up: { en: 'Picked Up', bn: 'সংগৃহীত' },
    out_for_delivery: { en: 'Out for Delivery', bn: 'ডেলিভারির পথে' },
    ready_for_dispatch: { en: 'Ready for Dispatch', bn: 'ডিসপ্যাচের জন্য প্রস্তুত' },
    courier_booked: { en: 'Courier Booked', bn: 'কুরিয়ার বুকড' },
    handed_over: { en: 'Handed Over', bn: 'কুরিয়ারে হস্তান্তর' },
    in_transit: { en: 'In Transit', bn: 'পরিবহনরত' },
    delivered: { en: 'Delivered', bn: 'ডেলিভারি সম্পন্ন' },
    assignment_rejected: { en: 'Rejected', bn: 'প্রত্যাখ্যাত' },
    delayed: { en: 'Delayed', bn: 'বিলম্বিত' },
    customer_unavailable: { en: 'Customer Unavailable', bn: 'গ্রাহক অনুপস্থিত' },
    address_incorrect: { en: 'Address Incorrect', bn: 'ঠিকানা ভুল' },
    failed: { en: 'Failed', bn: 'ব্যর্থ' },
    returned: { en: 'Returned', bn: 'ফেরত' },
    cancelled: { en: 'Cancelled', bn: 'বাতিল' },
  };
  return (map[status] ?? { en: status, bn: status })[lang];
}

export function getStaffActiveLoad(
  staffId: string,
  assignments: DeliveryAssignment[]
): number {
  return assignments.filter(
    (a) =>
      a.staffId === staffId &&
      !['delivered', 'returned', 'cancelled', 'failed', 'assignment_rejected'].includes(a.status)
  ).length;
}

export function findEligibleStaffForOrder(
  staffList: DeliveryStaffMember[],
  assignments: DeliveryAssignment[],
  zoneId = 'zone-saidpur-pourashava'
): DeliveryStaffMember | null {
  const candidates = staffList
    .filter(
      (s) =>
        s.status === 'active' &&
        s.available &&
        (s.assignedZoneIds.length === 0 || s.assignedZoneIds.includes(zoneId)) &&
        getStaffActiveLoad(s.id, assignments) < s.maxCapacity
    )
    .sort((a, b) => getStaffActiveLoad(a.id, assignments) - getStaffActiveLoad(b.id, assignments));

  return candidates[0] ?? null;
}
