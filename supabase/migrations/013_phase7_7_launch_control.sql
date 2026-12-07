-- Phase 7.7: Controlled Business Launch & Operational Readiness
-- Reuses existing products, inventory_movements, orders, journal_entries, and audit_logs.

CREATE TABLE IF NOT EXISTS business_operating_modes (
  id TEXT PRIMARY KEY DEFAULT 'global',
  mode TEXT NOT NULL DEFAULT 'development' CHECK (
    mode IN ('development','staging','coming_soon','catalog_only','internal_testing','soft_launch','public_launch','maintenance','checkout_suspended')
  ),
  soft_launch_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  emergency_controls JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_by TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS launch_approval_gates (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  approved_by TEXT,
  approved_at TIMESTAMPTZ,
  evidence_note TEXT
);

CREATE TABLE IF NOT EXISTS physical_inventory_counts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id TEXT NOT NULL,
  sku TEXT NOT NULL,
  unit TEXT NOT NULL CHECK (unit IN ('kg','pack','sack')),
  pack_weight_kg INT NOT NULL,
  system_qty INT NOT NULL,
  physical_qty INT NOT NULL,
  reserved_qty INT NOT NULL DEFAULT 0,
  damaged_qty INT NOT NULL DEFAULT 0,
  discrepancy_qty INT NOT NULL,
  valuation_diff_bdt NUMERIC(12,2) NOT NULL DEFAULT 0,
  storage_location TEXT NOT NULL,
  counted_by TEXT NOT NULL,
  verified_by TEXT,
  status TEXT NOT NULL DEFAULT 'pending_review',
  counted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS packaging_qc_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id TEXT NOT NULL,
  product_verified BOOLEAN NOT NULL DEFAULT FALSE,
  brand_verified BOOLEAN NOT NULL DEFAULT FALSE,
  weight_verified BOOLEAN NOT NULL DEFAULT FALSE,
  packaging_intact BOOLEAN NOT NULL DEFAULT FALSE,
  label_attached BOOLEAN NOT NULL DEFAULT FALSE,
  quality_concern_flagged BOOLEAN NOT NULL DEFAULT FALSE,
  package_count INT NOT NULL DEFAULT 1,
  checked_by TEXT NOT NULL,
  checked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE business_operating_modes ENABLE ROW LEVEL SECURITY;
ALTER TABLE launch_approval_gates ENABLE ROW LEVEL SECURITY;
ALTER TABLE physical_inventory_counts ENABLE ROW LEVEL SECURITY;
ALTER TABLE packaging_qc_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY owner_admin_operating_modes ON business_operating_modes
  FOR ALL USING (auth.jwt() ->> 'role' IN ('owner', 'administrator'));

CREATE POLICY owner_admin_launch_gates ON launch_approval_gates
  FOR ALL USING (auth.jwt() ->> 'role' = 'owner');
