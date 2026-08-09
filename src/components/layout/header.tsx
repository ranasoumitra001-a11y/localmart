"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
  ShoppingCart,
  Heart,
  User,
  Menu,
  X,
  LogOut,
  Package,
  Settings,
  LayoutDashboard,
  Bell,
  ChevronDown,
  Store,
  MapPin,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { SearchBar } from "@/components/shared/search-bar"
import { ThemeToggle } from "@/components/shared/theme-toggle"
import { useAuth } from "@/components/providers/auth-provider"
import { getInitials } from "@/lib/utils"
import { APP_NAME } from "@/lib/constants"

export function Header() {
  const { user, profile, signOut, loading } = useAuth()
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Don't show storefront header on dashboard pages
  if (pathname.startsWith("/admin") || pathname.startsWith("/seller")) {
    return null
  }

  return (
    <header className="sticky top-0 z-50 w-full isolate">
      <div className="glass border-b">
        <div className="container mx-auto px-4">
          {/* Top Bar */}
          <div className="flex items-center justify-between h-16 gap-4">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 shrink-0">
              <div className="h-9 w-9 rounded-xl gradient-primary flex items-center justify-center shadow-lg">
                <Store className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gradient hidden sm:inline">
                {APP_NAME}
              </span>
            </Link>

            {/* Search (Desktop) */}
            <div className="flex-1 max-w-xl hidden md:block">
              <SearchBar />
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1.5">
              <ThemeToggle />

              {/* Notifications */}
              {user && (
                <Button variant="ghost" size="icon" className="relative rounded-full" asChild>
                  <Link href="/notifications">
                    <Bell className="h-4.5 w-4.5" />
                    <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-destructive text-[10px] font-bold text-white flex items-center justify-center">
                      3
                    </span>
                  </Link>
                </Button>
              )}

              {/* Wishlist */}
              <Button variant="ghost" size="icon" className="rounded-full hidden sm:flex" asChild>
                <Link href="/wishlist">
                  <Heart className="h-4.5 w-4.5" />
                </Link>
              </Button>

              {/* Cart */}
              <Button variant="ghost" size="icon" className="relative rounded-full" asChild>
                <Link href="/cart">
                  <ShoppingCart className="h-4.5 w-4.5" />
                  <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-primary text-[10px] font-bold text-primary-foreground flex items-center justify-center">
                    0
                  </span>
                </Link>
              </Button>

              {/* User Menu */}
              {loading ? (
                <div className="h-8 w-8 rounded-full bg-muted animate-pulse" />
              ) : user && profile ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="rounded-full gap-2 pl-2 pr-3 h-9">
                      <Avatar className="h-7 w-7">
                        <AvatarImage src={profile.avatar_url || undefined} />
                        <AvatarFallback className="text-[10px] font-bold gradient-primary text-white">
                          {getInitials(profile.full_name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium hidden lg:inline max-w-[100px] truncate">
                        {profile.full_name.split(" ")[0]}
                      </span>
                      <ChevronDown className="h-3.5 w-3.5 text-muted-foreground hidden lg:inline" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <div className="px-3 py-2">
                      <p className="text-sm font-semibold">{profile.full_name}</p>
                      <p className="text-xs text-muted-foreground">{profile.email}</p>
                      <Badge variant="outline" className="mt-1 text-[10px] capitalize">
                        {profile.role}
                      </Badge>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/account" className="flex items-center gap-2">
                        <User className="h-4 w-4" /> My Account
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/orders" className="flex items-center gap-2">
                        <Package className="h-4 w-4" /> My Orders
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/wishlist" className="flex items-center gap-2">
                        <Heart className="h-4 w-4" /> Wishlist
                      </Link>
                    </DropdownMenuItem>
                    {(profile.role === "seller" || profile.role === "admin") && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                          <Link
                            href={profile.role === "admin" ? "/admin" : "/seller"}
                            className="flex items-center gap-2"
                          >
                            <LayoutDashboard className="h-4 w-4" /> Dashboard
                          </Link>
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={signOut} className="text-destructive flex items-center gap-2">
                      <LogOut className="h-4 w-4" /> Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" asChild className="rounded-full">
                    <Link href="/login">Sign In</Link>
                  </Button>
                  <Button size="sm" asChild className="rounded-full gradient-primary text-white shadow-lg hidden sm:flex">
                    <Link href="/register">Get Started</Link>
                  </Button>
                </div>
              )}

              {/* Mobile Menu Toggle */}
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden rounded-full"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>

          {/* Mobile Search */}
          <div className="pb-3 md:hidden">
            <SearchBar />
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-b bg-background"
          >
            <nav className="container mx-auto px-4 py-4 space-y-1">
              {[
                { href: "/", label: "Home" },
                { href: "/categories", label: "Categories" },
                { href: "/products", label: "All Products" },
                { href: "/wishlist", label: "Wishlist" },
                { href: "/orders", label: "My Orders" },
                { href: "/account", label: "Account" },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    pathname === link.href
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
