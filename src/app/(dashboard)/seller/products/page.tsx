"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Search, Plus, MoreHorizontal, Edit, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { createClient } from "@/lib/supabase/client"
import { formatPrice } from "@/lib/utils"
import { useAuth } from "@/components/providers/auth-provider"
import type { Product } from "@/types"

export default function SellerProductsPage() {
  const { user } = useAuth()
  const [products, setProducts] = useState<Product[]>([])
  const [search, setSearch] = useState("")
  const supabase = createClient()

  useEffect(() => {
    async function fetch() {
      if (!user) return
      let query = supabase.from("products").select("*, categories(name)").eq("seller_id", user.id).order("created_at", { ascending: false })
      if (search) query = query.ilike("product_name", `%${search}%`)
      const { data } = await query
      if (data) setProducts(data.map((p: any) => ({ ...p, category_name: p.categories?.name })) as Product[])
    }
    fetch()
  }, [user, search])

  const deleteProduct = async (id: string) => {
    const { error } = await supabase.from("products").delete().eq("id", id)
    if (error) { toast.error("Failed to delete product"); return }
    setProducts(products.filter(p => p.id !== id))
    toast.success("Product deleted successfully")
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Products</h1>
        <Button className="rounded-xl gradient-primary text-white" asChild>
          <Link href="/seller/products/add"><Plus className="h-4 w-4 mr-2" /> Add Product</Link>
        </Button>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 rounded-xl" />
        </div>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No products found</TableCell></TableRow>
            ) : (
              products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">{product.product_name}</TableCell>
                  <TableCell className="text-muted-foreground">{product.category_name}</TableCell>
                  <TableCell>{formatPrice(product.price)}</TableCell>
                  <TableCell>{product.quantity}</TableCell>
                  <TableCell><Badge variant={product.status === "active" ? "default" : "secondary"} className="text-xs capitalize">{product.status}</Badge></TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild><Link href={`/seller/products/${product.id}/edit`}><Edit className="h-4 w-4 mr-2" /> Edit</Link></DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => deleteProduct(product.id)}><Trash2 className="h-4 w-4 mr-2" /> Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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
