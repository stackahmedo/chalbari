-- Phase 7.4: Advanced Marketing, Campaign Management & Growth Automation
-- Reuses existing coupons, orders, expenses, customer_profiles, and automation tables.

CREATE TABLE IF NOT EXISTS marketing_campaigns (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  description TEXT DEFAULT '',
  objective TEXT NOT NULL,
  target_segments TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  channels TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  product_ids TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  coupon_codes TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  landing_page_slug TEXT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  budget_bdt NUMERIC(12,2) NOT NULL DEFAULT 0,
  expected_revenue_bdt NUMERIC(12,2) NOT NULL DEFAULT 0,
  actual_expense_bdt NUMERIC(12,2) NOT NULL DEFAULT 0,
  responsible_staff TEXT NOT NULL,
  approval_status TEXT NOT NULL DEFAULT 'pending' CHECK (approval_status IN ('pending','approved','rejected')),
  approved_by TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (
    status IN ('draft','review','approved','scheduled','active','completed','archived','paused','cancelled','failed')
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS marketing_content_calendar (
  id TEXT PRIMARY KEY,
  campaign_id TEXT REFERENCES marketing_campaigns(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  caption_bn TEXT NOT NULL,
  caption_en TEXT NOT NULL,
  platform TEXT NOT NULL,
  destination_url TEXT NOT NULL,
  scheduled_at TIMESTAMPTZ NOT NULL,
  assigned_staff TEXT NOT NULL,
  approval_status TEXT NOT NULL DEFAULT 'pending',
  publication_status TEXT NOT NULL DEFAULT 'planned',
  published_post_url TEXT
);

CREATE TABLE IF NOT EXISTS marketing_campaign_links (
  id TEXT PRIMARY KEY,
  campaign_id TEXT REFERENCES marketing_campaigns(id) ON DELETE SET NULL,
  destination_url TEXT NOT NULL,
  utm_source TEXT NOT NULL,
  utm_medium TEXT NOT NULL,
  utm_campaign TEXT NOT NULL,
  utm_content TEXT,
  utm_term TEXT,
  full_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS promotion_rules (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  rule_type TEXT NOT NULL,
  min_order_bdt NUMERIC(12,2),
  min_qty INT,
  discount_percent NUMERIC(5,2),
  discount_fixed_bdt NUMERIC(12,2),
  stackable BOOLEAN NOT NULL DEFAULT FALSE,
  requires_owner_approval BOOLEAN NOT NULL DEFAULT FALSE,
  owner_approved BOOLEAN NOT NULL DEFAULT FALSE,
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS flash_sales (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  product_id TEXT NOT NULL,
  pack_weight_kg INT NOT NULL,
  promotional_price_bdt NUMERIC(12,2) NOT NULL,
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ NOT NULL,
  max_promo_units INT NOT NULL,
  sold_promo_units INT NOT NULL DEFAULT 0 CHECK (sold_promo_units <= max_promo_units),
  per_customer_limit INT NOT NULL DEFAULT 1,
  enabled BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS product_bundles (
  id TEXT PRIMARY KEY,
  name_en TEXT NOT NULL,
  name_bn TEXT NOT NULL,
  regular_total_bdt NUMERIC(12,2) NOT NULL,
  bundle_price_bdt NUMERIC(12,2) NOT NULL,
  campaign_id TEXT REFERENCES marketing_campaigns(id) ON DELETE SET NULL,
  enabled BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS product_bundle_items (
  bundle_id TEXT NOT NULL REFERENCES product_bundles(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL,
  pack_weight_kg INT NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  PRIMARY KEY (bundle_id, product_id, pack_weight_kg)
);

CREATE TABLE IF NOT EXISTS referral_codes (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  referrer_customer_id TEXT NOT NULL,
  referrer_reward_bdt NUMERIC(10,2) NOT NULL,
  new_customer_reward_bdt NUMERIC(10,2) NOT NULL,
  min_purchase_bdt NUMERIC(12,2) NOT NULL DEFAULT 0,
  max_uses INT NOT NULL DEFAULT 20,
  used_count INT NOT NULL DEFAULT 0 CHECK (used_count <= max_uses),
  expires_at TIMESTAMPTZ NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS referral_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referral_id TEXT NOT NULL REFERENCES referral_codes(id) ON DELETE CASCADE,
  order_id TEXT NOT NULL UNIQUE,
  buyer_customer_id TEXT NOT NULL,
  reward_bdt NUMERIC(10,2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS customer_marketing_preferences (
  customer_phone TEXT PRIMARY KEY,
  email_consent BOOLEAN NOT NULL DEFAULT FALSE,
  whatsapp_marketing_consent BOOLEAN NOT NULL DEFAULT FALSE,
  web_push_consent BOOLEAN NOT NULL DEFAULT FALSE,
  product_alerts_consent BOOLEAN NOT NULL DEFAULT FALSE,
  newsletter_consent BOOLEAN NOT NULL DEFAULT FALSE,
  repeat_purchase_reminders BOOLEAN NOT NULL DEFAULT FALSE,
  global_opt_out BOOLEAN NOT NULL DEFAULT FALSE,
  policy_version TEXT NOT NULL DEFAULT '1.0',
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  withdrawn_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS product_alert_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id TEXT NOT NULL,
  alert_type TEXT NOT NULL CHECK (alert_type IN ('restock','price_drop')),
  channel TEXT NOT NULL CHECK (channel IN ('email','web_push')),
  contact_or_token TEXT NOT NULL,
  consent_granted BOOLEAN NOT NULL DEFAULT FALSE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (product_id, alert_type, contact_or_token)
);

ALTER TABLE marketing_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE promotion_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_marketing_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY admin_marketing_campaigns ON marketing_campaigns
  FOR ALL USING (auth.jwt() ->> 'role' IN ('owner', 'administrator', 'manager'));

CREATE POLICY public_read_active_bundles ON product_bundles
  FOR SELECT USING (enabled = TRUE);
