-- Phase 7.3: Customer Support, Unified Inbox & Ticket Management
-- Reuses existing customer_profiles, orders, staff, and automation tables.

CREATE TABLE IF NOT EXISTS support_departments (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  assigned_staff TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  supported_category_groups TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  first_response_target_min INT NOT NULL DEFAULT 240,
  escalation_department_id TEXT REFERENCES support_departments(id),
  enabled BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS support_ticket_categories (
  id TEXT PRIMARY KEY,
  category_group TEXT NOT NULL,
  name_en TEXT NOT NULL,
  name_bn TEXT NOT NULL,
  default_department_id TEXT NOT NULL REFERENCES support_departments(id),
  default_priority TEXT NOT NULL DEFAULT 'normal',
  enabled BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS support_sla_policies (
  priority TEXT PRIMARY KEY,
  first_response_minutes INT NOT NULL,
  resolution_minutes INT NOT NULL,
  pause_when_awaiting_customer BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_number TEXT NOT NULL UNIQUE,
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  customer_id TEXT,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT,
  is_guest BOOLEAN NOT NULL DEFAULT FALSE,
  guest_access_token_hash TEXT,
  guest_token_expires_at TIMESTAMPTZ,
  related_order_id TEXT,
  related_delivery_id TEXT,
  related_product_id TEXT,
  channel TEXT NOT NULL,
  category_group TEXT NOT NULL,
  category_id TEXT NOT NULL REFERENCES support_ticket_categories(id),
  priority TEXT NOT NULL DEFAULT 'normal',
  status TEXT NOT NULL DEFAULT 'new',
  department_id TEXT NOT NULL REFERENCES support_departments(id),
  assigned_agent TEXT,
  first_response_at TIMESTAMPTZ,
  first_response_due_at TIMESTAMPTZ NOT NULL,
  resolution_due_at TIMESTAMPTZ NOT NULL,
  resolved_at TIMESTAMPTZ,
  closed_at TIMESTAMPTZ,
  quality_details JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_support_tickets_status_dept
  ON support_tickets (status, department_id, created_at DESC);

CREATE TABLE IF NOT EXISTS support_ticket_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  author_type TEXT NOT NULL CHECK (author_type IN ('customer','guest','staff','system')),
  is_internal_note BOOLEAN NOT NULL DEFAULT FALSE,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS support_ticket_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
  from_status TEXT,
  to_status TEXT NOT NULL,
  actor TEXT NOT NULL,
  note TEXT,
  changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS support_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INT NOT NULL,
  private_storage_key TEXT NOT NULL,
  uploaded_by TEXT NOT NULL,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS support_response_templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category_group TEXT NOT NULL,
  body_en TEXT NOT NULL,
  body_bn TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS support_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  resolved_confirmed BOOLEAN NOT NULL DEFAULT TRUE,
  category TEXT NOT NULL,
  comment TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS knowledge_base_articles (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  title_en TEXT NOT NULL,
  title_bn TEXT NOT NULL,
  body_en TEXT NOT NULL,
  body_bn TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
  helpful_count INT NOT NULL DEFAULT 0,
  not_helpful_count INT NOT NULL DEFAULT 0,
  version INT NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_ticket_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_base_articles ENABLE ROW LEVEL SECURITY;

-- Customers can only see their own tickets; internal notes are NEVER visible to customers
CREATE POLICY customer_own_tickets ON support_tickets
  FOR SELECT USING (customer_id = auth.uid()::text);

CREATE POLICY customer_visible_messages_only ON support_ticket_messages
  FOR SELECT USING (is_internal_note = FALSE);

CREATE POLICY public_read_published_kb ON knowledge_base_articles
  FOR SELECT USING (status = 'published');
