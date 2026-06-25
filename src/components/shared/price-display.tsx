"use client"

import { formatPrice, calculateDiscount } from "@/lib/utils"

interface PriceDisplayProps {
  price: number
  compareAtPrice?: number | null
  size?: "sm" | "md" | "lg"
}

const sizeClasses = {
  sm: { price: "text-sm font-semibold", compare: "text-xs", badge: "text-[10px] px-1.5 py-0.5" },
  md: { price: "text-lg font-bold", compare: "text-sm", badge: "text-xs px-2 py-0.5" },
  lg: { price: "text-2xl font-bold", compare: "text-base", badge: "text-sm px-2.5 py-1" },
}

export function PriceDisplay({ price, compareAtPrice, size = "md" }: PriceDisplayProps) {
  const discount = compareAtPrice ? calculateDiscount(price, compareAtPrice) : 0
  const classes = sizeClasses[size]

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className={`${classes.price} text-foreground`}>
        {formatPrice(price)}
      </span>
      {compareAtPrice && compareAtPrice > price && (
        <>
          <span className={`${classes.compare} text-muted-foreground line-through`}>
            {formatPrice(compareAtPrice)}
          </span>
          <span className={`${classes.badge} font-semibold rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400`}>
            {discount}% off
          </span>
        </>
      )}
    </div>
  )
}
