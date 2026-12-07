-- Chal Bari Phase 3: Delivery Management, Courier Integration & Notification Outbox

CREATE TABLE IF NOT EXISTS delivery_zones (
  id TEXT PRIMARY KEY,
  name_en TEXT NOT NULL,
  name_bn TEXT NOT NULL,
  division TEXT NOT NULL,
  district TEXT NOT NULL,
  upazila TEXT NOT NULL,
  pourashava TEXT DEFAULT '',
  wards JSONB NOT NULL DEFAULT '[]',
  postal_codes JSONB NOT NULL DEFAULT '[]',
  is_local_home_delivery BOOLEAN NOT NULL DEFAULT FALSE,
  store_pickup_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  courier_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  base_fee_bdt INTEGER NOT NULL DEFAULT 0 CHECK (base_fee_bdt >= 0),
  per_kg_fee_bdt INTEGER NOT NULL DEFAULT 0 CHECK (per_kg_fee_bdt >= 0),
  free_threshold_bdt INTEGER NOT NULL DEFAULT 0 CHECK (free_threshold_bdt >= 0),
  min_order_bdt INTEGER NOT NULL DEFAULT 0 CHECK (min_order_bdt >= 0),
  max_weight_kg INTEGER NOT NULL DEFAULT 100 CHECK (max_weight_kg > 0),
  operating_hours TEXT NOT NULL,
  requires_manual_confirmation BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS delivery_staff (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  assigned_zone_ids JSONB NOT NULL DEFAULT '[]',
  vehicle_type TEXT NOT NULL,
  available BOOLEAN NOT NULL DEFAULT TRUE,
  max_capacity INTEGER NOT NULL DEFAULT 10 CHECK (max_capacity > 0),
  outstanding_cod_bdt INTEGER NOT NULL DEFAULT 0 CHECK (outstanding_cod_bdt >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS courier_providers (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT FALSE,
  mode TEXT NOT NULL DEFAULT 'manual' CHECK (mode IN ('manual', 'api')),
  base_fee_bdt INTEGER NOT NULL DEFAULT 110,
  per_kg_fee_bdt INTEGER NOT NULL DEFAULT 12,
  max_weight_kg INTEGER NOT NULL DEFAULT 50
);

CREATE TABLE IF NOT EXISTS delivery_assignments (
  id TEXT PRIMARY KEY,
  order_id TEXT UNIQUE NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  method TEXT NOT NULL CHECK (method IN ('local_home', 'store_pickup', 'courier')),
  staff_id TEXT REFERENCES delivery_staff(id) ON DELETE SET NULL,
  courier_code TEXT REFERENCES courier_providers(code) ON DELETE SET NULL,
  consignment_id TEXT,
  tracking_number TEXT,
  tracking_url TEXT,
  delivery_status TEXT NOT NULL DEFAULT 'pending',
  expected_cod_bdt INTEGER NOT NULL DEFAULT 0 CHECK (expected_cod_bdt >= 0),
  collected_cod_bdt INTEGER NOT NULL DEFAULT 0 CHECK (collected_cod_bdt >= 0),
  cod_settled BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS delivery_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id TEXT NOT NULL REFERENCES delivery_assignments(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  note TEXT DEFAULT '',
  actor TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS delivery_proofs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id TEXT UNIQUE NOT NULL REFERENCES delivery_assignments(id) ON DELETE CASCADE,
  method TEXT NOT NULL CHECK (method IN ('confirmation', 'otp', 'photo', 'signature')),
  recipient_name TEXT NOT NULL,
  otp_verified BOOLEAN NOT NULL DEFAULT FALSE,
  photo_url TEXT,
  notes TEXT DEFAULT '',
  recorded_by TEXT NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cod_settlements (
  id TEXT PRIMARY KEY,
  staff_id TEXT REFERENCES delivery_staff(id) ON DELETE SET NULL,
  courier_code TEXT,
  order_ids JSONB NOT NULL,
  expected_bdt INTEGER NOT NULL CHECK (expected_bdt >= 0),
  collected_bdt INTEGER NOT NULL CHECK (collected_bdt >= 0),
  discrepancy_bdt INTEGER NOT NULL,
  reference TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'partial', 'reconciled')),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS event_outbox (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key TEXT UNIQUE NOT NULL,
  trigger_name TEXT NOT NULL,
  payload_json JSONB NOT NULL,
  processed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notification_events (
  id TEXT PRIMARY KEY,
  idempotency_key TEXT UNIQUE NOT NULL,
  trigger_name TEXT NOT NULL,
  channel TEXT NOT NULL CHECK (channel IN ('in_app', 'telegram', 'browser_push', 'email', 'whatsapp')),
  recipient TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed', 'suppressed')),
  attempts INTEGER NOT NULL DEFAULT 0,
  error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS automation_rules (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  trigger_name TEXT NOT NULL,
  condition_summary TEXT DEFAULT '',
  channel TEXT NOT NULL,
  template_id TEXT NOT NULL,
  delay_minutes INTEGER NOT NULL DEFAULT 0,
  priority TEXT NOT NULL DEFAULT 'normal',
  active BOOLEAN NOT NULL DEFAULT TRUE,
  execution_count INTEGER NOT NULL DEFAULT 0
);
