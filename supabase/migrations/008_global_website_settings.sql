-- Global Website Settings, Branding & Social Media Management
-- Separates public configuration from private business settings and sensitive credentials.

CREATE TABLE IF NOT EXISTS site_settings (
  id TEXT PRIMARY KEY DEFAULT 'global',
  version INT NOT NULL DEFAULT 1,
  draft_payload JSONB NOT NULL,
  published_payload JSONB NOT NULL,
  operation_mode TEXT NOT NULL DEFAULT 'public' CHECK (
    operation_mode IN ('public','coming_soon','maintenance','checkout_disabled','catalog_only')
  ),
  updated_by TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS brand_assets (
  slot TEXT PRIMARY KEY,
  url TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  width_px INT,
  height_px INT,
  transparent_bg BOOLEAN NOT NULL DEFAULT TRUE,
  asset_version INT NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS social_links (
  id TEXT PRIMARY KEY,
  platform TEXT NOT NULL,
  display_name TEXT NOT NULL,
  profile_url TEXT NOT NULL,
  username TEXT DEFAULT '',
  display_order INT NOT NULL DEFAULT 1,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  open_in_new_tab BOOLEAN NOT NULL DEFAULT TRUE,
  show_in_header BOOLEAN NOT NULL DEFAULT FALSE,
  show_in_footer BOOLEAN NOT NULL DEFAULT TRUE,
  show_in_contact BOOLEAN NOT NULL DEFAULT TRUE,
  show_in_mobile BOOLEAN NOT NULL DEFAULT TRUE,
  show_floating_button BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS business_contacts (
  id TEXT PRIMARY KEY DEFAULT 'primary',
  primary_phone TEXT NOT NULL,
  secondary_phone TEXT DEFAULT '',
  support_phone TEXT NOT NULL,
  wholesale_phone TEXT NOT NULL,
  whatsapp_phone TEXT NOT NULL,
  business_email TEXT NOT NULL,
  address_bn TEXT NOT NULL,
  address_en TEXT NOT NULL,
  google_maps_url TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS business_hours (
  day_index INT PRIMARY KEY CHECK (day_index BETWEEN 0 AND 6),
  day_name TEXT NOT NULL,
  closed BOOLEAN NOT NULL DEFAULT FALSE,
  open_time TEXT NOT NULL DEFAULT '09:00',
  close_time TEXT NOT NULL DEFAULT '21:00',
  second_open_time TEXT,
  second_close_time TEXT
);

CREATE TABLE IF NOT EXISTS special_business_hours (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date_str DATE NOT NULL UNIQUE,
  label TEXT NOT NULL,
  closed BOOLEAN NOT NULL DEFAULT TRUE,
  open_time TEXT,
  close_time TEXT
);

CREATE TABLE IF NOT EXISTS global_seo_settings (
  id TEXT PRIMARY KEY DEFAULT 'global',
  default_title JSONB NOT NULL,
  title_suffix TEXT NOT NULL DEFAULT 'Chal Bari',
  title_separator TEXT NOT NULL DEFAULT '|',
  default_description JSONB NOT NULL,
  canonical_url TEXT NOT NULL,
  og_image_url TEXT NOT NULL DEFAULT '/og-chalbari.png',
  allow_indexing BOOLEAN NOT NULL DEFAULT TRUE,
  sitemap_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  google_verification_token TEXT DEFAULT '',
  bing_verification_token TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS integration_settings (
  provider_key TEXT PRIMARY KEY,
  enabled BOOLEAN NOT NULL DEFAULT FALSE,
  public_identifier TEXT DEFAULT '',
  last_verified_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS settings_revisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  version INT NOT NULL,
  snapshot JSONB NOT NULL,
  change_note TEXT NOT NULL,
  published_by TEXT NOT NULL,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS settings_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action TEXT NOT NULL,
  summary TEXT NOT NULL,
  actor TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Public read-only view excluding private verification tokens & draft payloads
CREATE OR REPLACE VIEW public_website_settings_view AS
SELECT
  s.version,
  s.operation_mode,
  s.published_payload -> 'general' AS general,
  s.published_payload -> 'branding' AS branding,
  s.published_payload -> 'assets' AS assets,
  s.published_payload -> 'socialLinks' AS social_links,
  s.published_payload -> 'whatsappContact' AS whatsapp_contact,
  s.published_payload -> 'contact' AS contact,
  s.published_payload -> 'businessHours' AS business_hours,
  s.published_payload -> 'deliveryPolicy' AS delivery_policy,
  s.published_payload -> 'header' AS header,
  s.published_payload -> 'footer' AS footer,
  s.published_payload -> 'announcement' AS announcement,
  s.published_payload -> 'maintenance' AS maintenance,
  s.published_payload -> 'legal' AS legal
FROM site_settings s
WHERE s.id = 'global';

ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE brand_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_hours ENABLE ROW LEVEL SECURITY;
ALTER TABLE special_business_hours ENABLE ROW LEVEL SECURITY;
ALTER TABLE global_seo_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE integration_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings_revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings_audit_logs ENABLE ROW LEVEL SECURITY;

-- Admin-only mutations across all settings tables
CREATE POLICY admin_manage_site_settings ON site_settings
  FOR ALL USING (auth.jwt() ->> 'role' IN ('owner', 'administrator'));

CREATE POLICY admin_manage_revisions ON settings_revisions
  FOR ALL USING (auth.jwt() ->> 'role' IN ('owner', 'administrator'));

CREATE POLICY public_read_enabled_social_links ON social_links
  FOR SELECT USING (enabled = TRUE);
