# Chal Bari Production Operations & Disaster Recovery Guide

## 1. Architecture Overview
- **Frontend:** React 19 + TypeScript + Vite 8 + Tailwind CSS 4 modular SPA with route-based code splitting (`AdminDashboardPage`, `DeliveryStaffPortal`, `CheckoutPage`, `TrackOrderPage` are lazy-loaded).
- **Routing:** Path-based History API routing (`/`, `/products/:slug`, `/admin`, `/delivery`, `/checkout`, `/track`) with legacy `#hash` auto-migration and SPA rewrites in `vercel.json` and `public/_redirects`.
- **Database Schema (Prepared):** 5 additive, reversible PostgreSQL/Supabase migrations in `supabase/migrations/001`–`005` covering Core Commerce, Delivery & Outbox, Chal Bari Studio CMS, Double-Entry Accounting & BI, and Row-Level Security (RLS).

## 2. Backup & Disaster Recovery
- **Targets:** RPO ≤ 24 hours, RTO ≤ 4 hours (achievable once PostgreSQL/Supabase automated daily backups are enabled).
- **Retention Policy:** Daily backups for 7 days, weekly for 4 weeks, monthly for 3 months.
- **Manual Backup:** Admin → `System health` → **Export Full JSON Backup** (excludes credentials).
- **Restoration Verification:** Restore into an isolated staging DB, verify record counts (`products`, `orders`, `journal_entries`), and verify `Assets === Liabilities + Equity` before switching traffic.

## 3. Incident Response
1. **Detection & Severity:** Classify P0 (auth/payment/data breach) vs P1 (outage/inventory lock).
2. **Containment:** Revoke compromised sessions, disable affected API keys/coupons, close compromised accounting period if needed.
3. **Recovery & Rotation:** Rotate `SUPABASE_SERVICE_ROLE_KEY`, `TELEGRAM_BOT_TOKEN`, and courier API secrets in host env vars; never store secrets in Git.

## 4. Infrastructure Cost Estimate (Monthly, BDT/USD)
- **Current Client SPA:** \$0/mo (Vercel/Cloudflare Pages static hosting free tier).
- **With Managed Backend (Supabase Free → Pro + Cloudflare):**
  - Low traffic (< 50k req/mo): \$0/mo (Supabase Free + Cloudflare Free + Telegram Bot API Free).
  - Growth (> 50k req/mo or daily automated backups): ~\$25/mo (Supabase Pro) + \$0 Cloudflare Free.
