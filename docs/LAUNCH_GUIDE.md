# Chal Bari — Phase 7 Production Launch & Operations Guide

## 1. Infrastructure & Architecture Summary
- **Git Repository:** `https://github.com/stackahmedo/chalbari.git` (base commit `dede322` + local Phases 1–7 upgrade)
- **Frontend:** React 19 + TypeScript 7 + Vite 8 + Tailwind CSS 4 (`npm run build` -> `dist/`)
- **Routing:** Path-based History API routing (`/`, `/products`, `/products/:slug`, `/wholesale`, `/checkout`, `/account`, `/track`, `/admin`, `/delivery`) with `vercel.json` and `public/_redirects` SPA rewrites.
- **Database Migrations Ready:** `supabase/migrations/001` through `005` (Core Commerce, Delivery/Outbox, Chal Bari Studio CMS, Double-Entry Finance/BI, RLS Security).

---

## 2. Domain, Hosting & Cloudflare Configuration Plan
| Domain / Host | Purpose | Cache Policy |
|---|---|---|
| `chalbari.com` | Canonical public storefront | Cache static `/assets/*` (1y); HTML `no-cache` |
| `www.chalbari.com` | 301 redirect → `https://chalbari.com` | Redirect rule |
| `admin.chalbari.com` (or `/admin`) | Administration & Studio CMS | `Cache-Control: no-store` · Optional Cloudflare Access |
| `delivery.chalbari.com` (or `/delivery`) | Delivery Staff Portal | `Cache-Control: no-store` |
| `staging.chalbari.com` | Restricted staging preview | `X-Robots-Tag: noindex` · Access protected |

> **Hosting Plan Note:** Verify your Vercel/Cloudflare plan permits commercial e-commerce operations before live launch.

---

## 3. Pre-Launch Data, Inventory & Accounting Opening Checklist
1. **Separate Sample Data:** Clear sample orders (`CB-4821`, `CB-4795`), sample reviews, and test wholesale inquiry (`WH-304`) before going live.
2. **Inventory Opening Balance:** Verify physical stock sacks, weight variants, purchase cost, selling price, and supplier for all 18+ rice varieties.
3. **Accounting Opening Balance:** Enter verified Owner Capital, Cash in Hand, Bank Balance, bKash/Nagad merchant balances, and Inventory valuation via `Journal entries` (`opening_balance`) and verify `Assets = Liabilities + Equity`.
4. **Delivery Rules:** Confirm Saidpur Pourashava ward coverage (`৳40`, free `৳2,000+`) and Sundarban/Steadfast heavy-sack (25kg) courier rates.
5. **Payment Methods:** Keep COD + verified manual bKash/Nagad (`01302-059685` merchant reconciliation) active; never enable unverified automated gateways.

---

## 4. Staff Quick Operating Guides (EN / বাংলা)
- **Sales Staff:** Create manual phone/WhatsApp orders in `Orders → Manual Order`; confirm payment TrxID before marking `paid`; print A4/80mm invoice.
- **Inventory Staff:** Receive mill shipments via `Suppliers & POs → Receive Stock`; record damaged sacks in `Inventory` ledger.
- **Delivery Staff (`/delivery`):** Log in with phone + PIN; accept assigned Saidpur order; call customer; record Proof of Delivery + collected COD; hand over cash to shop cash for reconciliation.
- **Accountant:** Approve expenses in `Expenses`; reconcile COD settlements; review `P&L & Balance Sheet` and close monthly accounting periods.
- **Content Manager:** Edit pages in `Homepage builder` (Chal Bari Studio); save draft, preview mobile/desktop, and publish.

---

## 5. Controlled Soft Launch & 30-Day Plan
- **Soft Launch Scope:** Saidpur Pourashava local delivery + verified in-stock SKUs + Telegram admin alerts + manual courier booking for outside districts.
- **Days 1–3:** Monitor checkout, stock reservations, COD collections, and notification outbox daily.
- **Days 4–14:** Audit stock accuracy against physical warehouse count and refine delivery operating hours.
- **Days 15–30:** Review P&L, gross margin per rice variety, and infrastructure usage.

---

## 6. Deployment & Rollback Steps
- **Deploy (after Owner approval):** Push approved commit → CI (`npm ci && npm audit --omit=dev && npm run lint && npm run build`) → apply `supabase/migrations/001`–`005` → deploy `dist/` to staging → verify → promote to production.
- **Emergency Rollback:**
  1. Toggle **Maintenance Mode: ON** or **Checkout: PAUSED** in `Admin → System health` (keeps `/admin` accessible).
  2. In Vercel/Cloudflare Pages, click **Promote previous deployment** to roll back frontend code in < 30s without touching database records.
