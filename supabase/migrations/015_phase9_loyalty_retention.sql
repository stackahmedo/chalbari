-- ============================================================================
-- Chal Bari — Phase 9: Customer Loyalty, Membership, Referral & Retention
-- Idempotent PostgreSQL / Supabase Migration (015)
-- ============================================================================

CREATE TABLE IF NOT EXISTS loyalty_program_config (
  id TEXT PRIMARY KEY DEFAULT 'default',
  enabled BOOLEAN NOT NULL DEFAULT FALSE,
  points_earning_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  points_redemption_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  membership_tiers_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  referral_program_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  reorder_reminders_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  monthly_rice_plans_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  loyalty_campaigns_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  external_notifications_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  rule_version TEXT NOT NULL DEFAULT 'v1.0-2026',
  points_per_bdt_value INTEGER NOT NULL DEFAULT 100 CHECK (points_per_bdt_value >= 1),
  min_redeemable_points INTEGER NOT NULL DEFAULT 500 CHECK (min_redeemable_points >= 0),
  max_order_redemption_percent NUMERIC(5,2) NOT NULL DEFAULT 5.00 CHECK (max_order_redemption_percent > 0 AND max_order_redemption_percent <= 50),
  min_contribution_margin_percent NUMERIC(5,2) NOT NULL DEFAULT 12.00 CHECK (min_contribution_margin_percent >= 0),
  points_expiry_months INTEGER NOT NULL DEFAULT 12 CHECK (points_expiry_months >= 1),
  referral_referrer_bonus_points INTEGER NOT NULL DEFAULT 2500 CHECK (referral_referrer_bonus_points >= 0),
  referral_referee_discount_bdt NUMERIC(10,2) NOT NULL DEFAULT 25.00 CHECK (referral_referee_discount_bdt >= 0),
  referral_min_order_bdt NUMERIC(10,2) NOT NULL DEFAULT 1000.00 CHECK (referral_min_order_bdt >= 0),
  referral_monthly_cap INTEGER NOT NULL DEFAULT 5 CHECK (referral_monthly_cap >= 1),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS loyalty_tiers (
  id TEXT PRIMARY KEY CHECK (id IN ('regular', 'silver', 'gold', 'platinum')),
  name TEXT NOT NULL,
  name_bn TEXT NOT NULL,
  min_annual_spend_bdt NUMERIC(12,2) NOT NULL DEFAULT 0,
  min_completed_orders INTEGER NOT NULL DEFAULT 0,
  earn_rate_percent NUMERIC(5,3) NOT NULL CHECK (earn_rate_percent >= 0),
  wholesale_eligible BOOLEAN NOT NULL DEFAULT FALSE,
  benefits JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS loyalty_accounts (
  customer_id TEXT PRIMARY KEY,
  customer_phone TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  tier_id TEXT NOT NULL REFERENCES loyalty_tiers(id) DEFAULT 'regular',
  available_points BIGINT NOT NULL DEFAULT 0 CHECK (available_points >= 0),
  pending_points BIGINT NOT NULL DEFAULT 0 CHECK (pending_points >= 0),
  reserved_points BIGINT NOT NULL DEFAULT 0 CHECK (reserved_points >= 0),
  lifetime_earned_points BIGINT NOT NULL DEFAULT 0 CHECK (lifetime_earned_points >= 0),
  lifetime_redeemed_points BIGINT NOT NULL DEFAULT 0 CHECK (lifetime_redeemed_points >= 0),
  lifetime_expired_points BIGINT NOT NULL DEFAULT 0 CHECK (lifetime_expired_points >= 0),
  lifetime_reversed_points BIGINT NOT NULL DEFAULT 0 CHECK (lifetime_reversed_points >= 0),
  rolling_12m_spend_bdt NUMERIC(12,2) NOT NULL DEFAULT 0,
  rolling_12m_orders INTEGER NOT NULL DEFAULT 0,
  referral_code TEXT NOT NULL UNIQUE,
  referred_by_customer_id TEXT,
  flagged_for_review BOOLEAN NOT NULL DEFAULT FALSE,
  tier_evaluated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Append-only points ledger: never silently overwrite customer balances
CREATE TABLE IF NOT EXISTS loyalty_points_transactions (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL REFERENCES loyalty_accounts(customer_id),
  order_id TEXT,
  referral_id TEXT,
  tx_type TEXT NOT NULL CHECK (tx_type IN (
    'earned','pending','released','redeemed','reserved',
    'reservation_released','expired','reversed','manual_adjustment',
    'promotional_bonus','referral_reward'
  )),
  status TEXT NOT NULL CHECK (status IN ('pending','posted','cancelled','expired')),
  points_delta BIGINT NOT NULL,
  remaining_unspent_points BIGINT NOT NULL DEFAULT 0 CHECK (remaining_unspent_points >= 0),
  bdt_equivalent NUMERIC(12,2) NOT NULL DEFAULT 0,
  rule_version TEXT NOT NULL,
  idempotency_key TEXT NOT NULL UNIQUE,
  reason TEXT NOT NULL,
  created_by TEXT NOT NULL,
  approved_by TEXT,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_loyalty_tx_customer ON loyalty_points_transactions(customer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_loyalty_tx_expiry ON loyalty_points_transactions(expires_at) WHERE remaining_unspent_points > 0;

CREATE TABLE IF NOT EXISTS loyalty_reward_catalog (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  title_bn TEXT NOT NULL,
  reward_type TEXT NOT NULL CHECK (reward_type IN ('discount_voucher','free_delivery_saidpur','product_perk')),
  points_cost BIGINT NOT NULL CHECK (points_cost > 0),
  value_bdt NUMERIC(10,2) NOT NULL CHECK (value_bdt >= 0),
  min_order_bdt NUMERIC(10,2) NOT NULL DEFAULT 0,
  min_tier TEXT NOT NULL REFERENCES loyalty_tiers(id) DEFAULT 'regular',
  eligible_zones JSONB NOT NULL DEFAULT '["saidpur","nationwide"]'::jsonb,
  max_redemptions_per_customer INTEGER NOT NULL DEFAULT 10,
  active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS loyalty_reward_redemptions (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL REFERENCES loyalty_accounts(customer_id),
  reward_id TEXT NOT NULL REFERENCES loyalty_reward_catalog(id),
  points_spent BIGINT NOT NULL CHECK (points_spent > 0),
  value_bdt NUMERIC(10,2) NOT NULL,
  voucher_code TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL CHECK (status IN ('issued','used','cancelled','expired')),
  order_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS loyalty_referrals (
  id TEXT PRIMARY KEY,
  referral_code TEXT NOT NULL,
  referrer_customer_id TEXT NOT NULL REFERENCES loyalty_accounts(customer_id),
  referee_customer_id TEXT NOT NULL UNIQUE,
  order_id TEXT,
  status TEXT NOT NULL CHECK (status IN ('pending_order','holding_review','qualified','rewarded','rejected','cancelled')),
  referrer_points_awarded BIGINT NOT NULL DEFAULT 0,
  referee_discount_bdt NUMERIC(10,2) NOT NULL DEFAULT 0,
  risk_flags JSONB NOT NULL DEFAULT '[]'::jsonb,
  reviewed_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  qualified_at TIMESTAMPTZ,
  rewarded_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS loyalty_reorder_reminders (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  pack_size_kg NUMERIC(6,2) NOT NULL,
  last_order_date TIMESTAMPTZ NOT NULL,
  estimated_interval_days INTEGER NOT NULL,
  predicted_next_order_date TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('scheduled','reminder_sent','converted','dismissed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS loyalty_monthly_rice_plans (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL,
  delivery_zone TEXT NOT NULL,
  plan_name TEXT NOT NULL,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  interval_days INTEGER NOT NULL DEFAULT 30 CHECK (interval_days >= 7),
  next_reminder_date TIMESTAMPTZ NOT NULL,
  reminder_only BOOLEAN NOT NULL DEFAULT TRUE CHECK (reminder_only = TRUE), -- Explicit safeguard: never auto-orders/auto-charges
  status TEXT NOT NULL CHECK (status IN ('active','paused','cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE loyalty_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE loyalty_points_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE loyalty_reward_redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE loyalty_referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE loyalty_monthly_rice_plans ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS loyalty_accounts_customer_own ON loyalty_accounts;
CREATE POLICY loyalty_accounts_customer_own ON loyalty_accounts
  FOR SELECT USING (customer_id = auth.uid()::text);

DROP POLICY IF EXISTS loyalty_tx_customer_own ON loyalty_points_transactions;
CREATE POLICY loyalty_tx_customer_own ON loyalty_points_transactions
  FOR SELECT USING (customer_id = auth.uid()::text);

DROP POLICY IF EXISTS loyalty_redemptions_customer_own ON loyalty_reward_redemptions;
CREATE POLICY loyalty_redemptions_customer_own ON loyalty_reward_redemptions
  FOR SELECT USING (customer_id = auth.uid()::text);

DROP POLICY IF EXISTS loyalty_plans_customer_own ON loyalty_monthly_rice_plans;
CREATE POLICY loyalty_plans_customer_own ON loyalty_monthly_rice_plans
  FOR SELECT USING (customer_id = auth.uid()::text);
