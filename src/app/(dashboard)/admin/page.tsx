"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import {
  Users, Store, Package, ShoppingCart, IndianRupee,
  TrendingUp, ArrowUpRight, ArrowDownRight, BarChart3
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { createClient } from "@/lib/supabase/client"
import { formatPrice } from "@/lib/utils"
import type { DashboardStats } from "@/types"

const statCards = [
  { key: "total_users", label: "Total Users", icon: Users, color: "text-blue-500 bg-blue-500/10", trend: "+12%" },
  { key: "total_sellers", label: "Total Sellers", icon: Store, color: "text-purple-500 bg-purple-500/10", trend: "+8%" },
  { key: "total_products", label: "Total Products", icon: Package, color: "text-amber-500 bg-amber-500/10", trend: "+23%" },
  { key: "total_orders", label: "Total Orders", icon: ShoppingCart, color: "text-emerald-500 bg-emerald-500/10", trend: "+18%" },
  { key: "total_revenue", label: "Total Revenue", icon: IndianRupee, color: "text-pink-500 bg-pink-500/10", trend: "+32%", isCurrency: true },
  { key: "monthly_revenue", label: "Monthly Revenue", icon: TrendingUp, color: "text-indigo-500 bg-indigo-500/10", trend: "+15%", isCurrency: true },
  { key: "pending_orders", label: "Pending Orders", icon: BarChart3, color: "text-orange-500 bg-orange-500/10", trend: "-5%" },
  { key: "today_orders", label: "Today's Orders", icon: ShoppingCart, color: "text-teal-500 bg-teal-500/10", trend: "+7%" },
]

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchStats() {
      const supabase = createClient()
      const { data } = await supabase.rpc("get_dashboard_stats")
      if (data) setStats(data as unknown as DashboardStats)
      setLoading(false)
    }
    fetchStats()
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">Overview of your marketplace performance</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((stat, i) => {
          const value = stats ? (stats as unknown as Record<string, number>)[stat.key] : 0
          const isPositive = stat.trend.startsWith("+")
          return (
            <motion.div
              key={stat.key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="glass-card border-0 hover-lift">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className={`h-10 w-10 rounded-xl ${stat.color} flex items-center justify-center`}>
                      <stat.icon className="h-5 w-5" />
                    </div>
                    <Badge variant="outline" className={`text-[10px] ${isPositive ? "text-emerald-600 border-emerald-200" : "text-red-600 border-red-200"}`}>
                      {isPositive ? <ArrowUpRight className="h-3 w-3 mr-0.5" /> : <ArrowDownRight className="h-3 w-3 mr-0.5" />}
                      {stat.trend}
                    </Badge>
                  </div>
                  <p className="text-xl font-bold">
                    {loading ? "—" : stat.isCurrency ? formatPrice(value) : value?.toLocaleString()}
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
            <CardTitle className="text-base">Revenue Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <BarChart3 className="h-12 w-12 mx-auto mb-2 opacity-20" />
                <p className="text-sm">Connect Supabase to see live charts</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card border-0">
          <CardHeader>
            <CardTitle className="text-base">Orders Trend</CardTitle>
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
