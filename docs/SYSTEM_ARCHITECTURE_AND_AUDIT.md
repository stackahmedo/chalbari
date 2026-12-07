# Chal Bari — System Architecture, Audit & Verification Guide

## 1. Architecture Overview (Modular Monolith)
- **Storefront**: React 19 + Vite + Tailwind CSS v4 (`/` home, `/products`, `/products/:slug`, `/checkout`, `/track`, `/account`, `/wholesale`, `/support`, `/help`, `/faq`).
- **Administration & Studio (`/admin`)**: Lazy-loaded `AdminDashboardPage` with RBAC, `Ctrl+K` global command palette, pinned favorites, recent history, dark mode, and Bengali/English localization.
- **Domain Engines (`src/utils/`)**:
  - `commerce.ts` & `pricing.ts`: Authoritative catalog pricing, promo validation, Saidpur Pourashava local delivery vs. nationwide courier calculation.
  - `inventorySync.ts`: Atomic stock reservation, deduction, release, and return restoration.
  - `accountingEngine.ts`: Balanced double-entry journal postings, COGS/WAC layers, and reversal-only corrections.
  - `eventRegistry.ts`, `automationHubEngine.ts`, `providerAdapters.ts`, `whatsappGatewayEngine.ts`: Centralized business event registry (`v1.0`), transactional outbox, PII/secret redactor, queue/DLQ, scheduled `Asia/Dhaka` reports, and provider-independent WhatsApp gateway (disabled by default).
  - `websiteSettingsEngine.ts`: Draft/publish/rollback settings, cache-busted favicons/logos, WCAG contrast checks, SVG XSS sanitization, and safe public config projection.
  - `customerIntelligenceEngine.ts`: Enriched CRM profiles (excluding cancelled/refunded orders from LTV), explainable RFM scoring, 6-stage deduplicated funnel, and 60-min abandoned cart detection.
  - `supportEngine.ts`: `CB-T#` ticket lifecycle, cryptographic guest tokens, `Asia/Dhaka` SLA targets, private internal note filtering, and JPG/PNG/WebP/PDF attachment allowlist.
  - `marketingEngine.ts`: Profit protection simulator, flash sale stock/time validation, component-derived product bundles, referral fraud prevention, UTM PII guard, and zero-denominator-safe ROAS/ROI metrics.
  - `featureFlags.ts`: Centralized flags (`posEnabled: false`, `whatsappGatewayEnabled: false`, `loyaltyProgramEnabled: false`).

## 2. Database Migrations (`supabase/migrations/`)
- `001_phase2_core_commerce.sql` through `012_phase7_5_whatsapp_gateway.sql` cover Commerce, Delivery/Automation, Studio CMS, Finance/Accounting, RLS Security, POS (paused), Automation Hub, Website Settings, Customer Intelligence, Support Center, Marketing Growth, and WhatsApp Gateway.
- Sensitive secrets (`notification_provider_secrets`, `whatsapp_session_secrets`) are isolated to `service_role` RLS policies only.

## 3. Infrastructure Cost Report (Current Free-Tier / Local Baseline)
- **Frontend / Static Hosting**: `৳0/month` (free tier eligible).
- **Database / Auth / Storage**: `৳0/month` on initial free tier; `localStorage` fallback active in local dev.
- **Messaging / WhatsApp / Email**: `৳0/month` (paid providers and unofficial WhatsApp gateways remain disabled until explicit owner approval).

## 4. Backup, Restore & Operations
- Use **Administration → System Health → Export Full JSON Backup** for full configuration/commerce snapshot export.
- Recommended production retention: 7 daily, 4 weekly, 3 monthly encrypted backups tested in staging before production restores.
