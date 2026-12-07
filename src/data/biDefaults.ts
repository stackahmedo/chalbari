import {
  BreakEvenInput,
  BusinessTargetRecord,
  InfrastructureCostItem,
} from '../types';

export const DEFAULT_BUSINESS_TARGETS: BusinessTargetRecord[] = [
  {
    id: 'tgt-daily-orders',
    metricId: 'kpi_recognized_revenue',
    label: 'Daily Completed Orders (Soft Launch)',
    periodType: 'daily',
    targetValue: 10,
    unit: 'orders',
    updatedAt: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 'tgt-monthly-sales',
    metricId: 'kpi_recognized_revenue',
    label: 'Monthly Recognized Sales',
    periodType: 'monthly',
    targetValue: 250000,
    unit: 'BDT',
    updatedAt: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 'tgt-gross-margin',
    metricId: 'kpi_gross_profit',
    label: 'Target Gross Margin',
    periodType: 'monthly',
    targetValue: 18,
    unit: 'pct',
    updatedAt: '2026-12-01T00:00:00.000Z',
  },
];

export const DEFAULT_BREAK_EVEN_INPUT: BreakEvenInput = {
  avgNetOrderRevenueBdt: 2000,
  avgProductCostBdt: 1560,
  avgPackagingCostBdt: 20,
  avgDeliverySubsidyBdt: 30,
  paymentFeePct: 1.5,
  otherVariableCostBdt: 10,
  monthlyFixedExpensesBdt: 25000,
  operatingDaysPerMonth: 26,
};

export const DEFAULT_INFRASTRUCTURE_COSTS: InfrastructureCostItem[] = [
  {
    id: 'inf-hosting',
    category: 'Website & Database Hosting (Free Tier)',
    amountBdt: 0,
    costType: 'actual_invoice',
    month: '2026-12',
    notes: 'Static/Edge + PostgreSQL free tier baseline',
  },
  {
    id: 'inf-messaging',
    category: 'WhatsApp / Paid Messaging',
    amountBdt: 0,
    costType: 'estimated',
    month: '2026-12',
    notes: 'Disabled until owner approval',
  },
];
