import {
  LaunchApprovalGate,
  LaunchEmergencyControls,
  SoftLaunchConfig,
} from '../types';

export const DEFAULT_LAUNCH_GATES: LaunchApprovalGate[] = [
  {
    id: 'gate_a_security_db',
    code: 'Gate A',
    title: 'Security & Database Readiness',
    description: 'RBAC, secret isolation, RLS migrations, and backup export verified.',
    status: 'pending',
  },
  {
    id: 'gate_b_inventory_pricing',
    code: 'Gate B',
    title: 'Physical Inventory & Pricing Verification',
    description: 'All SKUs, units (kg/pack/sack), opening counts, and positive contribution margins verified.',
    status: 'pending',
  },
  {
    id: 'gate_c_payment_delivery',
    code: 'Gate C',
    title: 'Payment & Delivery Readiness',
    description: 'Saidpur Pourashava local zone, courier restrictions, and COD/bKash/Nagad verification tested.',
    status: 'pending',
  },
  {
    id: 'gate_d_staff_sops',
    code: 'Gate D',
    title: 'Staff Onboarding & Bengali SOPs',
    description: 'Individual least-privilege staff accounts and Bengali/English SOP training completed.',
    status: 'pending',
  },
  {
    id: 'gate_e_internal_e2e',
    code: 'Gate E',
    title: 'Internal End-to-End Test Orders',
    description: 'Isolated test orders, cancellations, refunds, and double-entry journals passed.',
    status: 'pending',
  },
  {
    id: 'gate_f_production_deploy',
    code: 'Gate F',
    title: 'Production Infrastructure & Domain',
    description: 'Hosting, HTTPS, DNS, and isolated production environment variables verified (requires owner approval).',
    status: 'pending',
  },
  {
    id: 'gate_g_soft_launch',
    code: 'Gate G',
    title: 'Controlled Soft Launch Approval',
    description: 'Approve limited daily capacity (5–10 orders/day) within Saidpur Pourashava.',
    status: 'pending',
  },
  {
    id: 'gate_h_public_launch',
    code: 'Gate H',
    title: 'Public Launch Approval',
    description: 'Open https://chalbari.com to full public traffic after supervised soft launch.',
    status: 'pending',
  },
  {
    id: 'gate_i_nationwide_courier',
    code: 'Gate I',
    title: 'Nationwide Courier Expansion',
    description: 'Commercial courier rates, weight caps, and COD settlement schedule verified.',
    status: 'pending',
  },
  {
    id: 'gate_j_external_messaging',
    code: 'Gate J',
    title: 'External Messaging / WhatsApp Activation',
    description: 'Separate owner approval required before connecting real WhatsApp or paid messaging.',
    status: 'pending',
  },
];

export const DEFAULT_SOFT_LAUNCH_CONFIG: SoftLaunchConfig = {
  enabled: true,
  maxDailyOrders: 10,
  maxOrderWeightKg: 50,
  localDeliveryOnly: true,
  enabledPaymentMethods: ['cod', 'bkash', 'nagad'],
  manualConfirmationRequired: true,
  courierPaused: true,
  externalMessagingPaused: true,
};

export const DEFAULT_LAUNCH_EMERGENCY_CONTROLS: LaunchEmergencyControls = {
  checkoutPaused: false,
  localDeliveryPaused: false,
  nationwideCourierPaused: true,
  promotionalDiscountsPaused: false,
  externalMessagingPaused: true,
  backgroundWorkersPaused: false,
  maintenanceMode: false,
};
