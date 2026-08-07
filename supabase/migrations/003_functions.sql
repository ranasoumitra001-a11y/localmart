-- ============================================================
-- LocalMart: Database Functions & Triggers
-- ============================================================

-- Step 1: Drop ALL existing triggers to start clean
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP TRIGGER IF EXISTS on_review_change ON reviews;
DROP TRIGGER IF EXISTS set_order_number ON orders;
DROP TRIGGER IF EXISTS set_referral_code ON profiles;
DROP TRIGGER IF EXISTS set_product_slug ON products;

-- Step 2: Create/replace all functions

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role)
  VALUES (
    NEW.id,
    -- NULLIF handles empty string so COALESCE fallback always fires for blank names
    COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'full_name'), ''), 'User'),
    NEW.email,
    COALESCE(
      NULLIF(NEW.raw_user_meta_data->>'role', '')::user_role,
      'customer'
    )
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- Log error but don't block the auth.users insert
  RAISE WARNING 'handle_new_user failed for %: %', NEW.email, SQLERRM;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION update_product_rating()
RETURNS TRIGGER AS $$
DECLARE
  avg_rating NUMERIC(2,1);
  total_reviews INTEGER;
  target_product_id UUID;
BEGIN
  IF TG_OP = 'DELETE' THEN
    target_product_id := OLD.product_id;
  ELSE
    target_product_id := NEW.product_id;
  END IF;

  SELECT
    COALESCE(ROUND(AVG(rating)::numeric, 1), 0),
    COUNT(*)
  INTO avg_rating, total_reviews
  FROM reviews
  WHERE product_id = target_product_id;

  UPDATE products
  SET rating = avg_rating, review_count = total_reviews
  WHERE id = target_product_id;

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TRIGGER AS $$
BEGIN
  NEW.order_number := 'LM-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' ||
    UPPER(SUBSTRING(NEW.id::text FROM 1 FOR 8));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION generate_referral_code()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.referral_code IS NULL THEN
    NEW.referral_code := 'LM' || UPPER(SUBSTRING(md5(NEW.id::text || random()::text) FROM 1 FOR 6));
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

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

-- Step 3: Recreate all triggers
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

CREATE TRIGGER on_review_change
  AFTER INSERT OR UPDATE OR DELETE ON reviews
  FOR EACH ROW EXECUTE FUNCTION update_product_rating();

CREATE TRIGGER set_order_number
  BEFORE INSERT ON orders
  FOR EACH ROW EXECUTE FUNCTION generate_order_number();

CREATE TRIGGER set_referral_code
  BEFORE INSERT ON profiles
  FOR EACH ROW EXECUTE FUNCTION generate_referral_code();

CREATE TRIGGER set_product_slug
  BEFORE INSERT OR UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION generate_product_slug();

-- ============================================================
-- RPC FUNCTIONS (called via supabase.rpc())
-- ============================================================

-- Admin dashboard stats overview
CREATE OR REPLACE FUNCTION get_dashboard_stats()
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'total_users',     (SELECT COUNT(*) FROM profiles),
    'total_sellers',   (SELECT COUNT(*) FROM profiles WHERE role = 'seller'),
    'total_customers', (SELECT COUNT(*) FROM profiles WHERE role = 'customer'),
    'total_products',  (SELECT COUNT(*) FROM products WHERE status = 'active'),
    'total_orders',    (SELECT COUNT(*) FROM orders),
    'total_revenue',   (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE payment_status = 'paid'),
    'pending_orders',  (SELECT COUNT(*) FROM orders WHERE order_status = 'pending'),
    'monthly_revenue', (
      SELECT COALESCE(SUM(total_amount), 0)
      FROM orders
      WHERE payment_status = 'paid'
        AND created_at >= date_trunc('month', NOW())
    ),
    'today_orders', (
      SELECT COUNT(*)
      FROM orders
      WHERE created_at >= CURRENT_DATE
    )
  ) INTO result;
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Revenue trend for the last 6 months
CREATE OR REPLACE FUNCTION get_revenue_trend()
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_agg(row_to_json(t))
  INTO result
  FROM (
    SELECT
      TO_CHAR(date_trunc('month', created_at), 'Mon YYYY') AS month,
      COALESCE(SUM(total_amount), 0)::NUMERIC(12,2)        AS revenue,
      COUNT(*)::INTEGER                                     AS order_count
    FROM orders
    WHERE
      payment_status = 'paid'
      AND created_at >= NOW() - INTERVAL '6 months'
    GROUP BY date_trunc('month', created_at)
    ORDER BY date_trunc('month', created_at)
  ) t;
  RETURN COALESCE(result, '[]'::JSON);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Top-selling products (by quantity sold)
CREATE OR REPLACE FUNCTION get_top_products(limit_count INTEGER DEFAULT 10)
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_agg(row_to_json(t))
  INTO result
  FROM (
    SELECT
      p.id,
      p.product_name,
      p.image_url,
      p.price,
      COALESCE(SUM(oi.quantity), 0)::INTEGER  AS total_quantity,
      COUNT(DISTINCT oi.order_id)::INTEGER    AS total_sold
    FROM products p
    LEFT JOIN order_items oi ON oi.product_id = p.id
    LEFT JOIN orders o       ON o.id = oi.order_id AND o.payment_status = 'paid'
    WHERE p.status = 'active'
    GROUP BY p.id, p.product_name, p.image_url, p.price
    ORDER BY total_quantity DESC
    LIMIT limit_count
  ) t;
  RETURN COALESCE(result, '[]'::JSON);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Top sellers (by revenue)
CREATE OR REPLACE FUNCTION get_top_sellers(limit_count INTEGER DEFAULT 10)
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_agg(row_to_json(t))
  INTO result
  FROM (
    SELECT
      pr.id,
      pr.full_name,
      pr.avatar_url,
      COUNT(DISTINCT o.id)::INTEGER             AS total_orders,
      COALESCE(SUM(o.total_amount), 0)::NUMERIC AS total_revenue
    FROM profiles pr
    JOIN orders o ON o.seller_id = pr.id AND o.payment_status = 'paid'
    WHERE pr.role = 'seller'
    GROUP BY pr.id, pr.full_name, pr.avatar_url
    ORDER BY total_revenue DESC
    LIMIT limit_count
  ) t;
  RETURN COALESCE(result, '[]'::JSON);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Full-text product search with filters and pagination
CREATE OR REPLACE FUNCTION search_products(
  search_query     TEXT    DEFAULT '',
  category_slug    TEXT    DEFAULT NULL,
  min_price        NUMERIC DEFAULT NULL,
  max_price        NUMERIC DEFAULT NULL,
  min_rating       NUMERIC DEFAULT NULL,
  seller_id_filter UUID    DEFAULT NULL,
  sort_by          TEXT    DEFAULT 'latest',
  page_number      INTEGER DEFAULT 1,
  page_size        INTEGER DEFAULT 20
)
RETURNS JSON AS $$
DECLARE
  result      JSON;
  total_count INTEGER;
  offset_val  INTEGER := (page_number - 1) * page_size;
BEGIN
  -- Count total matching rows
  SELECT COUNT(*)
  INTO total_count
  FROM products p
  JOIN categories c ON c.id = p.category_id
  WHERE
    p.status = 'active'
    AND (search_query = '' OR p.product_name ILIKE '%' || search_query || '%')
    AND (category_slug IS NULL OR c.slug = category_slug)
    AND (min_price IS NULL OR p.price >= min_price)
    AND (max_price IS NULL OR p.price <= max_price)
    AND (min_rating IS NULL OR p.rating >= min_rating)
    AND (seller_id_filter IS NULL OR p.seller_id = seller_id_filter);

  SELECT json_build_object(
    'products', COALESCE((
      SELECT json_agg(row_to_json(t))
      FROM (
        SELECT
          p.id,
          p.seller_id,
          p.product_name,
          p.slug,
          p.description,
          p.category_id,
          p.price,
          p.compare_at_price,
          p.quantity,
          p.address,
          p.latitude,
          p.longitude,
          p.image_url,
          p.images,
          p.rating,
          p.review_count,
          p.status,
          p.is_featured,
          p.tags,
          p.created_at,
          p.updated_at,
          c.name         AS category_name,
          c.slug         AS category_slug,
          pr.full_name   AS seller_name,
          pr.is_verified AS seller_verified
        FROM products p
        JOIN categories c ON c.id  = p.category_id
        JOIN profiles  pr ON pr.id = p.seller_id
        WHERE
          p.status = 'active'
          AND (search_query = '' OR p.product_name ILIKE '%' || search_query || '%')
          AND (category_slug IS NULL OR c.slug = category_slug)
          AND (min_price IS NULL OR p.price >= min_price)
          AND (max_price IS NULL OR p.price <= max_price)
          AND (min_rating IS NULL OR p.rating >= min_rating)
          AND (seller_id_filter IS NULL OR p.seller_id = seller_id_filter)
        ORDER BY
          CASE WHEN sort_by = 'latest'     THEN EXTRACT(EPOCH FROM p.created_at) END DESC,
          CASE WHEN sort_by = 'popular'    THEN p.review_count                   END DESC,
          CASE WHEN sort_by = 'price_asc'  THEN p.price                          END ASC,
          CASE WHEN sort_by = 'price_desc' THEN p.price                          END DESC,
          CASE WHEN sort_by = 'rating'     THEN p.rating                         END DESC,
          p.created_at DESC
        LIMIT page_size
        OFFSET offset_val
      ) t
    ), '[]'::JSON),
    'total', total_count
  )
  INTO result;

  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- ============================================================
-- CUSTOM JWT HOOK
-- Stamps the user's role from profiles into every JWT token.
-- Required so that is_admin() / is_seller() can read the role
-- from auth.jwt() without querying the profiles table.
--
-- IMPORTANT: After running this migration you MUST register
-- the hook in Supabase Dashboard:
--   Authentication → Hooks → Custom Access Token Hook
--   → Select function: public.custom_access_token_hook
-- ============================================================

CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event JSONB)
RETURNS JSONB AS $$
DECLARE
  user_role  TEXT;
  claims     JSONB;
BEGIN
  -- Look up role from profiles (this function runs as postgres superuser,
  -- bypassing RLS entirely — safe to query profiles directly here)
  SELECT role::TEXT INTO user_role
  FROM public.profiles
  WHERE id = (event ->> 'user_id')::UUID;

  -- Merge role into the existing claims
  claims := event -> 'claims';
  claims := jsonb_set(claims, '{user_metadata,role}', to_jsonb(COALESCE(user_role, 'customer')));
  claims := jsonb_set(claims, '{app_metadata,role}',  to_jsonb(COALESCE(user_role, 'customer')));

  RETURN jsonb_set(event, '{claims}', claims);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE
   SET search_path = public;

-- Grant execute to supabase_auth_admin (required for the hook to work)
GRANT EXECUTE ON FUNCTION public.custom_access_token_hook TO supabase_auth_admin;
REVOKE EXECUTE ON FUNCTION public.custom_access_token_hook FROM PUBLIC, anon, authenticated;
