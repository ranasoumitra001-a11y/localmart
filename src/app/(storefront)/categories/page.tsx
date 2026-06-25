"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { CATEGORY_ICONS } from "@/lib/constants"

const categories = [
  { name: "Electronics", slug: "electronics", icon: "📱", description: "Smartphones, laptops, gadgets and more", color: "from-blue-500/20 to-cyan-500/20" },
  { name: "Fashion", slug: "fashion", icon: "👗", description: "Clothing, footwear, and accessories", color: "from-pink-500/20 to-rose-500/20" },
  { name: "Home & Kitchen", slug: "home-kitchen", icon: "🏠", description: "Furniture, appliances, and kitchen essentials", color: "from-amber-500/20 to-orange-500/20" },
  { name: "Grocery", slug: "grocery", icon: "🥑", description: "Fresh produce, packaged foods, and beverages", color: "from-green-500/20 to-emerald-500/20" },
  { name: "Beauty & Health", slug: "beauty-health", icon: "💄", description: "Skincare, makeup, and health products", color: "from-purple-500/20 to-fuchsia-500/20" },
  { name: "Sports & Outdoors", slug: "sports-outdoors", icon: "⚽", description: "Fitness equipment and outdoor gear", color: "from-red-500/20 to-orange-500/20" },
  { name: "Books & Stationery", slug: "books-stationery", icon: "📚", description: "Books, notebooks, and office supplies", color: "from-indigo-500/20 to-blue-500/20" },
  { name: "Toys & Games", slug: "toys-games", icon: "🎮", description: "Kids toys, board games, and puzzles", color: "from-violet-500/20 to-purple-500/20" },
  { name: "Automotive", slug: "automotive", icon: "🚗", description: "Car accessories and motorcycle parts", color: "from-slate-500/20 to-gray-500/20" },
  { name: "Pet Supplies", slug: "pet-supplies", icon: "🐾", description: "Food, toys, and accessories for pets", color: "from-amber-500/20 to-yellow-500/20" },
]

export default function CategoriesPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-2">Shop by Category</h1>
      <p className="text-muted-foreground mb-8">Browse products across all categories</p>
      <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {categories.map((cat, i) => (
          <motion.div
            key={cat.slug}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Link href={`/products?category=${cat.slug}`} className="block glass-card rounded-2xl p-6 hover-lift group">
              <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${cat.color} flex items-center justify-center text-3xl mb-4 group-hover:scale-110 transition-transform`}>
                {cat.icon}
              </div>
              <h3 className="font-semibold mb-1">{cat.name}</h3>
              <p className="text-sm text-muted-foreground">{cat.description}</p>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
