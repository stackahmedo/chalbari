-- Phase 7.5: WhatsApp Gateway, Group Routing & Business Notification Automation
-- Reuses existing notification_destinations, automation_rules_v2, notification_jobs, and event_outbox.

CREATE TABLE IF NOT EXISTS messaging_provider_accounts (
  id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  provider TEXT NOT NULL,
  masked_phone TEXT NOT NULL,
  session_ref TEXT NOT NULL,
  purpose TEXT NOT NULL,
  connection_status TEXT NOT NULL DEFAULT 'disabled',
  allowed_destination_ids TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  daily_message_limit INT NOT NULL DEFAULT 300,
  monthly_message_limit INT NOT NULL DEFAULT 5000,
  sent_today_count INT NOT NULL DEFAULT 0,
  last_successful_operation_at TIMESTAMPTZ,
  last_error TEXT,
  enabled BOOLEAN NOT NULL DEFAULT FALSE
);

-- Encrypted session material isolated from ordinary application tables (service_role only)
CREATE TABLE IF NOT EXISTS whatsapp_session_secrets (
  account_id TEXT PRIMARY KEY REFERENCES messaging_provider_accounts(id) ON DELETE CASCADE,
  encrypted_session_blob TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS whatsapp_gateway_connections (
  id TEXT PRIMARY KEY DEFAULT 'primary',
  provider TEXT NOT NULL DEFAULT 'local_dev_test',
  enabled BOOLEAN NOT NULL DEFAULT FALSE,
  unofficial_approval_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  gateway_base_url TEXT DEFAULT '',
  session_id TEXT NOT NULL,
  request_timeout_ms INT NOT NULL DEFAULT 10000,
  health_check_interval_sec INT NOT NULL DEFAULT 60,
  connection_state TEXT NOT NULL DEFAULT 'disabled',
  emergency_pause BOOLEAN NOT NULL DEFAULT FALSE,
  daily_budget_bdt NUMERIC(10,2) NOT NULL DEFAULT 0,
  monthly_budget_bdt NUMERIC(10,2) NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS whatsapp_group_directory (
  group_id TEXT PRIMARY KEY,
  group_name TEXT NOT NULL,
  account_id TEXT NOT NULL REFERENCES messaging_provider_accounts(id) ON DELETE CASCADE,
  participant_count INT,
  membership_status TEXT NOT NULL DEFAULT 'member',
  can_send BOOLEAN NOT NULL DEFAULT FALSE,
  mapped_destination_ids TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  last_synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  enabled BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS gateway_health_checks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL,
  status TEXT NOT NULL,
  response_time_ms INT,
  error_message TEXT,
  checked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gateway_webhook_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  webhook_event_id TEXT NOT NULL UNIQUE,
  event_type TEXT NOT NULL,
  signature_valid BOOLEAN NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notification_cost_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cost_month TEXT NOT NULL,
  provider TEXT NOT NULL,
  messaging_fees_bdt NUMERIC(10,2) NOT NULL DEFAULT 0,
  gateway_hosting_bdt NUMERIC(10,2) NOT NULL DEFAULT 0,
  subscription_fees_bdt NUMERIC(10,2) NOT NULL DEFAULT 0,
  UNIQUE (cost_month, provider)
);

CREATE TABLE IF NOT EXISTS notification_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action TEXT NOT NULL,
  summary TEXT NOT NULL,
  actor TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE messaging_provider_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_session_secrets ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_gateway_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_group_directory ENABLE ROW LEVEL SECURITY;

CREATE POLICY service_only_wa_session_secrets ON whatsapp_session_secrets
  FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY owner_admin_wa_gateway ON whatsapp_gateway_connections
  FOR ALL USING (auth.jwt() ->> 'role' IN ('owner', 'administrator'));
