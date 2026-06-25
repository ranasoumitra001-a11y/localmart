// ============================================================
// LocalMart: Database Types
// ============================================================

export type UserRole = 'admin' | 'seller' | 'customer';
export type UserStatus = 'active' | 'suspended' | 'pending';
export type ProductStatus = 'active' | 'inactive' | 'out_of_stock' | 'pending_review';
export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type CouponType = 'percentage' | 'fixed';
export type NotificationType = 'order' | 'payment' | 'review' | 'system' | 'promotion';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  dob: string | null;
  address: string | null;
  avatar_url: string | null;
  role: UserRole;
  status: UserStatus;
  is_verified: boolean;
  referral_code: string | null;
  referred_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon_url: string | null;
  status: string;
  sort_order: number;
  created_at: string;
}

export interface Product {
  id: string;
  seller_id: string;
  product_name: string;
  slug: string;
  description: string | null;
  category_id: string;
  price: number;
  compare_at_price: number | null;
  quantity: number;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  image_url: string | null;
  images: string[];
  rating: number;
  review_count: number;
  status: ProductStatus;
  is_featured: boolean;
  tags: string[];
  created_at: string;
  updated_at: string;
  // Joined fields
  category_name?: string;
  category_slug?: string;
  seller_name?: string;
  seller_verified?: boolean;
}

export interface Order {
  id: string;
  order_number: string;
  customer_id: string;
  seller_id: string;
  total_amount: number;
  discount_amount: number;
  commission_amount: number;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  delivery_address: string;
  delivery_latitude: number | null;
  delivery_longitude: number | null;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  razorpay_signature: string | null;
  coupon_id: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  // Joined fields
  customer?: Profile;
  seller?: Profile;
  items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  price: number;
  total: number;
  // Joined fields
  product?: Product;
}

export interface Review {
  id: string;
  customer_id: string;
  product_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  // Joined fields
  customer?: Profile;
}

export interface CartItem {
  id: string;
  customer_id: string;
  product_id: string;
  quantity: number;
  created_at: string;
  // Joined fields
  product?: Product;
}

export interface WishlistItem {
  id: string;
  customer_id: string;
  product_id: string;
  created_at: string;
  // Joined fields
  product?: Product;
}

export interface Coupon {
  id: string;
  code: string;
  description: string | null;
  type: CouponType;
  value: number;
  min_order_amount: number;
  max_discount: number | null;
  usage_limit: number | null;
  used_count: number;
  is_active: boolean;
  expires_at: string | null;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  data: Record<string, unknown>;
  is_read: boolean;
  created_at: string;
}

export interface CommissionSetting {
  id: string;
  category_id: string | null;
  commission_rate: number;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface Referral {
  id: string;
  referrer_id: string;
  referred_id: string;
  reward_amount: number;
  is_rewarded: boolean;
  created_at: string;
}

export interface RecentlyViewed {
  id: string;
  customer_id: string;
  product_id: string;
  viewed_at: string;
  product?: Product;
}

// Dashboard Stats
export interface DashboardStats {
  total_users: number;
  total_sellers: number;
  total_customers: number;
  total_products: number;
  total_orders: number;
  total_revenue: number;
  pending_orders: number;
  monthly_revenue: number;
  today_orders: number;
}

export interface RevenueTrend {
  month: string;
  revenue: number;
  order_count: number;
}

export interface TopProduct {
  id: string;
  product_name: string;
  image_url: string | null;
  price: number;
  total_sold: number;
  total_quantity: number;
}

export interface TopSeller {
  id: string;
  full_name: string;
  avatar_url: string | null;
  total_orders: number;
  total_revenue: number;
}

// Search & Filter types
export interface ProductFilters {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  sellerId?: string;
  sortBy?: 'latest' | 'popular' | 'price_asc' | 'price_desc' | 'rating';
  page?: number;
  pageSize?: number;
}

export interface SearchResult {
  products: Product[];
  total: number;
}
