-- Phase 7.8: Operational Monitoring, Business Intelligence & Automated Management Reports
-- Reuses existing orders, products, purchase_orders, journal_entries, notification_jobs, and scheduled_reports.

CREATE TABLE IF NOT EXISTS metric_definitions (
  id TEXT PRIMARY KEY,
  name_en TEXT NOT NULL,
  name_bn TEXT NOT NULL,
  definition TEXT NOT NULL,
  formula TEXT NOT NULL,
  authoritative_source TEXT NOT NULL,
  required_roles TEXT[] NOT NULL DEFAULT ARRAY['owner','administrator'],
  data_quality_status TEXT NOT NULL DEFAULT 'verified'
);

CREATE TABLE IF NOT EXISTS business_targets (
  id TEXT PRIMARY KEY,
  metric_id TEXT NOT NULL REFERENCES metric_definitions(id),
  label TEXT NOT NULL,
  period_type TEXT NOT NULL CHECK (period_type IN ('daily','weekly','monthly','annual')),
  target_value NUMERIC(14,2) NOT NULL,
  unit TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS anomaly_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dedupe_key TEXT NOT NULL,
  category TEXT NOT NULL,
  severity TEXT NOT NULL,
  description TEXT NOT NULL,
  affected_record TEXT NOT NULL,
  detected_value TEXT NOT NULL,
  expected_threshold TEXT NOT NULL,
  assigned_department TEXT NOT NULL,
  recommended_action TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','acknowledged','investigating','resolved','dismissed')),
  dismiss_reason TEXT,
  detected_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_anomaly_alerts_status
  ON anomaly_alerts (status, detected_at DESC);

CREATE TABLE IF NOT EXISTS report_definitions (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  data_source TEXT NOT NULL CHECK (data_source IN ('orders','products','expenses','support_tickets')),
  selected_metrics TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  date_preset TEXT NOT NULL DEFAULT '30d',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS infrastructure_costs (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  amount_bdt NUMERIC(12,2) NOT NULL DEFAULT 0,
  cost_type TEXT NOT NULL CHECK (cost_type IN ('actual_invoice','estimated')),
  cost_month TEXT NOT NULL,
  notes TEXT DEFAULT ''
);

ALTER TABLE business_targets ENABLE ROW LEVEL SECURITY;
ALTER TABLE anomaly_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE report_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE infrastructure_costs ENABLE ROW LEVEL SECURITY;

CREATE POLICY admin_bi_access ON business_targets
  FOR ALL USING (auth.jwt() ->> 'role' IN ('owner', 'administrator', 'manager'));

CREATE POLICY admin_anomaly_access ON anomaly_alerts
  FOR ALL USING (auth.jwt() ->> 'role' IN ('owner', 'administrator', 'manager'));
