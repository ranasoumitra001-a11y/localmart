-- ============================================================
-- LocalMart: Seed Data
-- Fully idempotent: safe to run multiple times.
-- ============================================================

-- Default Categories
INSERT INTO categories (name, slug, description, sort_order) VALUES
  ('Electronics',       'electronics',      'Smartphones, laptops, gadgets and more',         1),
  ('Fashion',           'fashion',          'Clothing, footwear, and accessories',             2),
  ('Home & Kitchen',    'home-kitchen',     'Furniture, appliances, and kitchen essentials',   3),
  ('Grocery',           'grocery',          'Fresh produce, packaged foods, and beverages',    4),
  ('Beauty & Health',   'beauty-health',    'Skincare, makeup, and health products',           5),
  ('Sports & Outdoors', 'sports-outdoors',  'Fitness equipment and outdoor gear',              6),
  ('Books & Stationery','books-stationery', 'Books, notebooks, and office supplies',           7),
  ('Toys & Games',      'toys-games',       'Kids toys, board games, and puzzles',             8),
  ('Automotive',        'automotive',       'Car accessories and motorcycle parts',            9),
  ('Pet Supplies',      'pet-supplies',     'Food, toys, and accessories for pets',           10)
ON CONFLICT (slug) DO NOTHING;

-- Default Commission Setting (10% platform commission)
INSERT INTO commission_settings (commission_rate, is_default)
VALUES (10.00, true)
ON CONFLICT DO NOTHING;

-- Default Coupons
INSERT INTO coupons (code, description, type, value, min_order_amount, max_discount, usage_limit, expires_at) VALUES
  ('WELCOME10', 'Get 10% off on your first order',      'percentage', 10, 200, 100,  1000, now() + interval '6 months'),
  ('FLAT50',    'Flat ₹50 off on orders above ₹500', 'fixed',      50, 500, NULL, 500,  now() + interval '3 months')
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- PROMOTE AN ADMIN (run once after creating your admin account)
-- Replace the email below with your actual admin email.
-- ============================================================
-- UPDATE profiles SET role = 'admin' WHERE email = 'admin@localmart.com';
