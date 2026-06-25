"use client"

import { useState, useEffect } from "react"
import { Eye, Package } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { createClient } from "@/lib/supabase/client"
import { formatPrice, formatDate, getOrderStatusColor } from "@/lib/utils"
import { useAuth } from "@/components/providers/auth-provider"

export default function SellerOrdersPage() {
  const { user } = useAuth()
  const [orders, setOrders] = useState<any[]>([])
  const supabase = createClient()

  useEffect(() => {
    async function fetch() {
      if (!user) return
      const { data } = await supabase.from("orders").select("*, profiles!orders_customer_id_fkey(full_name)").eq("seller_id", user.id).order("created_at", { ascending: false })
      if (data) setOrders(data)
    }
    fetch()
  }, [user])

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Store Orders</h1>
      <div className="glass-card rounded-2xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Total</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No orders found</TableCell></TableRow>
            ) : (
              orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-mono text-xs">{order.order_number}</TableCell>
                  <TableCell className="font-medium">{order.profiles?.full_name}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(order.created_at)}</TableCell>
                  <TableCell><Badge variant="outline" className={`text-xs ${getOrderStatusColor(order.order_status)}`}>{order.order_status}</Badge></TableCell>
                  <TableCell className="font-semibold">{formatPrice(order.total_amount)}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="rounded-xl"><Eye className="h-4 w-4 mr-2" /> View</Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
