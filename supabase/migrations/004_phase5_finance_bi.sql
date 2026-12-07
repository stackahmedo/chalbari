-- Chal Bari Phase 5: Finance, Double-Entry Accounting, Treasury, Expenses, Budgets & Tax

CREATE TABLE IF NOT EXISTS chart_of_accounts (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  account_type TEXT NOT NULL CHECK (account_type IN ('asset', 'liability', 'equity', 'revenue', 'cogs', 'expense')),
  is_system BOOLEAN NOT NULL DEFAULT FALSE,
  active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS accounting_periods (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  closed_by TEXT,
  closed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS journal_entries (
  id TEXT PRIMARY KEY,
  journal_number TEXT UNIQUE NOT NULL,
  entry_date DATE NOT NULL,
  period_id TEXT NOT NULL REFERENCES accounting_periods(id),
  reference_type TEXT NOT NULL,
  reference_key TEXT UNIQUE NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'posted' CHECK (status IN ('draft', 'pending_approval', 'posted', 'reversed')),
  created_by TEXT NOT NULL,
  approved_by TEXT,
  reversed_by_entry_id TEXT REFERENCES journal_entries(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS journal_entry_lines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  journal_entry_id TEXT NOT NULL REFERENCES journal_entries(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL REFERENCES chart_of_accounts(id) ON DELETE RESTRICT,
  debit_bdt INTEGER NOT NULL DEFAULT 0 CHECK (debit_bdt >= 0),
  credit_bdt INTEGER NOT NULL DEFAULT 0 CHECK (credit_bdt >= 0),
  memo TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS financial_accounts (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  kind TEXT NOT NULL,
  linked_chart_account_id TEXT NOT NULL REFERENCES chart_of_accounts(id),
  opening_balance_bdt INTEGER NOT NULL DEFAULT 0,
  reconciled_balance_bdt INTEGER NOT NULL DEFAULT 0,
  last_reconciled_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS expenses (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  amount_bdt INTEGER NOT NULL CHECK (amount_bdt > 0),
  expense_date DATE NOT NULL,
  paid_from_account_id TEXT NOT NULL REFERENCES financial_accounts(id),
  payee TEXT NOT NULL,
  description TEXT DEFAULT '',
  recurring BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  journal_entry_id TEXT REFERENCES journal_entries(id),
  created_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS budgets (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  period TEXT NOT NULL,
  planned_bdt INTEGER NOT NULL CHECK (planned_bdt >= 0),
  alert_threshold_pct INTEGER NOT NULL DEFAULT 85
);

CREATE TABLE IF NOT EXISTS tax_rules (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  tin_number TEXT DEFAULT '',
  bin_number TEXT DEFAULT '',
  trade_license TEXT DEFAULT '',
  rate_pct NUMERIC(5,2) NOT NULL DEFAULT 0,
  inclusive BOOLEAN NOT NULL DEFAULT TRUE,
  exempt_basic_rice BOOLEAN NOT NULL DEFAULT TRUE,
  active BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS inventory_cost_layers (
  product_id TEXT PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
  total_units INTEGER NOT NULL DEFAULT 0 CHECK (total_units >= 0),
  total_cost_bdt INTEGER NOT NULL DEFAULT 0 CHECK (total_cost_bdt >= 0),
  weighted_avg_cost_bdt INTEGER NOT NULL DEFAULT 0 CHECK (weighted_avg_cost_bdt >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_journal_date ON journal_entries(entry_date DESC);
CREATE INDEX IF NOT EXISTS idx_journal_lines_account ON journal_entry_lines(account_id);
CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(expense_date DESC);
