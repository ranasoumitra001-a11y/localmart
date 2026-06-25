"use client"

import { motion } from "framer-motion"
import { Heart, ShoppingCart, Star } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { PriceDisplay } from "@/components/shared/price-display"
import { cn } from "@/lib/utils"
import type { Product } from "@/types"

interface ProductCardProps {
  product: Product
  onAddToCart?: (product: Product) => void
  onToggleWishlist?: (product: Product) => void
  isWishlisted?: boolean
  index?: number
}

export function ProductCard({
  product,
  onAddToCart,
  onToggleWishlist,
  isWishlisted = false,
  index = 0,
}: ProductCardProps) {
  const discount = product.compare_at_price
    ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
    : 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="group relative"
    >
      <div className="glass-card rounded-2xl overflow-hidden hover-lift">
        {/* Image Container */}
        <Link href={`/products/${product.slug}`} className="block relative aspect-square overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent z-10 opacity-0 group-hover:opacity-100 transition-opacity" />
          {product.image_url ? (
            <Image
              src={product.image_url}
              alt={product.product_name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-110"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
              <ShoppingCart className="h-12 w-12 text-muted-foreground/30" />
            </div>
          )}

          {/* Discount Badge */}
          {discount > 0 && (
            <Badge className="absolute top-3 left-3 z-20 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-lg">
              {discount}% OFF
            </Badge>
          )}

          {/* Out of Stock Overlay */}
          {product.quantity === 0 && (
            <div className="absolute inset-0 z-20 bg-black/50 flex items-center justify-center">
              <Badge variant="destructive" className="text-sm font-bold px-4 py-1.5">
                Out of Stock
              </Badge>
            </div>
          )}

          {/* Wishlist Button */}
          <button
            onClick={(e) => {
              e.preventDefault()
              onToggleWishlist?.(product)
            }}
            className="absolute top-3 right-3 z-20 p-2 rounded-full bg-white/80 dark:bg-black/50 backdrop-blur-sm shadow-md transition-all hover:scale-110"
          >
            <Heart
              className={cn(
                "h-4 w-4 transition-colors",
                isWishlisted ? "fill-red-500 text-red-500" : "text-gray-600 dark:text-gray-300"
              )}
            />
          </button>
        </Link>

        {/* Content */}
        <div className="p-4 space-y-2">
          {/* Category */}
          {product.category_name && (
            <span className="text-[11px] font-medium uppercase tracking-wider text-primary/70">
              {product.category_name}
            </span>
          )}

          {/* Name */}
          <Link href={`/products/${product.slug}`}>
            <h3 className="font-semibold text-sm leading-tight line-clamp-2 group-hover:text-primary transition-colors">
              {product.product_name}
            </h3>
          </Link>

          {/* Rating */}
          {product.review_count > 0 && (
            <div className="flex items-center gap-1">
              <div className="flex items-center gap-0.5 bg-emerald-500/10 rounded-full px-2 py-0.5">
                <Star className="h-3 w-3 fill-emerald-500 text-emerald-500" />
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {product.rating}
                </span>
              </div>
              <span className="text-xs text-muted-foreground">
                ({product.review_count})
              </span>
            </div>
          )}

          {/* Seller */}
          {product.seller_name && (
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <span>by</span>
              <span className="font-medium text-foreground/80">{product.seller_name}</span>
              {product.seller_verified && (
                <svg className="h-3.5 w-3.5 text-blue-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
                </svg>
              )}
            </p>
          )}

          {/* Price & Cart */}
          <div className="flex items-end justify-between pt-1">
            <PriceDisplay
              price={product.price}
              compareAtPrice={product.compare_at_price}
              size="sm"
            />
            {product.quantity > 0 && (
              <Button
                size="icon"
                variant="default"
                className="h-8 w-8 rounded-full shadow-lg"
                onClick={() => onAddToCart?.(product)}
              >
                <ShoppingCart className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
