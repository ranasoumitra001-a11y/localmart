export const APP_NAME = 'LocalMart'
export const APP_DESCRIPTION = 'Your neighborhood marketplace — fresh products delivered fast'
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const RAZORPAY_KEY_ID = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!

export const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!

// Pagination
export const DEFAULT_PAGE_SIZE = 20
export const SEARCH_DEBOUNCE_MS = 300

// Image
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024 // 5MB
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

// Currency
export const CURRENCY = 'INR'
export const CURRENCY_SYMBOL = '₹'
export const COUNTRY_CODE = '+91'

// Order statuses for display
export const ORDER_STATUSES = [
  { value: 'pending', label: 'Pending', description: 'Order placed, awaiting confirmation' },
  { value: 'confirmed', label: 'Confirmed', description: 'Order confirmed by seller' },
  { value: 'processing', label: 'Processing', description: 'Order is being prepared' },
  { value: 'shipped', label: 'Shipped', description: 'Order has been shipped' },
  { value: 'delivered', label: 'Delivered', description: 'Order delivered successfully' },
  { value: 'cancelled', label: 'Cancelled', description: 'Order has been cancelled' },
  { value: 'refunded', label: 'Refunded', description: 'Payment has been refunded' },
] as const

// Categories icons mapping
export const CATEGORY_ICONS: Record<string, string> = {
  electronics: '📱',
  fashion: '👗',
  'home-kitchen': '🏠',
  grocery: '🥑',
  'beauty-health': '💄',
  'sports-outdoors': '⚽',
  'books-stationery': '📚',
  'toys-games': '🎮',
  automotive: '🚗',
  'pet-supplies': '🐾',
}

// Sort options
export const SORT_OPTIONS = [
  { value: 'latest', label: 'Latest' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
] as const

// Rating options
export const RATING_OPTIONS = [
  { value: 4, label: '4★ & Above' },
  { value: 3, label: '3★ & Above' },
  { value: 2, label: '2★ & Above' },
  { value: 1, label: '1★ & Above' },
] as const
