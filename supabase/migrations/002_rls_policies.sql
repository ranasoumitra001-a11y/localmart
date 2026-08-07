-- ============================================================
-- LocalMart: Row Level Security Policies
-- Fully idempotent: safe to run multiple times.
-- ============================================================

-- Helper function: check if current user is admin
-- Reads from JWT claim — avoids infinite recursion with profiles RLS.
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT COALESCE(
    (auth.jwt() ->> 'user_metadata')::jsonb ->> 'role',
    (auth.jwt() ->> 'app_metadata')::jsonb ->> 'role',
    'customer'
  ) = 'admin';
$$ LANGUAGE sql SECURITY DEFINER STABLE SET search_path = '';

-- Helper function: check if current user is seller
-- Reads from JWT claim — avoids infinite recursion with profiles RLS.
CREATE OR REPLACE FUNCTION is_seller()
RETURNS BOOLEAN AS $$
  SELECT COALESCE(
    (auth.jwt() ->> 'user_metadata')::jsonb ->> 'role',
    (auth.jwt() ->> 'app_metadata')::jsonb ->> 'role',
    'customer'
  ) = 'seller';
$$ LANGUAGE sql SECURITY DEFINER STABLE SET search_path = '';

-- Helper function: get current user role (queries profiles, safe outside RLS context)
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS user_role AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE SET search_path = '';

-- ============================================================
-- PROFILES RLS
-- ============================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile"             ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile"             ON profiles;
DROP POLICY IF EXISTS "Admins can update any profile"            ON profiles;
DROP POLICY IF EXISTS "Admins can delete profiles"               ON profiles;

CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

-- Single UPDATE policy: users can edit their own row OR admin can edit any row
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id OR is_admin())
  WITH CHECK (auth.uid() = id OR is_admin());

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can delete profiles"
  ON profiles FOR DELETE
  TO authenticated
  USING (is_admin());

-- ============================================================
-- CATEGORIES RLS
-- ============================================================

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Categories are viewable by everyone" ON categories;
DROP POLICY IF EXISTS "Admins can manage categories"        ON categories;

CREATE POLICY "Categories are viewable by everyone"
  ON categories FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE POLICY "Admins can manage categories"
  ON categories FOR ALL
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- ============================================================
-- PRODUCTS RLS
-- ============================================================

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Active products are viewable by everyone" ON products;
DROP POLICY IF EXISTS "Sellers can insert own products"          ON products;
DROP POLICY IF EXISTS "Sellers can update own products"          ON products;
DROP POLICY IF EXISTS "Sellers can delete own products"          ON products;

CREATE POLICY "Active products are viewable by everyone"
  ON products FOR SELECT
  TO authenticated, anon
  USING (status = 'active' OR seller_id = auth.uid() OR is_admin());

CREATE POLICY "Sellers can insert own products"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (seller_id = auth.uid() AND is_seller());

CREATE POLICY "Sellers can update own products"
  ON products FOR UPDATE
  TO authenticated
  USING (seller_id = auth.uid() OR is_admin())
  WITH CHECK (seller_id = auth.uid() OR is_admin());

CREATE POLICY "Sellers can delete own products"
  ON products FOR DELETE
  TO authenticated
  USING (seller_id = auth.uid() OR is_admin());

-- ============================================================
-- ORDERS RLS
-- ============================================================

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Customers can view own orders"              ON orders;
DROP POLICY IF EXISTS "Customers can create orders"                ON orders;
DROP POLICY IF EXISTS "Order status can be updated by seller or admin" ON orders;

CREATE POLICY "Customers can view own orders"
  ON orders FOR SELECT
  TO authenticated
  USING (customer_id = auth.uid() OR seller_id = auth.uid() OR is_admin());

CREATE POLICY "Customers can create orders"
  ON orders FOR INSERT
  TO authenticated
  WITH CHECK (customer_id = auth.uid());

CREATE POLICY "Order status can be updated by seller or admin"
  ON orders FOR UPDATE
  TO authenticated
  USING (seller_id = auth.uid() OR customer_id = auth.uid() OR is_admin());

-- ============================================================
-- ORDER ITEMS RLS
-- ============================================================

ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Order items viewable by order participants" ON order_items;
DROP POLICY IF EXISTS "Order items insertable by customer"         ON order_items;

CREATE POLICY "Order items viewable by order participants"
  ON order_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND (orders.customer_id = auth.uid() OR orders.seller_id = auth.uid() OR is_admin())
    )
  );

CREATE POLICY "Order items insertable by customer"
  ON order_items FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND orders.customer_id = auth.uid()
    )
  );

-- ============================================================
-- REVIEWS RLS
-- ============================================================

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Reviews are viewable by everyone"  ON reviews;
DROP POLICY IF EXISTS "Customers can create reviews"      ON reviews;
DROP POLICY IF EXISTS "Customers can update own reviews"  ON reviews;
DROP POLICY IF EXISTS "Customers can delete own reviews"  ON reviews;

CREATE POLICY "Reviews are viewable by everyone"
  ON reviews FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE POLICY "Customers can create reviews"
  ON reviews FOR INSERT
  TO authenticated
  WITH CHECK (customer_id = auth.uid());

CREATE POLICY "Customers can update own reviews"
  ON reviews FOR UPDATE
  TO authenticated
  USING (customer_id = auth.uid());

CREATE POLICY "Customers can delete own reviews"
  ON reviews FOR DELETE
  TO authenticated
  USING (customer_id = auth.uid() OR is_admin());

-- ============================================================
-- CART ITEMS RLS
-- ============================================================

ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Customers can manage own cart" ON cart_items;

CREATE POLICY "Customers can manage own cart"
  ON cart_items FOR ALL
  TO authenticated
  USING (customer_id = auth.uid())
  WITH CHECK (customer_id = auth.uid());

-- ============================================================
-- WISHLISTS RLS
-- ============================================================

ALTER TABLE wishlists ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Customers can manage own wishlist" ON wishlists;

CREATE POLICY "Customers can manage own wishlist"
  ON wishlists FOR ALL
  TO authenticated
  USING (customer_id = auth.uid())
  WITH CHECK (customer_id = auth.uid());

-- ============================================================
-- COUPONS RLS
-- ============================================================

ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Active coupons viewable by authenticated users" ON coupons;
DROP POLICY IF EXISTS "Admins can manage coupons"                      ON coupons;

CREATE POLICY "Active coupons viewable by authenticated users"
  ON coupons FOR SELECT
  TO authenticated
  USING (is_active = true OR is_admin());

CREATE POLICY "Admins can manage coupons"
  ON coupons FOR ALL
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- ============================================================
-- RECENTLY VIEWED RLS
-- ============================================================

ALTER TABLE recently_viewed ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own recently viewed" ON recently_viewed;

CREATE POLICY "Users can manage own recently viewed"
  ON recently_viewed FOR ALL
  TO authenticated
  USING (customer_id = auth.uid())
  WITH CHECK (customer_id = auth.uid());

-- ============================================================
-- NOTIFICATIONS RLS
-- ============================================================

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own notifications"   ON notifications;
DROP POLICY IF EXISTS "Users can update own notifications" ON notifications;
DROP POLICY IF EXISTS "System can insert notifications"    ON notifications;

CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid());

-- Only admins can create notifications for other users;
-- regular users can only create notifications for themselves.
CREATE POLICY "System can insert notifications"
  ON notifications FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid() OR is_admin());

-- ============================================================
-- COMMISSION SETTINGS RLS
-- ============================================================

ALTER TABLE commission_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Commission settings viewable by sellers and admins" ON commission_settings;
DROP POLICY IF EXISTS "Admins can manage commission settings"               ON commission_settings;

CREATE POLICY "Commission settings viewable by sellers and admins"
  ON commission_settings FOR SELECT
  TO authenticated
  USING (is_seller() OR is_admin());

CREATE POLICY "Admins can manage commission settings"
  ON commission_settings FOR ALL
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- ============================================================
-- REFERRALS RLS
-- ============================================================

ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own referrals"  ON referrals;
DROP POLICY IF EXISTS "System can insert referrals"   ON referrals;

CREATE POLICY "Users can view own referrals"
  ON referrals FOR SELECT
  TO authenticated
  USING (referrer_id = auth.uid() OR referred_id = auth.uid() OR is_admin());

CREATE POLICY "System can insert referrals"
  ON referrals FOR INSERT
  TO authenticated
  WITH CHECK (true);
