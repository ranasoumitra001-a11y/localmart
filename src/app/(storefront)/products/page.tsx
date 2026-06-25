"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { motion } from "framer-motion"
import { SlidersHorizontal, Grid3X3, List, X, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Separator } from "@/components/ui/separator"
import { ProductCard } from "@/components/shared/product-card"
import { createClient } from "@/lib/supabase/client"
import { SORT_OPTIONS, RATING_OPTIONS } from "@/lib/constants"
import type { Product, Category } from "@/types"

export default function ProductsPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading products...</p>
      </div>
    }>
      <ProductsPageContent />
    </Suspense>
  )
}

function ProductsPageContent() {
  const searchParams = useSearchParams()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [sortBy, setSortBy] = useState(searchParams.get("sortBy") || "latest")
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "")
  const [priceRange, setPriceRange] = useState({ min: "", max: "" })
  const [minRating, setMinRating] = useState<number | null>(null)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [hasMore, setHasMore] = useState(true)

  const supabase = createClient()

  // Fetch categories
  useEffect(() => {
    async function fetchCategories() {
      const { data } = await supabase.from("categories").select("*").eq("status", "active").order("sort_order")
      if (data) setCategories(data)
    }
    fetchCategories()
  }, [])

  // Fetch products
  useEffect(() => {
    async function fetchProducts() {
      setLoading(true)
      try {
        let query = supabase
          .from("products")
          .select("*, categories(name, slug), profiles!products_seller_id_fkey(full_name, is_verified)", { count: "exact" })
          .eq("status", "active")

        if (selectedCategory) {
          const { data: cat } = (await supabase.from("categories").select("id").eq("slug", selectedCategory).single()) as any
          if (cat) query = query.eq("category_id", cat.id)
        }

        if (priceRange.min) query = query.gte("price", Number(priceRange.min))
        if (priceRange.max) query = query.lte("price", Number(priceRange.max))
        if (minRating) query = query.gte("rating", minRating)

        switch (sortBy) {
          case "price_asc": query = query.order("price", { ascending: true }); break
          case "price_desc": query = query.order("price", { ascending: false }); break
          case "popular": query = query.order("review_count", { ascending: false }); break
          case "rating": query = query.order("rating", { ascending: false }); break
          default: query = query.order("created_at", { ascending: false }); break
        }

        query = query.range((page - 1) * 20, page * 20 - 1)

        const { data, count } = await query

        if (data) {
          const mapped = data.map((p: Record<string, unknown>) => ({
            ...p,
            category_name: (p.categories as Record<string, unknown>)?.name,
            category_slug: (p.categories as Record<string, unknown>)?.slug,
            seller_name: (p.profiles as Record<string, unknown>)?.full_name,
            seller_verified: (p.profiles as Record<string, unknown>)?.is_verified,
          })) as Product[]

          if (page === 1) {
            setProducts(mapped)
          } else {
            setProducts(prev => [...prev, ...mapped])
          }
          setTotal(count || 0)
          setHasMore(mapped.length === 20)
        }
      } catch (error) {
        console.error("Error fetching products:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchProducts()
  }, [sortBy, selectedCategory, priceRange.min, priceRange.max, minRating, page])

  const clearFilters = () => {
    setSelectedCategory("")
    setPriceRange({ min: "", max: "" })
    setMinRating(null)
    setPage(1)
  }

  const activeFilters = [
    selectedCategory && `Category: ${selectedCategory}`,
    priceRange.min && `Min: ₹${priceRange.min}`,
    priceRange.max && `Max: ₹${priceRange.max}`,
    minRating && `${minRating}★+`,
  ].filter(Boolean)

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Categories */}
      <div>
        <h4 className="font-semibold mb-3 text-sm">Categories</h4>
        <div className="space-y-2">
          {categories.map((cat) => (
            <label key={cat.id} className="flex items-center gap-2 cursor-pointer">
              <Checkbox
                checked={selectedCategory === cat.slug}
                onCheckedChange={(checked) => {
                  setSelectedCategory(checked ? cat.slug : "")
                  setPage(1)
                }}
              />
              <span className="text-sm">{cat.name}</span>
            </label>
          ))}
        </div>
      </div>

      <Separator />

      {/* Price Range */}
      <div>
        <h4 className="font-semibold mb-3 text-sm">Price Range</h4>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            placeholder="Min"
            value={priceRange.min}
            onChange={(e) => { setPriceRange(p => ({ ...p, min: e.target.value })); setPage(1) }}
            className="h-9"
          />
          <span className="text-muted-foreground">—</span>
          <Input
            type="number"
            placeholder="Max"
            value={priceRange.max}
            onChange={(e) => { setPriceRange(p => ({ ...p, max: e.target.value })); setPage(1) }}
            className="h-9"
          />
        </div>
      </div>

      <Separator />

      {/* Rating */}
      <div>
        <h4 className="font-semibold mb-3 text-sm">Rating</h4>
        <div className="space-y-2">
          {RATING_OPTIONS.map((opt) => (
            <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
              <Checkbox
                checked={minRating === opt.value}
                onCheckedChange={(checked) => { setMinRating(checked ? opt.value : null); setPage(1) }}
              />
              <span className="text-sm">{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      {activeFilters.length > 0 && (
        <>
          <Separator />
          <Button variant="outline" size="sm" onClick={clearFilters} className="w-full rounded-xl">
            Clear All Filters
          </Button>
        </>
      )}
    </div>
  )

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">All Products</h1>
          <p className="text-sm text-muted-foreground">{total} products found</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={sortBy} onValueChange={(v) => { if (v) setSortBy(v); setPage(1) }}>
            <SelectTrigger className="w-[160px] h-9 rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="hidden md:flex items-center border rounded-xl overflow-hidden">
            <Button variant={viewMode === "grid" ? "default" : "ghost"} size="icon" className="h-9 w-9 rounded-none" onClick={() => setViewMode("grid")}>
              <Grid3X3 className="h-4 w-4" />
            </Button>
            <Button variant={viewMode === "list" ? "default" : "ghost"} size="icon" className="h-9 w-9 rounded-none" onClick={() => setViewMode("list")}>
              <List className="h-4 w-4" />
            </Button>
          </div>

          {/* Mobile filter */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="md:hidden rounded-xl h-9 w-9">
                <SlidersHorizontal className="h-4 w-4" />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Filters</SheetTitle>
              </SheetHeader>
              <div className="mt-6">
                <FilterContent />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Active Filters */}
      {activeFilters.length > 0 && (
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          {activeFilters.map((filter) => (
            <Badge key={filter as string} variant="secondary" className="rounded-full px-3 py-1 text-xs">
              {filter as string}
            </Badge>
          ))}
          <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs text-destructive h-7">
            <X className="h-3 w-3 mr-1" /> Clear all
          </Button>
        </div>
      )}

      <div className="flex gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden md:block w-[240px] shrink-0">
          <div className="sticky top-20">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4" /> Filters
            </h3>
            <FilterContent />
          </div>
        </aside>

        {/* Products Grid */}
        <div className="flex-1">
          {loading && page === 1 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="rounded-2xl overflow-hidden">
                  <Skeleton className="aspect-square" />
                  <div className="p-4 space-y-2">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-5 w-20" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-lg font-semibold mb-2">No products found</p>
              <p className="text-muted-foreground text-sm">Try adjusting your filters or search terms</p>
              <Button variant="outline" className="mt-4 rounded-xl" onClick={clearFilters}>
                Clear Filters
              </Button>
            </div>
          ) : (
            <>
              <div className={viewMode === "grid" ? "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4" : "space-y-4"}>
                {products.map((product, i) => (
                  <ProductCard key={product.id} product={product} index={i} />
                ))}
              </div>
              {hasMore && (
                <div className="text-center mt-8">
                  <Button
                    variant="outline"
                    className="rounded-full px-8"
                    onClick={() => setPage(p => p + 1)}
                    disabled={loading}
                  >
                    {loading ? "Loading..." : "Load More"}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
