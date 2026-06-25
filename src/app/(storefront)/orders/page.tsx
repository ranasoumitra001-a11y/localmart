"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Package, Eye, Clock, CheckCircle2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { createClient } from "@/lib/supabase/client"
import { useAuth } from "@/components/providers/auth-provider"
import { formatPrice, formatDate, getOrderStatusColor, getPaymentStatusColor } from "@/lib/utils"
import type { Order } from "@/types"

export default function OrdersPage() {
  const { user } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    if (!user) { setLoading(false); return }
    async function fetchOrders() {
      const { data } = await supabase
        .from("orders")
        .select("*, profiles!orders_seller_id_fkey(full_name)")
        .eq("customer_id", user!.id)
        .order("created_at", { ascending: false })
      if (data) setOrders(data.map((o: Record<string, unknown>) => ({ ...o, seller: o.profiles })) as unknown as Order[])
      setLoading(false)
    }
    fetchOrders()
  }, [user])

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">My Orders</h1>
        <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => (<Skeleton key={i} className="h-32 rounded-2xl" />))}</div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">My Orders</h1>
      {orders.length === 0 ? (
        <div className="text-center py-16">
          <Package className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
          <h2 className="text-xl font-bold mb-2">No orders yet</h2>
          <p className="text-muted-foreground mb-6">Start shopping to see your orders here!</p>
          <Button asChild className="rounded-full gradient-primary text-white"><Link href="/products">Browse Products</Link></Button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="glass-card rounded-2xl p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-mono text-xs text-muted-foreground">{order.order_number}</p>
                  <p className="text-sm text-muted-foreground mt-0.5">{formatDate(order.created_at)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className={`text-xs ${getPaymentStatusColor(order.payment_status)}`}>
                    {order.payment_status}
                  </Badge>
                  <Badge variant="outline" className={`text-xs ${getOrderStatusColor(order.order_status)}`}>
                    {order.order_status}
                  </Badge>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm">
                    Seller: <span className="font-medium">{(order.seller as unknown as Record<string, string>)?.full_name || "N/A"}</span>
                  </p>
                  <p className="text-xl font-bold mt-1">{formatPrice(order.total_amount)}</p>
                </div>
                <Button variant="outline" size="sm" className="rounded-full" asChild>
                  <Link href={`/orders/${order.id}`}><Eye className="h-4 w-4 mr-1" /> View Details</Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
