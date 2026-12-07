import {
  AccountingPeriod,
  BudgetItem,
  ChartAccount,
  FinancialAccount,
  TaxRuleConfig,
} from '../types';

export const DEFAULT_CHART_OF_ACCOUNTS: ChartAccount[] = [
  // Assets (1000s)
  { id: 'acc-cash', code: '1010', name: 'Cash in Hand', type: 'asset', isSystem: true, active: true },
  { id: 'acc-petty', code: '1015', name: 'Petty Cash', type: 'asset', isSystem: true, active: true },
  { id: 'acc-bank', code: '1020', name: 'Bank Account', type: 'asset', isSystem: true, active: true },
  { id: 'acc-bkash', code: '1030', name: 'bKash Merchant Balance', type: 'asset', isSystem: true, active: true },
  { id: 'acc-nagad', code: '1035', name: 'Nagad Merchant Balance', type: 'asset', isSystem: true, active: true },
  { id: 'acc-ar', code: '1100', name: 'Accounts Receivable', type: 'asset', isSystem: true, active: true },
  { id: 'acc-staff-ar', code: '1110', name: 'Delivery Staff Receivables', type: 'asset', isSystem: true, active: true },
  { id: 'acc-courier-ar', code: '1120', name: 'Courier Receivables', type: 'asset', isSystem: true, active: true },
  { id: 'acc-inventory', code: '1200', name: 'Inventory (Rice Stock)', type: 'asset', isSystem: true, active: true },
  { id: 'acc-fixed', code: '1500', name: 'Fixed Assets & Equipment', type: 'asset', isSystem: true, active: true },

  // Liabilities (2000s)
  { id: 'acc-ap', code: '2010', name: 'Accounts Payable (Suppliers)', type: 'liability', isSystem: true, active: true },
  { id: 'acc-advances', code: '2020', name: 'Customer Advances', type: 'liability', isSystem: true, active: true },
  { id: 'acc-tax-payable', code: '2100', name: 'Tax / VAT Payable', type: 'liability', isSystem: true, active: true },
  { id: 'acc-loans', code: '2200', name: 'Loans Payable', type: 'liability', isSystem: true, active: true },

  // Equity (3000s)
  { id: 'acc-capital', code: '3010', name: "Owner's Capital", type: 'equity', isSystem: true, active: true },
  { id: 'acc-drawings', code: '3020', name: "Owner's Drawings", type: 'equity', isSystem: true, active: true },
  { id: 'acc-retained', code: '3030', name: 'Retained Earnings', type: 'equity', isSystem: true, active: true },

  // Revenue (4000s)
  { id: 'acc-retail-sales', code: '4010', name: 'Retail Sales Revenue', type: 'revenue', isSystem: true, active: true },
  { id: 'acc-wholesale-sales', code: '4020', name: 'Wholesale Sales Revenue', type: 'revenue', isSystem: true, active: true },
  { id: 'acc-delivery-income', code: '4030', name: 'Delivery Income', type: 'revenue', isSystem: true, active: true },

  // COGS (5000s)
  { id: 'acc-cogs', code: '5010', name: 'Cost of Goods Sold (Rice)', type: 'cogs', isSystem: true, active: true },
  { id: 'acc-inbound-freight', code: '5020', name: 'Inbound Mill Transportation', type: 'cogs', isSystem: true, active: true },

  // Operating Expenses (6000s)
  { id: 'acc-exp-rent', code: '6010', name: 'Shop & Warehouse Rent', type: 'expense', isSystem: true, active: true },
  { id: 'acc-exp-salary', code: '6020', name: 'Staff Salaries', type: 'expense', isSystem: true, active: true },
  { id: 'acc-exp-delivery', code: '6030', name: 'Local Delivery & Courier Charges', type: 'expense', isSystem: true, active: true },
  { id: 'acc-exp-packaging', code: '6040', name: 'Packaging & Sacks', type: 'expense', isSystem: true, active: true },
  { id: 'acc-exp-marketing', code: '6050', name: 'Marketing & Advertising', type: 'expense', isSystem: true, active: true },
  { id: 'acc-exp-utilities', code: '6060', name: 'Electricity & Internet', type: 'expense', isSystem: true, active: true },
  { id: 'acc-exp-misc', code: '6090', name: 'Miscellaneous Expenses', type: 'expense', isSystem: true, active: true },
];

export const DEFAULT_FINANCIAL_ACCOUNTS: FinancialAccount[] = [
  {
    id: 'fin-cash',
    name: 'Physical Shop Cash (Saidpur)',
    kind: 'cash',
    linkedChartAccountId: 'acc-cash',
    openingBalanceBdt: 0,
    reconciledBalanceBdt: 0,
  },
  {
    id: 'fin-bank',
    name: 'Chal Bari Business Bank Account',
    kind: 'bank',
    linkedChartAccountId: 'acc-bank',
    openingBalanceBdt: 0,
    reconciledBalanceBdt: 0,
  },
  {
    id: 'fin-bkash',
    name: 'bKash Merchant (01302-059685)',
    kind: 'bkash',
    linkedChartAccountId: 'acc-bkash',
    openingBalanceBdt: 0,
    reconciledBalanceBdt: 0,
  },
  {
    id: 'fin-nagad',
    name: 'Nagad Merchant (01302-059685)',
    kind: 'nagad',
    linkedChartAccountId: 'acc-nagad',
    openingBalanceBdt: 0,
    reconciledBalanceBdt: 0,
  },
];

export const DEFAULT_ACCOUNTING_PERIODS: AccountingPeriod[] = [
  {
    id: 'period-2026-12',
    name: 'December 2026',
    startDate: '2026-12-01',
    endDate: '2026-12-31',
    status: 'open',
  },
];

export const EXPENSE_CATEGORIES = [
  'Shop rent',
  'Staff salary',
  'Local delivery',
  'Courier charges',
  'Packaging',
  'Marketing',
  'Electricity',
  'Internet',
  'Transportation',
  'Repairs',
  'Miscellaneous',
] as const;

export const DEFAULT_BUDGETS: BudgetItem[] = [
  { id: 'bud-rent', category: 'Shop rent', period: '2026-12', plannedBdt: 15000, alertThresholdPct: 85 },
  { id: 'bud-mkt', category: 'Marketing', period: '2026-12', plannedBdt: 10000, alertThresholdPct: 80 },
  { id: 'bud-del', category: 'Local delivery', period: '2026-12', plannedBdt: 12000, alertThresholdPct: 85 },
];

export const DEFAULT_TAX_CONFIG: TaxRuleConfig = {
  id: 'tax-bd-default',
  name: 'Bangladesh Basic Foodgrain Exemption (Configurable)',
  tinNumber: '',
  binNumber: '',
  tradeLicense: '',
  ratePct: 0,
  inclusive: true,
  exemptBasicRice: true,
  active: false,
};
