# Chal Bari — Final Business Acceptance, Deployment, Rollback & Maintenance (`v1.0.0-rc.1`)

## 1. Release Candidate Status & Freeze
- **Release Candidate**: `v1.0.0-rc.1` (Feature Freeze active; `v1.0.0` is reserved until Owner Approval Gate 14 is signed).
- **Overall Recommendation**: **READY FOR STAGING / CONTROLLED SOFT-LAUNCH APPROVAL** (All 15 automated test suites, TypeScript `tsc --noEmit`, and Vite production build pass; staging Supabase migrations `001`–`014` and production environment variables must be provisioned prior to public traffic).

## 2. Deployment & Safe Rollback Plan
1. **Pre-Deployment Backup**: Export full JSON backup (`Administration → System Health → Export & Verify Backup`) and snapshot PostgreSQL before applying migrations.
2. **Migration Sequence**: Apply `supabase/migrations/001_*.sql` through `014_*.sql` in order.
3. **Smoke Verification**: Verify `/`, `/products`, `/checkout` (Saidpur Pourashava vs nationwide courier), `/support`, and `/admin`.
4. **Safe Rollback**: Roll back application build artifact first. **Never** blindly restore an older database snapshot that would erase orders placed after deployment; apply forward-fix SQL or export/re-import post-deploy orders cleanly.

## 3. Business Continuity & Incident Fallbacks
- **Checkout / Website Issue**: Activate `Emergency Checkout Suspension` or `Maintenance Mode` in **Launch Control Center**; take phone/manual orders at `01302-059685` and reconcile once restored.
- **Gateway Disconnect**: Fallback channels automatically route to In-App Admin Feed (`dest-orders`, `dest-security`).

## 4. Long-Term Maintenance Schedule
- **Daily**: Review `System Health`, pending orders, COD discrepancies, failed notifications, and backup export.
- **Weekly**: Reconcile inventory counts, review open support tickets, and verify delivery completion rates.
- **Monthly**: Review operating costs (`actual_invoice` vs `estimated`), P&L/Balance Sheet, and staff permissions.
- **Quarterly**: Run isolated backup restore verification and review data retention policies.
