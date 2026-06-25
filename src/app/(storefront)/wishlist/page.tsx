"use client"

import { Heart } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function WishlistPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">My Wishlist</h1>
      <div className="text-center py-16">
        <Heart className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
        <h2 className="text-xl font-bold mb-2">Your wishlist is empty</h2>
        <p className="text-muted-foreground mb-6">Save items you love for later!</p>
        <Button asChild className="rounded-full gradient-primary text-white">
          <Link href="/products">Browse Products</Link>
        </Button>
      </div>
    </div>
  )
}
