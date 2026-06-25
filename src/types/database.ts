// ============================================================
// LocalMart: Database Types (Supabase Generated)
// ============================================================

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string
          email: string
          phone: string | null
          dob: string | null
          address: string | null
          avatar_url: string | null
          role: 'admin' | 'seller' | 'customer'
          status: 'active' | 'suspended' | 'pending'
          is_verified: boolean
          referral_code: string | null
          referred_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name: string
          email: string
          phone?: string | null
          dob?: string | null
          address?: string | null
          avatar_url?: string | null
          role?: 'admin' | 'seller' | 'customer'
          status?: 'active' | 'suspended' | 'pending'
          is_verified?: boolean
          referral_code?: string | null
          referred_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          full_name?: string
          email?: string
          phone?: string | null
          dob?: string | null
          address?: string | null
          avatar_url?: string | null
          role?: 'admin' | 'seller' | 'customer'
          status?: 'active' | 'suspended' | 'pending'
          is_verified?: boolean
          referral_code?: string | null
          referred_by?: string | null
          updated_at?: string
        }
      }
      categories: {
        Row: {
          id: string
          name: string
          slug: string
          description: string | null
          icon_url: string | null
          status: string
          sort_order: number
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description?: string | null
          icon_url?: string | null
          status?: string
          sort_order?: number
          created_at?: string
        }
        Update: {
          name?: string
          slug?: string
          description?: string | null
          icon_url?: string | null
          status?: string
          sort_order?: number
        }
      }
      products: {
        Row: {
          id: string
          seller_id: string
          product_name: string
          slug: string
          description: string | null
          category_id: string
          price: number
          compare_at_price: number | null
          quantity: number
          address: string | null
          latitude: number | null
          longitude: number | null
          image_url: string | null
          images: string[]
          rating: number
          review_count: number
          status: 'active' | 'inactive' | 'out_of_stock' | 'pending_review'
          is_featured: boolean
          tags: string[]
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          seller_id: string
          product_name: string
          slug?: string
          description?: string | null
          category_id: string
          price: number
          compare_at_price?: number | null
          quantity?: number
          address?: string | null
          latitude?: number | null
          longitude?: number | null
          image_url?: string | null
          images?: string[]
          rating?: number
          review_count?: number
          status?: 'active' | 'inactive' | 'out_of_stock' | 'pending_review'
          is_featured?: boolean
          tags?: string[]
        }
        Update: {
          product_name?: string
          slug?: string
          description?: string | null
          category_id?: string
          price?: number
          compare_at_price?: number | null
          quantity?: number
          address?: string | null
          latitude?: number | null
          longitude?: number | null
          image_url?: string | null
          images?: string[]
          status?: 'active' | 'inactive' | 'out_of_stock' | 'pending_review'
          is_featured?: boolean
          tags?: string[]
        }
      }
      orders: {
        Row: {
          id: string
          order_number: string
          customer_id: string
          seller_id: string
          total_amount: number
          discount_amount: number
          commission_amount: number
          payment_status: 'pending' | 'paid' | 'failed' | 'refunded'
          order_status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
          delivery_address: string
          delivery_latitude: number | null
          delivery_longitude: number | null
          razorpay_order_id: string | null
          razorpay_payment_id: string | null
          razorpay_signature: string | null
          coupon_id: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          order_number?: string
          customer_id: string
          seller_id: string
          total_amount: number
          discount_amount?: number
          commission_amount?: number
          payment_status?: 'pending' | 'paid' | 'failed' | 'refunded'
          order_status?: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
          delivery_address: string
          delivery_latitude?: number | null
          delivery_longitude?: number | null
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          razorpay_signature?: string | null
          coupon_id?: string | null
          notes?: string | null
        }
        Update: {
          total_amount?: number
          discount_amount?: number
          commission_amount?: number
          payment_status?: 'pending' | 'paid' | 'failed' | 'refunded'
          order_status?: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
          delivery_address?: string
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          razorpay_signature?: string | null
          coupon_id?: string | null
          notes?: string | null
        }
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          product_id: string
          quantity: number
          price: number
          total: number
        }
        Insert: {
          id?: string
          order_id: string
          product_id: string
          quantity: number
          price: number
        }
        Update: {
          quantity?: number
          price?: number
        }
      }
      reviews: {
        Row: {
          id: string
          customer_id: string
          product_id: string
          rating: number
          comment: string | null
          created_at: string
        }
        Insert: {
          id?: string
          customer_id: string
          product_id: string
          rating: number
          comment?: string | null
        }
        Update: {
          rating?: number
          comment?: string | null
        }
      }
      cart_items: {
        Row: {
          id: string
          customer_id: string
          product_id: string
          quantity: number
          created_at: string
        }
        Insert: {
          id?: string
          customer_id: string
          product_id: string
          quantity?: number
        }
        Update: {
          quantity?: number
        }
      }
      wishlists: {
        Row: {
          id: string
          customer_id: string
          product_id: string
          created_at: string
        }
        Insert: {
          id?: string
          customer_id: string
          product_id: string
        }
        Update: never
      }
      coupons: {
        Row: {
          id: string
          code: string
          description: string | null
          type: 'percentage' | 'fixed'
          value: number
          min_order_amount: number
          max_discount: number | null
          usage_limit: number | null
          used_count: number
          is_active: boolean
          expires_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          code: string
          description?: string | null
          type?: 'percentage' | 'fixed'
          value: number
          min_order_amount?: number
          max_discount?: number | null
          usage_limit?: number | null
          used_count?: number
          is_active?: boolean
          expires_at?: string | null
        }
        Update: {
          code?: string
          description?: string | null
          type?: 'percentage' | 'fixed'
          value?: number
          min_order_amount?: number
          max_discount?: number | null
          usage_limit?: number | null
          used_count?: number
          is_active?: boolean
          expires_at?: string | null
        }
      }
      recently_viewed: {
        Row: {
          id: string
          customer_id: string
          product_id: string
          viewed_at: string
        }
        Insert: {
          id?: string
          customer_id: string
          product_id: string
          viewed_at?: string
        }
        Update: {
          viewed_at?: string
        }
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          type: 'order' | 'payment' | 'review' | 'system' | 'promotion'
          title: string
          message: string
          data: Record<string, unknown>
          is_read: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          type?: 'order' | 'payment' | 'review' | 'system' | 'promotion'
          title: string
          message: string
          data?: Record<string, unknown>
          is_read?: boolean
        }
        Update: {
          is_read?: boolean
        }
      }
      commission_settings: {
        Row: {
          id: string
          category_id: string | null
          commission_rate: number
          is_default: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          category_id?: string | null
          commission_rate?: number
          is_default?: boolean
        }
        Update: {
          category_id?: string | null
          commission_rate?: number
          is_default?: boolean
        }
      }
      referrals: {
        Row: {
          id: string
          referrer_id: string
          referred_id: string
          reward_amount: number
          is_rewarded: boolean
          created_at: string
        }
        Insert: {
          id?: string
          referrer_id: string
          referred_id: string
          reward_amount?: number
          is_rewarded?: boolean
        }
        Update: {
          reward_amount?: number
          is_rewarded?: boolean
        }
      }
    }
    Functions: {
      is_admin: {
        Args: Record<string, never>
        Returns: boolean
      }
      is_seller: {
        Args: Record<string, never>
        Returns: boolean
      }
      get_dashboard_stats: {
        Args: Record<string, never>
        Returns: Json
      }
      get_revenue_trend: {
        Args: Record<string, never>
        Returns: Json
      }
      get_top_products: {
        Args: { limit_count?: number }
        Returns: Json
      }
      get_top_sellers: {
        Args: { limit_count?: number }
        Returns: Json
      }
      search_products: {
        Args: {
          search_query?: string
          category_slug?: string | null
          min_price?: number | null
          max_price?: number | null
          min_rating?: number | null
          seller_id_filter?: string | null
          sort_by?: string
          page_number?: number
          page_size?: number
        }
        Returns: Json
      }
    }
  }
}
