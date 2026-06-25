"use client"

import { SearchBar } from "@/components/shared/search-bar"

export default function SearchPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Search Products</h1>
      <SearchBar variant="hero" />
      <div className="text-center py-16">
        <p className="text-muted-foreground">Enter a search term above to find products, categories, and sellers.</p>
      </div>
    </div>
  )
}
