import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const query = searchParams.get("q") || ""
  const category = searchParams.get("category") || null
  const minPrice = searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : null
  const maxPrice = searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : null
  const minRating = searchParams.get("minRating") ? Number(searchParams.get("minRating")) : null
  const sortBy = searchParams.get("sortBy") || "latest"
  const page = Number(searchParams.get("page")) || 1
  const pageSize = Number(searchParams.get("pageSize")) || 20

  try {
    const supabase = await createClient()
    const { data, error } = await (supabase as any).rpc("search_products", {
      search_query: query,
      category_slug: category,
      min_price: minPrice,
      max_price: maxPrice,
      min_rating: minRating,
      sort_by: sortBy,
      page_number: page,
      page_size: pageSize,
    })

    if (error) throw error

    return NextResponse.json(data)
  } catch (error) {
    console.error("Search error:", error)
    return NextResponse.json({ products: [], total: 0 }, { status: 500 })
  }
}
