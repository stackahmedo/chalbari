-- Phase 7.2: Customer Intelligence, CRM & Activity Analytics
-- Reuses existing customer_activity_events, orders, and customers tables.

CREATE TABLE IF NOT EXISTS customer_profiles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  email TEXT DEFAULT '',
  classification TEXT NOT NULL DEFAULT 'new',
  account_status TEXT NOT NULL DEFAULT 'active' CHECK (account_status IN ('active','blocked')),
  marketing_consent BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS customer_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id TEXT NOT NULL REFERENCES customer_profiles(id) ON DELETE CASCADE,
  tag TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (customer_id, tag)
);

CREATE TABLE IF NOT EXISTS customer_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id TEXT NOT NULL REFERENCES customer_profiles(id) ON DELETE CASCADE,
  note TEXT NOT NULL,
  author TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS customer_segments (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  rules JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS customer_segment_members (
  segment_id TEXT NOT NULL REFERENCES customer_segments(id) ON DELETE CASCADE,
  customer_id TEXT NOT NULL REFERENCES customer_profiles(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (segment_id, customer_id)
);

CREATE TABLE IF NOT EXISTS analytics_sessions (
  session_hash TEXT PRIMARY KEY,
  customer_id TEXT REFERENCES customer_profiles(id) ON DELETE SET NULL,
  device_category TEXT DEFAULT 'desktop',
  referring_channel TEXT DEFAULT 'direct',
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  language TEXT DEFAULT 'bn',
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS analytics_daily_rollups (
  rollup_date DATE NOT NULL,
  channel TEXT NOT NULL,
  sessions_count INT NOT NULL DEFAULT 0,
  product_views INT NOT NULL DEFAULT 0,
  add_to_carts INT NOT NULL DEFAULT 0,
  checkout_starts INT NOT NULL DEFAULT 0,
  completed_orders INT NOT NULL DEFAULT 0,
  PRIMARY KEY (rollup_date, channel)
);

CREATE TABLE IF NOT EXISTS product_interest_rollups (
  rollup_date DATE NOT NULL,
  product_id TEXT NOT NULL,
  views_count INT NOT NULL DEFAULT 0,
  cart_adds INT NOT NULL DEFAULT 0,
  cart_removals INT NOT NULL DEFAULT 0,
  purchases_count INT NOT NULL DEFAULT 0,
  PRIMARY KEY (rollup_date, product_id)
);

CREATE TABLE IF NOT EXISTS abandoned_cart_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_hash TEXT NOT NULL,
  customer_id TEXT REFERENCES customer_profiles(id) ON DELETE SET NULL,
  product_ids TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  estimated_value_bdt NUMERIC(12,2) NOT NULL DEFAULT 0,
  recovery_status TEXT NOT NULL DEFAULT 'detected',
  marketing_consent BOOLEAN NOT NULL DEFAULT FALSE,
  last_activity_at TIMESTAMPTZ NOT NULL,
  abandoned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS customer_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id TEXT,
  customer_name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('product','delivery','service')),
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  complaint_category TEXT,
  comment TEXT NOT NULL,
  internal_resolution_notes TEXT DEFAULT '',
  resolution_status TEXT NOT NULL DEFAULT 'open',
  moderation_status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS marketing_attribution (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_hash TEXT NOT NULL,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_content TEXT,
  utm_term TEXT,
  order_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS customer_notification_preferences (
  customer_id TEXT PRIMARY KEY REFERENCES customer_profiles(id) ON DELETE CASCADE,
  reorder_reminders_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  preferred_channel TEXT NOT NULL DEFAULT 'in_app',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS customer_consent_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id TEXT NOT NULL REFERENCES customer_profiles(id) ON DELETE CASCADE,
  consent_type TEXT NOT NULL,
  granted BOOLEAN NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE customer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE abandoned_cart_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY admin_sales_read_customers ON customer_profiles
  FOR SELECT USING (auth.jwt() ->> 'role' IN ('owner', 'administrator', 'manager', 'sales_staff'));

CREATE POLICY owner_admin_write_customers ON customer_profiles
  FOR ALL USING (auth.jwt() ->> 'role' IN ('owner', 'administrator'));

CREATE POLICY public_read_approved_feedback ON customer_feedback
  FOR SELECT USING (moderation_status = 'approved');
