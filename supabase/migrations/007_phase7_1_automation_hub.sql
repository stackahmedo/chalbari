-- Phase 7.1: Centralized Notification & WhatsApp Automation Hub
-- Durable transactional outbox, provider-independent destinations, rules, templates,
-- notification queue/DLQ, scheduled reports, and privacy-conscious customer activity.
-- Server-side provider secrets are stored separately from frontend-accessible tables.

CREATE TABLE IF NOT EXISTS business_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_version TEXT NOT NULL DEFAULT '1.0',
  event_name TEXT NOT NULL,
  category TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'info',
  sensitivity TEXT NOT NULL DEFAULT 'internal',
  idempotency_key TEXT NOT NULL UNIQUE,
  actor TEXT NOT NULL,
  actor_role TEXT,
  source_module TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_business_events_name_created
  ON business_events (event_name, created_at DESC);

CREATE TABLE IF NOT EXISTS event_outbox (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES business_events(id) ON DELETE CASCADE,
  event_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','processed','skipped','failed')),
  error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  processed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_event_outbox_status
  ON event_outbox (status, created_at);

CREATE TABLE IF NOT EXISTS notification_providers (
  id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT FALSE,
  configured BOOLEAN NOT NULL DEFAULT FALSE,
  approval_verified BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'disabled',
  daily_limit INT NOT NULL DEFAULT 500,
  monthly_limit INT NOT NULL DEFAULT 10000,
  capabilities JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Server-only secret store (never exposed via anon/authenticated frontend APIs)
CREATE TABLE IF NOT EXISTS notification_provider_secrets (
  provider_id TEXT PRIMARY KEY REFERENCES notification_providers(id) ON DELETE CASCADE,
  encrypted_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_by TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notification_destinations (
  id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  segment TEXT NOT NULL,
  provider_id TEXT NOT NULL REFERENCES notification_providers(id),
  destination_type TEXT NOT NULL,
  external_identifier TEXT NOT NULL DEFAULT '',
  authorized_roles TEXT[] NOT NULL DEFAULT ARRAY['owner','administrator'],
  sensitivity TEXT NOT NULL DEFAULT 'internal',
  enabled BOOLEAN NOT NULL DEFAULT FALSE,
  priority TEXT NOT NULL DEFAULT 'normal',
  quiet_hours_start TEXT,
  quiet_hours_end TEXT,
  rate_limit_per_hour INT NOT NULL DEFAULT 60,
  fallback_destination_id TEXT REFERENCES notification_destinations(id),
  connection_status TEXT NOT NULL DEFAULT 'unconfigured',
  last_successful_delivery_at TIMESTAMPTZ,
  last_error TEXT
);

CREATE TABLE IF NOT EXISTS automation_rules_v2 (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  trigger_event TEXT NOT NULL,
  condition_logic TEXT NOT NULL DEFAULT 'AND' CHECK (condition_logic IN ('AND','OR')),
  conditions JSONB NOT NULL DEFAULT '[]'::jsonb,
  destination_ids TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  template_id TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'normal',
  delivery_mode TEXT NOT NULL DEFAULT 'instant',
  delay_minutes INT NOT NULL DEFAULT 0,
  schedule_cron TEXT,
  max_retries INT NOT NULL DEFAULT 3,
  cooldown_minutes INT NOT NULL DEFAULT 0,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  execution_count INT NOT NULL DEFAULT 0,
  last_run_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notification_template_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id TEXT NOT NULL,
  version INT NOT NULL,
  body_en TEXT NOT NULL,
  body_bn TEXT NOT NULL,
  updated_by TEXT NOT NULL,
  change_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (template_id, version)
);

CREATE TABLE IF NOT EXISTS notification_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  outbox_id UUID NOT NULL REFERENCES event_outbox(id) ON DELETE CASCADE,
  event_id UUID NOT NULL REFERENCES business_events(id) ON DELETE CASCADE,
  event_name TEXT NOT NULL,
  rule_id TEXT NOT NULL,
  destination_id TEXT NOT NULL REFERENCES notification_destinations(id),
  provider_id TEXT NOT NULL REFERENCES notification_providers(id),
  idempotency_key TEXT NOT NULL UNIQUE,
  priority TEXT NOT NULL DEFAULT 'normal',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending','processing','submitted','delivered','failed','retry_scheduled','cancelled','skipped','dead_letter')
  ),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  dashboard_link TEXT NOT NULL DEFAULT '/admin',
  attempts INT NOT NULL DEFAULT 0,
  max_retries INT NOT NULL DEFAULT 3,
  next_retry_at TIMESTAMPTZ,
  locked_until TIMESTAMPTZ,
  provider_message_id TEXT,
  estimated_cost_bdt NUMERIC(10,2) NOT NULL DEFAULT 0,
  last_error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notification_jobs_status_retry
  ON notification_jobs (status, next_retry_at);

CREATE TABLE IF NOT EXISTS notification_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES notification_jobs(id) ON DELETE CASCADE,
  attempt_number INT NOT NULL,
  provider_id TEXT NOT NULL,
  status TEXT NOT NULL,
  provider_message_id TEXT,
  error TEXT,
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notification_dead_letters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES notification_jobs(id) ON DELETE CASCADE,
  event_name TEXT NOT NULL,
  destination_id TEXT NOT NULL,
  provider_id TEXT NOT NULL,
  payload_summary TEXT NOT NULL,
  final_error TEXT NOT NULL,
  attempts INT NOT NULL,
  failed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  replayed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS scheduled_reports (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  cadence TEXT NOT NULL CHECK (cadence IN ('daily','weekly','monthly')),
  time_dhaka TEXT NOT NULL DEFAULT '22:00',
  day_of_week INT,
  day_of_month INT,
  destination_id TEXT NOT NULL REFERENCES notification_destinations(id),
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  last_executed_at TIMESTAMPTZ,
  last_run_key TEXT
);

CREATE TABLE IF NOT EXISTS report_execution_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id TEXT NOT NULL REFERENCES scheduled_reports(id) ON DELETE CASCADE,
  cadence TEXT NOT NULL,
  run_key TEXT NOT NULL UNIQUE,
  period_label TEXT NOT NULL,
  metrics JSONB NOT NULL,
  dashboard_link TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'completed',
  executed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS customer_activity_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_name TEXT NOT NULL,
  session_hash TEXT NOT NULL,
  product_id TEXT,
  search_term TEXT,
  amount_bdt NUMERIC(12,2),
  consent_granted BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_customer_activity_created
  ON customer_activity_events (created_at DESC);

CREATE TABLE IF NOT EXISTS notification_usage_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id TEXT NOT NULL REFERENCES notification_providers(id),
  usage_date DATE NOT NULL,
  messages_submitted INT NOT NULL DEFAULT 0,
  messages_delivered INT NOT NULL DEFAULT 0,
  messages_failed INT NOT NULL DEFAULT 0,
  estimated_cost_bdt NUMERIC(10,2) NOT NULL DEFAULT 0,
  UNIQUE (provider_id, usage_date)
);

-- RLS Policies: Strictly protect secrets, automation configs, and audit trails
ALTER TABLE business_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_outbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_provider_secrets ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE automation_rules_v2 ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE scheduled_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE report_execution_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_activity_events ENABLE ROW LEVEL SECURITY;

-- Provider secrets are strictly service_role only (zero anon/authenticated policies)
CREATE POLICY service_only_provider_secrets ON notification_provider_secrets
  FOR ALL USING (auth.role() = 'service_role');

-- Admin-only read/write policies (assuming JWT role claim 'admin' or 'owner')
CREATE POLICY admin_automation_rules_policy ON automation_rules_v2
  FOR ALL USING (auth.jwt() ->> 'role' IN ('owner', 'administrator'));

CREATE POLICY admin_destinations_policy ON notification_destinations
  FOR ALL USING (auth.jwt() ->> 'role' IN ('owner', 'administrator'));

CREATE POLICY admin_jobs_read_policy ON notification_jobs
  FOR SELECT USING (auth.jwt() ->> 'role' IN ('owner', 'administrator', 'manager'));
