"use client"

import { useState, useEffect, use } from "react"
import Image from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"
import {
  ShoppingCart, Heart, Star, MapPin, Minus, Plus, ChevronLeft,
  Share2, ShieldCheck, Truck, RotateCcw, Package
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { RatingStars } from "@/components/shared/rating-stars"
import { PriceDisplay } from "@/components/shared/price-display"
import { createClient } from "@/lib/supabase/client"
import { getInitials, formatDate } from "@/lib/utils"
import type { Product, Review, Profile } from "@/types"

export default function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params)
  const [product, setProduct] = useState<Product | null>(null)
  const [seller, setSeller] = useState<Profile | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)

  const supabase = createClient()

  useEffect(() => {
    async function fetchProduct() {
      const { data: productData } = await supabase
        .from("products")
        .select("*, categories(name, slug)")
        .eq("slug", slug)
        .single() as any

      if (productData) {
        setProduct(productData as unknown as Product)

        // Fetch seller
        const { data: sellerData } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", productData.seller_id)
          .single()
        if (sellerData) setSeller(sellerData as Profile)

        // Fetch reviews
        const { data: reviewsData } = await supabase
          .from("reviews")
          .select("*, profiles(full_name, avatar_url)")
          .eq("product_id", productData.id)
          .order("created_at", { ascending: false })
          .limit(10)
        if (reviewsData) {
          setReviews(reviewsData.map((r: Record<string, unknown>) => ({
            ...r,
            customer: r.profiles,
          })) as Review[])
        }
      }
      setLoading(false)
    }
    fetchProduct()
  }, [slug])

  const handleAddToCart = async () => {
    toast.success(`Added ${quantity} item(s) to cart`)
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-8">
          <Skeleton className="aspect-square rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-10 w-40" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-2">Product Not Found</h1>
        <p className="text-muted-foreground mb-4">The product you&apos;re looking for doesn&apos;t exist.</p>
        <Button asChild className="rounded-full"><Link href="/products">Browse Products</Link></Button>
      </div>
    )
  }

  const images = product.images?.length > 0 ? product.images : product.image_url ? [product.image_url] : []

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-foreground">Products</Link>
        <span>/</span>
        <span className="text-foreground font-medium truncate">{product.product_name}</span>
      </div>

      <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
        {/* Images */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <div className="sticky top-20 space-y-3">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-muted">
              {images.length > 0 ? (
                <Image src={images[selectedImage]} alt={product.product_name} fill className="object-cover" sizes="(max-width: 768px) 100vw, 50vw" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Package className="h-20 w-20 text-muted-foreground/20" />
                </div>
              )}
              {product.compare_at_price && product.compare_at_price > product.price && (
                <Badge className="absolute top-4 left-4 bg-emerald-500 text-white text-sm px-3 py-1 shadow-lg">
                  {Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)}% OFF
                </Badge>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto no-scrollbar">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={`relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                      i === selectedImage ? "border-primary ring-2 ring-primary/20" : "border-transparent"
                    }`}
                  >
                    <Image src={img} alt="" fill className="object-cover" sizes="64px" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* Product Info */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
          {/* Category & Name */}
          <div>
            <Badge variant="secondary" className="mb-2 rounded-full text-xs">
              {(product as unknown as Record<string, Record<string, string>>).categories?.name || "Uncategorized"}
            </Badge>
            <h1 className="text-2xl md:text-3xl font-bold leading-tight">{product.product_name}</h1>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-3">
            <RatingStars rating={product.rating} showValue reviewCount={product.review_count} />
          </div>

          {/* Price */}
          <PriceDisplay price={product.price} compareAtPrice={product.compare_at_price} size="lg" />

          {/* Availability */}
          <div className="flex items-center gap-2">
            {product.quantity > 0 ? (
              <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20">
                In Stock ({product.quantity} available)
              </Badge>
            ) : (
              <Badge variant="destructive">Out of Stock</Badge>
            )}
          </div>

          <Separator />

          {/* Description */}
          <div>
            <h3 className="font-semibold mb-2">Description</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              {product.description || "No description available."}
            </p>
          </div>

          <Separator />

          {/* Quantity & Add to Cart */}
          {product.quantity > 0 && (
            <div className="flex items-center gap-4">
              <div className="flex items-center border rounded-xl">
                <Button variant="ghost" size="icon" className="h-10 w-10 rounded-l-xl" onClick={() => setQuantity(Math.max(1, quantity - 1))}>
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-12 text-center font-semibold">{quantity}</span>
                <Button variant="ghost" size="icon" className="h-10 w-10 rounded-r-xl" onClick={() => setQuantity(Math.min(product.quantity, quantity + 1))}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <Button className="flex-1 h-12 rounded-xl gradient-primary text-white font-semibold shadow-lg" onClick={handleAddToCart}>
                <ShoppingCart className="h-4 w-4 mr-2" /> Add to Cart
              </Button>
              <Button variant="outline" size="icon" className="h-12 w-12 rounded-xl">
                <Heart className="h-5 w-5" />
              </Button>
            </div>
          )}

          {/* Trust Badges */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: Truck, label: "Free Delivery" },
              { icon: RotateCcw, label: "Easy Returns" },
              { icon: ShieldCheck, label: "Secure Payment" },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex flex-col items-center gap-1 rounded-xl bg-muted/50 p-3">
                <Icon className="h-5 w-5 text-primary" />
                <span className="text-xs font-medium">{label}</span>
              </div>
            ))}
          </div>

          <Separator />

          {/* Seller Info */}
          {seller && (
            <div className="glass-card rounded-2xl p-4">
              <h3 className="font-semibold mb-3 text-sm">Sold by</h3>
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={seller.avatar_url || undefined} />
                  <AvatarFallback className="gradient-primary text-white text-xs font-bold">
                    {getInitials(seller.full_name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-sm">{seller.full_name}</span>
                    {seller.is_verified && (
                      <ShieldCheck className="h-4 w-4 text-blue-500" />
                    )}
                  </div>
                  {seller.address && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                      <MapPin className="h-3 w-3" /> {seller.address}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Reviews Section */}
      <section className="mt-12">
        <h2 className="text-xl font-bold mb-6">Customer Reviews ({product.review_count})</h2>
        {reviews.length > 0 ? (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review.id} className="glass-card rounded-2xl p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9">
                      <AvatarFallback className="text-xs font-bold bg-muted">
                        {getInitials((review.customer as unknown as Profile)?.full_name || "U")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-semibold">{(review.customer as unknown as Profile)?.full_name}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(review.created_at)}</p>
                    </div>
                  </div>
                  <RatingStars rating={review.rating} size="sm" />
                </div>
                {review.comment && (
                  <p className="text-sm text-muted-foreground mt-3 leading-relaxed">{review.comment}</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 glass-card rounded-2xl">
            <Star className="h-10 w-10 mx-auto text-muted-foreground/30 mb-2" />
            <p className="text-muted-foreground">No reviews yet. Be the first to review!</p>
          </div>
        )}
      </section>
    </div>
  )
}
