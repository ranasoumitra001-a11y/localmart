"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import { ShoppingCart, Minus, Plus, Trash2, ArrowRight, Package, Tag } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { createClient } from "@/lib/supabase/client"
import { useAuth } from "@/components/providers/auth-provider"
import { formatPrice } from "@/lib/utils"
import type { CartItem } from "@/types"

export default function CartPage() {
  const { user } = useAuth()
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const [couponCode, setCouponCode] = useState("")
  const [discount, setDiscount] = useState(0)
  const supabase = createClient()

  useEffect(() => {
    if (!user) { setLoading(false); return }
    async function fetchCart() {
      const { data } = await supabase
        .from("cart_items")
        .select("*, products(*)")
        .eq("customer_id", user!.id)
        .order("created_at", { ascending: false })
      if (data) setCartItems(data.map((item: Record<string, unknown>) => ({ ...item, product: item.products })) as CartItem[])
      setLoading(false)
    }
    fetchCart()
  }, [user])

  const updateQuantity = async (itemId: string, quantity: number) => {
    if (quantity < 1) return removeItem(itemId)
    await (supabase.from("cart_items") as any).update({ quantity }).eq("id", itemId)
    setCartItems(prev => prev.map(item => item.id === itemId ? { ...item, quantity } : item))
  }

  const removeItem = async (itemId: string) => {
    await supabase.from("cart_items").delete().eq("id", itemId)
    setCartItems(prev => prev.filter(item => item.id !== itemId))
    toast.success("Item removed from cart")
  }

  const applyCoupon = async () => {
    if (!couponCode.trim()) return
    const { data } = (await supabase
      .from("coupons")
      .select("*")
      .eq("code", couponCode.toUpperCase())
      .eq("is_active", true)
      .single()) as any
    if (data) {
      const subtotal = cartItems.reduce((sum, item) => sum + (item.product?.price || 0) * item.quantity, 0)
      if (subtotal < data.min_order_amount) {
        toast.error(`Minimum order ₹${data.min_order_amount} required`)
        return
      }
      let discountAmount = data.type === "percentage" ? (subtotal * data.value) / 100 : data.value
      if (data.max_discount && discountAmount > data.max_discount) discountAmount = data.max_discount
      setDiscount(discountAmount)
      toast.success(`Coupon applied! You save ${formatPrice(discountAmount)}`)
    } else {
      toast.error("Invalid or expired coupon code")
    }
  }

  const subtotal = cartItems.reduce((sum, item) => sum + (item.product?.price || 0) * item.quantity, 0)
  const deliveryFee = subtotal >= 299 ? 0 : 40
  const total = subtotal - discount + deliveryFee

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <ShoppingCart className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
        <h1 className="text-2xl font-bold mb-2">Your Cart</h1>
        <p className="text-muted-foreground mb-6">Please sign in to view your cart</p>
        <Button asChild className="rounded-full gradient-primary text-white"><Link href="/login">Sign In</Link></Button>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Shopping Cart ({cartItems.length} items)</h1>

      {cartItems.length === 0 && !loading ? (
        <div className="text-center py-16">
          <ShoppingCart className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
          <h2 className="text-xl font-bold mb-2">Your cart is empty</h2>
          <p className="text-muted-foreground mb-6">Start adding items to your cart!</p>
          <Button asChild className="rounded-full gradient-primary text-white"><Link href="/products">Browse Products</Link></Button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-3">
            <AnimatePresence>
              {cartItems.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  className="glass-card rounded-2xl p-4 flex gap-4"
                >
                  <div className="relative w-24 h-24 rounded-xl overflow-hidden bg-muted shrink-0">
                    {item.product?.image_url ? (
                      <Image src={item.product.image_url} alt={item.product.product_name} fill className="object-cover" sizes="96px" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center"><Package className="h-8 w-8 text-muted-foreground/30" /></div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link href={`/products/${item.product?.slug}`} className="font-semibold text-sm hover:text-primary line-clamp-2">
                      {item.product?.product_name}
                    </Link>
                    <p className="text-lg font-bold mt-1">{formatPrice(item.product?.price || 0)}</p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border rounded-lg">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.id, item.quantity - 1)}>
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => removeItem(item.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="glass-card rounded-2xl p-6 sticky top-20 space-y-4">
              <h3 className="font-bold text-lg">Order Summary</h3>
              {/* Coupon */}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Coupon code" value={couponCode} onChange={(e) => setCouponCode(e.target.value)} className="pl-10 rounded-xl" />
                </div>
                <Button variant="outline" onClick={applyCoupon} className="rounded-xl">Apply</Button>
              </div>
              <Separator />
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatPrice(subtotal)}</span></div>
                {discount > 0 && <div className="flex justify-between text-emerald-600"><span>Discount</span><span>-{formatPrice(discount)}</span></div>}
                <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span>{deliveryFee === 0 ? <Badge variant="secondary" className="text-[10px]">FREE</Badge> : formatPrice(deliveryFee)}</span></div>
              </div>
              <Separator />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
              <Button className="w-full h-12 rounded-xl gradient-primary text-white font-semibold shadow-lg" asChild>
                <Link href="/checkout">Proceed to Checkout <ArrowRight className="h-4 w-4 ml-2" /></Link>
              </Button>
              {subtotal < 299 && (
                <p className="text-xs text-center text-muted-foreground">
                  Add {formatPrice(299 - subtotal)} more for free delivery
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
