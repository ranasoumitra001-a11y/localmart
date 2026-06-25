import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { parse } from "json2csv"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
const supabase = createClient(supabaseUrl, supabaseServiceKey)

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get("type")
    const format = searchParams.get("format") || "csv"

    if (!type) {
      return NextResponse.json({ error: "Export type is required" }, { status: 400 })
    }

    let data: any[] | null = []
    let filename = `${type}_export_${new Date().toISOString().split('T')[0]}`

    switch (type) {
      case "users":
        const { data: users } = await supabase.from("profiles").select("*")
        data = users
        break
      case "orders":
        const { data: orders } = await supabase.from("orders").select("*, profiles!orders_customer_id_fkey(full_name), profiles!orders_seller_id_fkey(full_name)")
        data = orders?.map((o: any) => ({
          ...o,
          customer_name: o.profiles_customer_id_fkey?.full_name,
          seller_name: o.profiles_seller_id_fkey?.full_name,
          profiles: undefined // clean up nested objects
        })) || null
        break
      case "products":
        const { data: products } = await supabase.from("products").select("*, categories(name), profiles!products_seller_id_fkey(full_name)")
        data = products?.map((p: any) => ({
          ...p,
          category_name: p.categories?.name,
          seller_name: p.profiles?.full_name,
          categories: undefined,
          profiles: undefined
        })) || null
        break
      default:
        return NextResponse.json({ error: "Invalid export type" }, { status: 400 })
    }

    if (!data || data.length === 0) {
      return NextResponse.json({ error: "No data found to export" }, { status: 404 })
    }

    if (format === "csv") {
      const csv = parse(data)
      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="${filename}.csv"`
        }
      })
    }

    // Default to JSON if not CSV
    return NextResponse.json(data, {
      headers: {
        "Content-Disposition": `attachment; filename="${filename}.json"`
      }
    })

  } catch (error: any) {
    console.error("Export error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
