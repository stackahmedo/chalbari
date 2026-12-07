-- ============================================================================
-- Chal Bari — Phase 10: Multi-Warehouse, Branch & Supply Chain Management
-- Idempotent PostgreSQL / Supabase Migration (016)
-- ============================================================================

CREATE TABLE IF NOT EXISTS business_locations (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name_en TEXT NOT NULL,
  name_bn TEXT NOT NULL,
  location_type TEXT NOT NULL CHECK (location_type IN (
    'headquarters','retail_branch','main_warehouse','regional_warehouse',
    'distribution_center','fulfillment_center','temporary_storage','pickup_location'
  )),
  legal_entity_id TEXT NOT NULL DEFAULT 'chalbari-bd-main',
  is_primary_default BOOLEAN NOT NULL DEFAULT FALSE,
  address TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  manager_name TEXT NOT NULL,
  operating_hours TEXT NOT NULL,
  max_capacity_kg NUMERIC(12,2) NOT NULL CHECK (max_capacity_kg > 0),
  max_capacity_packages INTEGER NOT NULL CHECK (max_capacity_packages > 0),
  storage_area_sqft NUMERIC(10,2),
  supported_fulfillment_methods JSONB NOT NULL DEFAULT '[]'::jsonb,
  associated_delivery_zones JSONB NOT NULL DEFAULT '[]'::jsonb,
  routing_priority INTEGER NOT NULL DEFAULT 10,
  rack_tracking_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  opening_date DATE NOT NULL,
  closing_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS location_staff_assignments (
  id TEXT PRIMARY KEY,
  staff_id TEXT NOT NULL,
  staff_name TEXT NOT NULL,
  role TEXT NOT NULL,
  location_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  can_view_financials BOOLEAN NOT NULL DEFAULT FALSE,
  active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS warehouse_zones (
  id TEXT PRIMARY KEY,
  location_id TEXT NOT NULL REFERENCES business_locations(id),
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  zone_type TEXT NOT NULL CHECK (zone_type IN ('receiving','dispatch','quarantine','damaged','rack_storage','bulk_floor')),
  max_capacity_kg NUMERIC(12,2) NOT NULL DEFAULT 0,
  rack_or_bin_codes JSONB NOT NULL DEFAULT '[]'::jsonb,
  UNIQUE(location_id, code)
);

CREATE TABLE IF NOT EXISTS location_inventory_balances (
  id TEXT PRIMARY KEY,
  location_id TEXT NOT NULL REFERENCES business_locations(id),
  product_id TEXT NOT NULL,
  variant_key TEXT NOT NULL,
  unit TEXT NOT NULL CHECK (unit IN ('g','kg','pack','sack','carton','bundle','wholesale_lot')),
  unit_weight_kg NUMERIC(8,3) NOT NULL CHECK (unit_weight_kg > 0),
  physical_packages INTEGER NOT NULL DEFAULT 0 CHECK (physical_packages >= 0),
  available_packages INTEGER NOT NULL DEFAULT 0 CHECK (available_packages >= 0),
  reserved_packages INTEGER NOT NULL DEFAULT 0 CHECK (reserved_packages >= 0),
  damaged_packages INTEGER NOT NULL DEFAULT 0 CHECK (damaged_packages >= 0),
  quarantined_packages INTEGER NOT NULL DEFAULT 0 CHECK (quarantined_packages >= 0),
  incoming_packages INTEGER NOT NULL DEFAULT 0 CHECK (incoming_packages >= 0),
  outgoing_packages INTEGER NOT NULL DEFAULT 0 CHECK (outgoing_packages >= 0),
  in_transit_packages INTEGER NOT NULL DEFAULT 0 CHECK (in_transit_packages >= 0),
  safety_stock_packages INTEGER NOT NULL DEFAULT 5 CHECK (safety_stock_packages >= 0),
  avg_cost_per_package_bdt NUMERIC(12,2) NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(location_id, product_id, variant_key)
);

CREATE TABLE IF NOT EXISTS inventory_batches (
  id TEXT PRIMARY KEY,
  batch_code TEXT NOT NULL UNIQUE,
  product_id TEXT NOT NULL,
  variant_key TEXT NOT NULL,
  location_id TEXT NOT NULL REFERENCES business_locations(id),
  supplier_id TEXT NOT NULL,
  rice_mill_name TEXT,
  purchase_order_id TEXT,
  receiving_date TIMESTAMPTZ NOT NULL,
  milling_date DATE,
  best_before_date DATE,
  unit_cost_bdt NUMERIC(12,2) NOT NULL,
  initial_packages INTEGER NOT NULL CHECK (initial_packages > 0),
  remaining_packages INTEGER NOT NULL CHECK (remaining_packages >= 0),
  unit_weight_kg NUMERIC(8,3) NOT NULL CHECK (unit_weight_kg > 0),
  quality_status TEXT NOT NULL CHECK (quality_status IN ('pending_inspection','accepted','conditionally_accepted','quarantined','rejected')),
  recall_suspended BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS stock_transfers (
  id TEXT PRIMARY KEY,
  transfer_ref TEXT NOT NULL UNIQUE,
  source_location_id TEXT NOT NULL REFERENCES business_locations(id),
  destination_location_id TEXT NOT NULL REFERENCES business_locations(id),
  status TEXT NOT NULL CHECK (status IN (
    'draft','requested','approved','picking','packed','dispatched','in_transit',
    'partially_received','received','reconciled','rejected','cancelled','delayed','damaged','disputed'
  )),
  transport_method TEXT NOT NULL,
  transfer_cost_bdt NUMERIC(12,2) NOT NULL DEFAULT 0,
  responsible_staff TEXT NOT NULL,
  approved_by TEXT,
  dispatch_idempotency_key TEXT UNIQUE,
  receive_idempotency_key TEXT UNIQUE,
  discrepancy_notes TEXT,
  discrepancy_approved_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (source_location_id <> destination_location_id)
);

CREATE TABLE IF NOT EXISTS stock_transfer_items (
  id TEXT PRIMARY KEY,
  transfer_id TEXT NOT NULL REFERENCES stock_transfers(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL,
  variant_key TEXT NOT NULL,
  batch_id TEXT REFERENCES inventory_batches(id),
  unit_weight_kg NUMERIC(8,3) NOT NULL,
  unit_cost_bdt NUMERIC(12,2) NOT NULL,
  requested_packages INTEGER NOT NULL CHECK (requested_packages > 0),
  approved_packages INTEGER NOT NULL DEFAULT 0,
  dispatched_packages INTEGER NOT NULL DEFAULT 0,
  received_packages INTEGER NOT NULL DEFAULT 0,
  damaged_packages INTEGER NOT NULL DEFAULT 0,
  missing_packages INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS purchase_requests (
  id TEXT PRIMARY KEY,
  request_number TEXT NOT NULL UNIQUE,
  location_id TEXT NOT NULL REFERENCES business_locations(id),
  supplier_id TEXT,
  product_id TEXT NOT NULL,
  variant_key TEXT NOT NULL,
  requested_packages INTEGER NOT NULL CHECK (requested_packages > 0),
  estimated_total_bdt NUMERIC(12,2) NOT NULL,
  urgency TEXT NOT NULL CHECK (urgency IN ('normal','urgent')),
  status TEXT NOT NULL CHECK (status IN ('draft','pending_approval','approved','rejected','converted_to_po')),
  requested_by TEXT NOT NULL,
  approved_by TEXT,
  linked_po_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS goods_receipts (
  id TEXT PRIMARY KEY,
  receipt_number TEXT NOT NULL UNIQUE,
  purchase_order_id TEXT NOT NULL,
  supplier_id TEXT NOT NULL,
  location_id TEXT NOT NULL REFERENCES business_locations(id),
  product_id TEXT NOT NULL,
  variant_key TEXT NOT NULL,
  received_packages INTEGER NOT NULL CHECK (received_packages > 0),
  total_weight_kg NUMERIC(12,2) NOT NULL CHECK (total_weight_kg > 0),
  batch_code TEXT NOT NULL,
  unit_purchase_cost_bdt NUMERIC(12,2) NOT NULL,
  landed_unit_cost_bdt NUMERIC(12,2) NOT NULL,
  packaging_condition TEXT NOT NULL CHECK (packaging_condition IN ('intact','minor_wear','damaged')),
  quality_status TEXT NOT NULL,
  received_by TEXT NOT NULL,
  verified_by TEXT NOT NULL,
  idempotency_key TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS quality_inspections (
  id TEXT PRIMARY KEY,
  batch_id TEXT NOT NULL REFERENCES inventory_batches(id),
  location_id TEXT NOT NULL REFERENCES business_locations(id),
  product_id TEXT NOT NULL,
  inspector_name TEXT NOT NULL,
  decision TEXT NOT NULL CHECK (decision IN ('pending_inspection','accepted','conditionally_accepted','quarantined','rejected')),
  moisture_percent NUMERIC(5,2),
  broken_grain_percent NUMERIC(5,2),
  regulatory_review_required BOOLEAN NOT NULL DEFAULT FALSE,
  notes TEXT NOT NULL,
  inspected_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS inventory_quarantines (
  id TEXT PRIMARY KEY,
  batch_id TEXT NOT NULL REFERENCES inventory_batches(id),
  location_id TEXT NOT NULL REFERENCES business_locations(id),
  product_id TEXT NOT NULL,
  packages INTEGER NOT NULL CHECK (packages > 0),
  reason TEXT NOT NULL,
  responsible_staff TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('active','released','returned_to_supplier','disposed')),
  quarantined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS location_price_overrides (
  id TEXT PRIMARY KEY,
  location_id TEXT NOT NULL REFERENCES business_locations(id),
  product_id TEXT NOT NULL,
  variant_key TEXT NOT NULL,
  override_retail_price_bdt NUMERIC(12,2) NOT NULL,
  unit_cost_bdt NUMERIC(12,2) NOT NULL,
  approved_by TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (override_retail_price_bdt >= unit_cost_bdt)
);

CREATE TABLE IF NOT EXISTS replenishment_recommendations (
  id TEXT PRIMARY KEY,
  location_id TEXT NOT NULL REFERENCES business_locations(id),
  product_id TEXT NOT NULL,
  variant_key TEXT NOT NULL,
  recommended_action TEXT NOT NULL CHECK (recommended_action IN ('internal_transfer','supplier_purchase','redistribute','reduce_purchasing')),
  recommended_packages INTEGER NOT NULL CHECK (recommended_packages > 0),
  suggested_source_location_id TEXT REFERENCES business_locations(id),
  status TEXT NOT NULL CHECK (status IN ('pending_approval','approved','dismissed')),
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed primary single-location compatibility record idempotently
INSERT INTO business_locations (
  id, code, name_en, name_bn, location_type, is_primary_default,
  address, contact_phone, manager_name, operating_hours,
  max_capacity_kg, max_capacity_packages, supported_fulfillment_methods,
  associated_delivery_zones, routing_priority, active, opening_date
) VALUES (
  'loc-saidpur-hq', 'SDP-HQ-01', 'Saidpur Flagship Warehouse & HQ',
  'সৈয়দপুর প্রধান গুদাম ও সদর দপ্তর', 'headquarters', TRUE,
  'Saidpur Pourashava, Nilphamari, Rangpur', '01700000000', 'Central Owner',
  '08:00 - 22:00 (Asia/Dhaka)', 50000, 2500,
  '["local_home","courier_delivery","shop_pickup"]'::jsonb,
  '["saidpur","nationwide"]'::jsonb, 1, TRUE, '2025-01-01'
) ON CONFLICT (id) DO NOTHING;

ALTER TABLE business_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE location_inventory_balances ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_transfers ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_quarantines ENABLE ROW LEVEL SECURITY;
