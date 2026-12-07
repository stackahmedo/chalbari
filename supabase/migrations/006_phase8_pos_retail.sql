-- Chal Bari Phase 8: Point of Sale, Registers, Shifts, Loose Rice & Barcodes

CREATE TABLE IF NOT EXISTS pos_registers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pos_devices (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  register_id TEXT NOT NULL REFERENCES pos_registers(id),
  status TEXT NOT NULL DEFAULT 'authorized' CHECK (status IN ('authorized', 'revoked')),
  last_active_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pos_shifts (
  id TEXT PRIMARY KEY,
  register_id TEXT NOT NULL REFERENCES pos_registers(id),
  cashier_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed', 'reconciled')),
  opening_cash_bdt INTEGER NOT NULL DEFAULT 0 CHECK (opening_cash_bdt >= 0),
  cash_sales_bdt INTEGER NOT NULL DEFAULT 0,
  digital_sales_bdt INTEGER NOT NULL DEFAULT 0,
  credit_sales_bdt INTEGER NOT NULL DEFAULT 0,
  refunds_bdt INTEGER NOT NULL DEFAULT 0,
  expected_cash_bdt INTEGER NOT NULL DEFAULT 0,
  actual_cash_bdt INTEGER,
  discrepancy_bdt INTEGER,
  opened_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  closed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS pos_cash_movements (
  id TEXT PRIMARY KEY,
  shift_id TEXT NOT NULL REFERENCES pos_shifts(id) ON DELETE CASCADE,
  register_id TEXT NOT NULL REFERENCES pos_registers(id),
  movement_type TEXT NOT NULL CHECK (movement_type IN ('deposit', 'withdrawal', 'petty_cash', 'treasury_transfer')),
  amount_bdt INTEGER NOT NULL CHECK (amount_bdt > 0),
  reason TEXT NOT NULL,
  actor TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS loose_rice_stock (
  product_id TEXT PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
  available_grams INTEGER NOT NULL DEFAULT 0 CHECK (available_grams >= 0),
  cost_per_kg_bdt INTEGER NOT NULL DEFAULT 0,
  selling_per_kg_bdt INTEGER NOT NULL DEFAULT 0,
  batch_ref TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS inventory_transformations (
  id TEXT PRIMARY KEY,
  source_product_id TEXT NOT NULL REFERENCES products(id),
  sacks_opened INTEGER NOT NULL CHECK (sacks_opened > 0),
  input_weight_kg NUMERIC(10,3) NOT NULL,
  output_weight_kg NUMERIC(10,3) NOT NULL,
  wastage_kg NUMERIC(10,3) NOT NULL DEFAULT 0,
  batch_ref TEXT NOT NULL,
  actor TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pos_held_transactions (
  id TEXT PRIMARY KEY,
  reference TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  lines_json JSONB NOT NULL,
  notes TEXT DEFAULT '',
  cashier_name TEXT NOT NULL,
  held_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pos_shifts_register ON pos_shifts(register_id, opened_at DESC);
