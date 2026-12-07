-- Chal Bari Phase 6: Row-Level Security (RLS) & Least-Privilege Policies
-- Deny-by-default on all sensitive tables; public read only for active catalog & published CMS.

ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_entry_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE cms_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE cms_media_assets ENABLE ROW LEVEL SECURITY;

-- Public storefront read-only access to active products & published CMS pages
CREATE POLICY "public_read_active_products" ON products
  FOR SELECT USING (status = 'active');

CREATE POLICY "public_read_active_variants" ON product_variants
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM products p WHERE p.id = product_variants.product_id AND p.status = 'active')
  );

CREATE POLICY "public_read_published_cms" ON cms_pages
  FOR SELECT USING (status = 'published');

-- Delivery staff: strictly isolated to their own assigned deliveries
CREATE POLICY "delivery_staff_own_assignments" ON delivery_assignments
  FOR SELECT USING (auth.uid()::text = staff_id);

-- Financial & supplier tables: deny anonymous/customer/delivery roles; allow only service_role / verified admin JWT
CREATE POLICY "admin_only_journal_entries" ON journal_entries
  FOR ALL USING (auth.jwt() ->> 'role' IN ('owner', 'accountant', 'finance_manager'));

CREATE POLICY "admin_only_expenses" ON expenses
  FOR ALL USING (auth.jwt() ->> 'role' IN ('owner', 'accountant', 'finance_manager'));

CREATE POLICY "admin_only_suppliers" ON suppliers
  FOR ALL USING (auth.jwt() ->> 'role' IN ('owner', 'administrator', 'inventory_manager', 'accountant'));
