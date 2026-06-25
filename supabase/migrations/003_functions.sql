-- ============================================================
-- LocalMart: Database Functions & Triggers
-- ============================================================

-- ============================================================
-- AUTO-CREATE PROFILE ON AUTH SIGNUP
-- ============================================================

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'User'),
    NEW.email,
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'customer')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- UPDATE PRODUCT RATING ON REVIEW CHANGE
-- ============================================================

CREATE OR REPLACE FUNCTION update_product_rating()
RETURNS TRIGGER AS $$
DECLARE
  avg_rating NUMERIC(2,1);
  total_reviews INTEGER;
  target_product_id UUID;
BEGIN
  -- Determine which product to update
  IF TG_OP = 'DELETE' THEN
    target_product_id := OLD.product_id;
  ELSE
    target_product_id := NEW.product_id;
  END IF;

  -- Calculate new averages
  SELECT
    COALESCE(ROUND(AVG(rating)::numeric, 1), 0),
    COUNT(*)
  INTO avg_rating, total_reviews
  FROM reviews
  WHERE product_id = target_product_id;

  -- Update the product
  UPDATE products
  SET rating = avg_rating, review_count = total_reviews
  WHERE id = target_product_id;

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_review_change
  AFTER INSERT OR UPDATE OR DELETE ON reviews
  FOR EACH ROW EXECUTE FUNCTION update_product_rating();

-- ============================================================
-- GENERATE ORDER NUMBER
-- ============================================================

CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TRIGGER AS $$
BEGIN
  NEW.order_number := 'LM-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || 
    UPPER(SUBSTRING(NEW.id::text FROM 1 FOR 8));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_order_number
  BEFORE INSERT ON orders
  FOR EACH ROW EXECUTE FUNCTION generate_order_number();

-- ============================================================
-- GENERATE REFERRAL CODE
-- ============================================================

CREATE OR REPLACE FUNCTION generate_referral_code()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.referral_code IS NULL THEN
    NEW.referral_code := 'LM' || UPPER(SUBSTRING(md5(NEW.id::text || random()::text) FROM 1 FOR 6));
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_referral_code
  BEFORE INSERT ON profiles
  FOR EACH ROW EXECUTE FUNCTION generate_referral_code();

-- ============================================================
-- GENERATE PRODUCT SLUG
-- ============================================================

CREATE OR REPLACE FUNCTION generate_product_slug()
RETURNS TRIGGER AS $$
DECLARE
  base_slug TEXT;
  final_slug TEXT;
  counter INTEGER := 0;
BEGIN
  IF NEW.slug IS NULL OR NEW.slug = '' THEN
    base_slug := lower(regexp_replace(trim(NEW.product_name), '[^a-zA-Z0-9]+', '-', 'g'));
    base_slug := trim(both '-' from base_slug);
    final_slug := base_slug;
    
    LOOP
      EXIT WHEN NOT EXISTS (SELECT 1 FROM products WHERE slug = final_slug AND id != NEW.id);
      counter := counter + 1;
      final_slug := base_slug || '-' || counter;
    END LOOP;
    
    NEW.slug := final_slug;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_product_slug
  BEFORE INSERT OR UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION generate_product_slug();

-- ============================================================
-- ADMIN DASHBOARD STATS FUNCTION
-- ============================================================

CREATE OR REPLACE FUNCTION get_dashboard_stats()
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'total_users', (SELECT COUNT(*) FROM profiles),
    'total_sellers', (SELECT COUNT(*) FROM profiles WHERE role = 'seller'),
    'total_customers', (SELECT COUNT(*) FROM profiles WHERE role = 'customer'),
    'total_products', (SELECT COUNT(*) FROM products WHERE status = 'active'),
    'total_orders', (SELECT COUNT(*) FROM orders),
    'total_revenue', (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE payment_status = 'paid'),
    'pending_orders', (SELECT COUNT(*) FROM orders WHERE order_status = 'pending'),
    'monthly_revenue', (
      SELECT COALESCE(SUM(total_amount), 0)
      FROM orders
      WHERE payment_status = 'paid'
      AND created_at >= date_trunc('month', now())
    ),
    'today_orders', (
      SELECT COUNT(*)
      FROM orders
      WHERE created_at >= date_trunc('day', now())
    )
  ) INTO result;
  
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- REVENUE TREND (Last 12 months)
-- ============================================================

CREATE OR REPLACE FUNCTION get_revenue_trend()
RETURNS JSON AS $$
BEGIN
  RETURN (
    SELECT json_agg(row_to_json(t))
    FROM (
      SELECT
        TO_CHAR(date_trunc('month', created_at), 'Mon YYYY') as month,
        COALESCE(SUM(total_amount), 0)::numeric(10,2) as revenue,
        COUNT(*) as order_count
      FROM orders
      WHERE payment_status = 'paid'
      AND created_at >= now() - interval '12 months'
      GROUP BY date_trunc('month', created_at)
      ORDER BY date_trunc('month', created_at)
    ) t
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- TOP SELLING PRODUCTS
-- ============================================================

CREATE OR REPLACE FUNCTION get_top_products(limit_count INTEGER DEFAULT 10)
RETURNS JSON AS $$
BEGIN
  RETURN (
    SELECT json_agg(row_to_json(t))
    FROM (
      SELECT
        p.id,
        p.product_name,
        p.image_url,
        p.price,
        COUNT(oi.id) as total_sold,
        SUM(oi.quantity) as total_quantity
      FROM products p
      JOIN order_items oi ON oi.product_id = p.id
      JOIN orders o ON o.id = oi.order_id AND o.payment_status = 'paid'
      GROUP BY p.id, p.product_name, p.image_url, p.price
      ORDER BY total_quantity DESC
      LIMIT limit_count
    ) t
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- TOP SELLERS
-- ============================================================

CREATE OR REPLACE FUNCTION get_top_sellers(limit_count INTEGER DEFAULT 10)
RETURNS JSON AS $$
BEGIN
  RETURN (
    SELECT json_agg(row_to_json(t))
    FROM (
      SELECT
        p.id,
        p.full_name,
        p.avatar_url,
        COUNT(o.id) as total_orders,
        COALESCE(SUM(o.total_amount), 0)::numeric(10,2) as total_revenue
      FROM profiles p
      JOIN orders o ON o.seller_id = p.id AND o.payment_status = 'paid'
      WHERE p.role = 'seller'
      GROUP BY p.id, p.full_name, p.avatar_url
      ORDER BY total_revenue DESC
      LIMIT limit_count
    ) t
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- SEARCH PRODUCTS FUNCTION
-- ============================================================

CREATE OR REPLACE FUNCTION search_products(
  search_query TEXT DEFAULT '',
  category_slug TEXT DEFAULT NULL,
  min_price NUMERIC DEFAULT NULL,
  max_price NUMERIC DEFAULT NULL,
  min_rating NUMERIC DEFAULT NULL,
  seller_id_filter UUID DEFAULT NULL,
  sort_by TEXT DEFAULT 'latest',
  page_number INTEGER DEFAULT 1,
  page_size INTEGER DEFAULT 20
)
RETURNS JSON AS $$
DECLARE
  offset_val INTEGER;
BEGIN
  offset_val := (page_number - 1) * page_size;
  
  RETURN (
    SELECT json_build_object(
      'products', (
        SELECT json_agg(row_to_json(t))
        FROM (
          SELECT
            p.*,
            c.name as category_name,
            c.slug as category_slug,
            pr.full_name as seller_name,
            pr.is_verified as seller_verified
          FROM products p
          JOIN categories c ON c.id = p.category_id
          JOIN profiles pr ON pr.id = p.seller_id
          WHERE p.status = 'active'
          AND (search_query = '' OR p.product_name ILIKE '%' || search_query || '%' 
               OR p.description ILIKE '%' || search_query || '%')
          AND (category_slug IS NULL OR c.slug = category_slug)
          AND (min_price IS NULL OR p.price >= min_price)
          AND (max_price IS NULL OR p.price <= max_price)
          AND (min_rating IS NULL OR p.rating >= min_rating)
          AND (seller_id_filter IS NULL OR p.seller_id = seller_id_filter)
          ORDER BY
            CASE WHEN sort_by = 'latest' THEN p.created_at END DESC,
            CASE WHEN sort_by = 'price_asc' THEN p.price END ASC,
            CASE WHEN sort_by = 'price_desc' THEN p.price END DESC,
            CASE WHEN sort_by = 'popular' THEN p.review_count END DESC,
            CASE WHEN sort_by = 'rating' THEN p.rating END DESC
          LIMIT page_size
          OFFSET offset_val
        ) t
      ),
      'total', (
        SELECT COUNT(*)
        FROM products p
        JOIN categories c ON c.id = p.category_id
        WHERE p.status = 'active'
        AND (search_query = '' OR p.product_name ILIKE '%' || search_query || '%'
             OR p.description ILIKE '%' || search_query || '%')
        AND (category_slug IS NULL OR c.slug = category_slug)
        AND (min_price IS NULL OR p.price >= min_price)
        AND (max_price IS NULL OR p.price <= max_price)
        AND (min_rating IS NULL OR p.rating >= min_rating)
        AND (seller_id_filter IS NULL OR p.seller_id = seller_id_filter)
      )
    )
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
