"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import {
  ArrowRight,
  Zap,
  ShieldCheck,
  Truck,
  Store,
  TrendingUp,
  Sparkles,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { SearchBar } from "@/components/shared/search-bar"
import { CATEGORY_ICONS } from "@/lib/constants"

const categories = [
  { name: "Electronics", slug: "electronics", icon: "📱", color: "from-blue-500/20 to-cyan-500/20" },
  { name: "Fashion", slug: "fashion", icon: "👗", color: "from-pink-500/20 to-rose-500/20" },
  { name: "Home & Kitchen", slug: "home-kitchen", icon: "🏠", color: "from-amber-500/20 to-orange-500/20" },
  { name: "Grocery", slug: "grocery", icon: "🥑", color: "from-green-500/20 to-emerald-500/20" },
  { name: "Beauty & Health", slug: "beauty-health", icon: "💄", color: "from-purple-500/20 to-fuchsia-500/20" },
  { name: "Sports", slug: "sports-outdoors", icon: "⚽", color: "from-red-500/20 to-orange-500/20" },
  { name: "Books", slug: "books-stationery", icon: "📚", color: "from-indigo-500/20 to-blue-500/20" },
  { name: "Toys & Games", slug: "toys-games", icon: "🎮", color: "from-violet-500/20 to-purple-500/20" },
]

const features = [
  {
    icon: Zap,
    title: "Lightning Fast",
    description: "Get your orders delivered in minutes from local sellers near you",
    color: "text-amber-500 bg-amber-500/10",
  },
  {
    icon: ShieldCheck,
    title: "100% Secure",
    description: "Bank-grade security for all your transactions and personal data",
    color: "text-emerald-500 bg-emerald-500/10",
  },
  {
    icon: Truck,
    title: "Free Delivery",
    description: "Free delivery on all orders above ₹299. No hidden charges",
    color: "text-blue-500 bg-blue-500/10",
  },
  {
    icon: Store,
    title: "Local Sellers",
    description: "Support your neighborhood sellers and get the freshest products",
    color: "text-purple-500 bg-purple-500/10",
  },
]

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden z-0">
        <div className="absolute inset-0 gradient-mesh pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background pointer-events-none" />
        
        <div className="relative container mx-auto px-4 pt-16 pb-24 md:pt-24 md:pb-32">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-3xl mx-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-6 bg-primary/10 border border-primary/20 text-primary text-sm font-medium"
            >
              <Sparkles className="h-4 w-4" />
              <span>Your neighborhood marketplace</span>
            </motion.div>
            
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
              Everything you need,{" "}
              <span className="text-gradient">delivered fast</span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Shop from thousands of local sellers. Get groceries, electronics, fashion, and more delivered
              to your doorstep in minutes.
            </p>

            <SearchBar variant="hero" />

            <div className="flex items-center justify-center gap-6 mt-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <TrendingUp className="h-4 w-4 text-emerald-500" />
                <span>50K+ Products</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Store className="h-4 w-4 text-primary" />
                <span>500+ Sellers</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Zap className="h-4 w-4 text-amber-500" />
                <span>10 Min Delivery</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="container mx-auto px-4 -mt-8 relative z-[1]">
        <div className="glass-card rounded-2xl p-6 md:p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold">Shop by Category</h2>
              <p className="text-sm text-muted-foreground">Find exactly what you&apos;re looking for</p>
            </div>
            <Button variant="ghost" size="sm" asChild className="rounded-full">
              <Link href="/categories">
                View All <ArrowRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </div>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-3 md:gap-4">
            {categories.map((cat, i) => (
              <motion.div
                key={cat.slug}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  href={`/products?category=${cat.slug}`}
                  className="flex flex-col items-center gap-2 p-3 rounded-2xl hover:bg-muted transition-all group"
                >
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${cat.color} flex items-center justify-center text-2xl group-hover:scale-110 transition-transform shadow-sm`}>
                    {cat.icon}
                  </div>
                  <span className="text-xs font-medium text-center leading-tight">{cat.name}</span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-3">Why Choose LocalMart?</h2>
          <p className="text-muted-foreground max-w-lg mx-auto">
            We&apos;re building the future of local commerce — connecting you with the best sellers in your neighborhood.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card rounded-2xl p-6 hover-lift"
            >
              <div className={`h-12 w-12 rounded-xl ${feature.color} flex items-center justify-center mb-4`}>
                <feature.icon className="h-6 w-6" />
              </div>
              <h3 className="font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 pb-16 md:pb-24">
        <div className="gradient-hero rounded-3xl p-8 md:p-12 text-white text-center relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-60 h-60 rounded-full bg-white/10 pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-40 h-40 rounded-full bg-white/10 pointer-events-none" />
          <div className="relative z-10">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">Start Selling on LocalMart</h2>
            <p className="text-white/80 max-w-lg mx-auto mb-6">
              Join thousands of sellers already growing their business. No setup fee, easy onboarding, and reach customers in your area.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button
                size="lg"
                className="bg-white text-primary hover:bg-white/90 font-semibold rounded-full px-8 shadow-xl"
                asChild
              >
                <Link href="/register?role=seller">
                  Become a Seller <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/30 text-white hover:bg-white/10 rounded-full px-8"
                asChild
              >
                <Link href="/products">Browse Products</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
