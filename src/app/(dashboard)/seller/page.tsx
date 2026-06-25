"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Package, ShoppingCart, IndianRupee, TrendingUp, ArrowUpRight, ArrowDownRight, Star } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { createClient } from "@/lib/supabase/client"
import { formatPrice } from "@/lib/utils"
import { useAuth } from "@/components/providers/auth-provider"

export default function SellerDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchStats() {
      if (!user) return
      const supabase = createClient()
      
      // Get products count
      const { count: productsCount } = await supabase.from("products").select("*", { count: "exact", head: true }).eq("seller_id", user.id)
      
      // Get orders
      const { data: orders } = await supabase.from("orders").select("total_amount, status").eq("seller_id", user.id) as any
      const totalRevenue = orders?.reduce((sum: number, o: any) => sum + (o.status !== "cancelled" ? o.total_amount : 0), 0) || 0
      
      // Get reviews
      const { data: reviews } = await supabase.from("reviews").select("rating").eq("seller_id", user.id) as any
      const avgRating = reviews?.length ? reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviews.length : 0

      setStats({
        total_products: productsCount || 0,
        total_orders: orders?.length || 0,
        total_revenue: totalRevenue,
        average_rating: avgRating
      })
      setLoading(false)
    }
    fetchStats()
  }, [user])

  const statCards = [
    { key: "total_revenue", label: "Total Revenue", icon: IndianRupee, color: "text-emerald-500 bg-emerald-500/10", isCurrency: true, trend: "+12%" },
    { key: "total_orders", label: "Total Orders", icon: ShoppingCart, color: "text-blue-500 bg-blue-500/10", trend: "+5%" },
    { key: "total_products", label: "Active Products", icon: Package, color: "text-purple-500 bg-purple-500/10", trend: "0%" },
    { key: "average_rating", label: "Average Rating", icon: Star, color: "text-amber-500 bg-amber-500/10", trend: "+0.2" },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Seller Dashboard</h1>
        <p className="text-muted-foreground">Overview of your store performance</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((stat, i) => {
          const value = stats ? stats[stat.key] : 0
          const isPositive = stat.trend.startsWith("+")
          return (
            <motion.div key={stat.key} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="glass-card border-0 hover-lift">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className={`h-10 w-10 rounded-xl ${stat.color} flex items-center justify-center`}>
                      <stat.icon className="h-5 w-5" />
                    </div>
                    <Badge variant="outline" className={`text-[10px] ${isPositive ? "text-emerald-600 border-emerald-200" : "text-muted-foreground border-border"}`}>
                      {stat.trend !== "0%" && (isPositive ? <ArrowUpRight className="h-3 w-3 mr-0.5" /> : <ArrowDownRight className="h-3 w-3 mr-0.5" />)}
                      {stat.trend}
                    </Badge>
                  </div>
                  <p className="text-xl font-bold">
                    {loading ? "—" : stat.isCurrency ? formatPrice(value) : (stat.key === "average_rating" ? value.toFixed(1) : value.toLocaleString())}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>

      {/* Charts placeholder */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="glass-card border-0">
          <CardHeader>
            <CardTitle className="text-base">Sales Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <TrendingUp className="h-12 w-12 mx-auto mb-2 opacity-20" />
                <p className="text-sm">Connect Supabase to see live charts</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
