"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Loader2, UploadCloud } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { createClient } from "@/lib/supabase/client"
import { useAuth } from "@/components/providers/auth-provider"
import { slugify } from "@/lib/utils"

export default function AddProductPage() {
  const router = useRouter()
  const { user } = useAuth()
  const [categories, setCategories] = useState<{id: string, name: string}[]>([])
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const [formData, setFormData] = useState({
    product_name: "",
    description: "",
    category_id: "",
    price: "",
    compare_at_price: "",
    quantity: "1",
    status: "active",
    image_url: ""
  })
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    async function fetch() {
      const { data } = await supabase.from("categories").select("id, name").eq("status", "active").order("name")
      if (data) setCategories(data)
    }
    fetch()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    setLoading(true)
    
    try {
      const { error } = await (supabase.from("products") as any).insert({
        seller_id: user.id,
        product_name: formData.product_name,
        slug: slugify(formData.product_name) + "-" + Date.now().toString().slice(-4),
        description: formData.description,
        category_id: formData.category_id,
        price: Number(formData.price),
        compare_at_price: formData.compare_at_price ? Number(formData.compare_at_price) : null,
        quantity: Number(formData.quantity),
        status: formData.status,
        image_url: formData.image_url || null
      })

      if (error) throw error
      toast.success("Product added successfully!")
      router.push("/seller/products")
    } catch (error: any) {
      toast.error(error.message || "Failed to add product")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Add New Product</h1>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <div className="space-y-2">
            <Label>Product Name *</Label>
            <Input required value={formData.product_name} onChange={e => setFormData(p => ({...p, product_name: e.target.value}))} className="rounded-xl" />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea value={formData.description} onChange={e => setFormData(p => ({...p, description: e.target.value}))} className="rounded-xl min-h-[120px]" />
          </div>
          <div className="space-y-2">
            <Label>Category *</Label>
            <Select required value={formData.category_id} onValueChange={v => { if (v) setFormData(p => ({...p, category_id: v})) }}>
              <SelectTrigger className="rounded-xl"><SelectValue placeholder="Select category" /></SelectTrigger>
              <SelectContent>
                {categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h3 className="font-semibold mb-2">Pricing & Inventory</h3>
            <div className="space-y-2">
              <Label>Price (₹) *</Label>
              <Input type="number" required min="0" step="0.01" value={formData.price} onChange={e => setFormData(p => ({...p, price: e.target.value}))} className="rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label>Compare at Price (₹)</Label>
              <Input type="number" min="0" step="0.01" value={formData.compare_at_price} onChange={e => setFormData(p => ({...p, compare_at_price: e.target.value}))} className="rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label>Stock Quantity *</Label>
              <Input type="number" required min="0" value={formData.quantity} onChange={e => setFormData(p => ({...p, quantity: e.target.value}))} className="rounded-xl" />
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h3 className="font-semibold mb-2">Image & Status</h3>
            <div className="border-2 border-dashed rounded-xl p-8 text-center bg-muted/30 relative">
              <input 
                type="file" 
                accept="image/*" 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={uploading}
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  setUploading(true)
                  try {
                    const fd = new FormData()
                    fd.append("file", file)
                    fd.append("bucket", "product-images")
                    const res = await fetch("/api/upload", { method: "POST", body: fd })
                    const data = await res.json()
                    if (data.url) {
                      setFormData(p => ({ ...p, image_url: data.url }))
                      toast.success("Image uploaded")
                    } else {
                      throw new Error(data.error)
                    }
                  } catch (err: any) {
                    toast.error("Upload failed: " + err.message)
                  } finally {
                    setUploading(false)
                  }
                }}
              />
              {formData.image_url ? (
                <div className="relative h-32 w-full">
                  <img src={formData.image_url} alt="Product" className="object-contain w-full h-full rounded-md" />
                </div>
              ) : (
                <>
                  <UploadCloud className={`h-8 w-8 mx-auto text-muted-foreground mb-2 ${uploading ? 'animate-bounce' : ''}`} />
                  <p className="text-sm font-medium">{uploading ? 'Uploading...' : 'Click or drag image to upload'}</p>
                </>
              )}
            </div>
            <div className="flex items-center justify-between pt-4">
              <div className="space-y-0.5">
                <Label>Active Status</Label>
                <p className="text-xs text-muted-foreground">Is this product visible?</p>
              </div>
              <Switch checked={formData.status === "active"} onCheckedChange={c => setFormData(p => ({...p, status: c ? "active" : "draft"}))} />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" className="rounded-xl" onClick={() => router.back()}>Cancel</Button>
          <Button type="submit" disabled={loading} className="rounded-xl gradient-primary text-white">
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null} Add Product
          </Button>
        </div>
      </form>
    </div>
  )
}
