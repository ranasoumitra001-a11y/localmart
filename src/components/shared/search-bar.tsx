"use client"

import { Search, SlidersHorizontal, X } from "lucide-react"
import { useState, useCallback, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { SEARCH_DEBOUNCE_MS } from "@/lib/constants"

interface SearchBarProps {
  placeholder?: string
  className?: string
  onFilterClick?: () => void
  showFilter?: boolean
  variant?: "default" | "hero"
}

function SearchBarFallback({ variant }: { variant?: "default" | "hero" }) {
  return (
    <div
      className={cn(
        "relative flex items-center rounded-full border bg-secondary/50 border-border",
        variant === "hero" ? "h-14 px-6 max-w-2xl mx-auto" : "h-10 px-4 w-full"
      )}
    >
      <Search className={cn("shrink-0 text-muted-foreground", variant === "hero" ? "h-5 w-5" : "h-4 w-4")} />
      <div className={cn("flex-1 ml-2 text-muted-foreground/60 select-none", variant === "hero" ? "text-base ml-3" : "text-sm ml-2")}>
        Search products, categories, sellers...
      </div>
    </div>
  )
}

export function SearchBar(props: SearchBarProps) {
  return (
    <Suspense fallback={<SearchBarFallback variant={props.variant} />}>
      <SearchBarContent {...props} />
    </Suspense>
  )
}

function SearchBarContent({
  placeholder = "Search products, categories, sellers...",
  className,
  onFilterClick,
  showFilter = false,
  variant = "default",
}: SearchBarProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [query, setQuery] = useState(searchParams.get("q") || "")
  const [focused, setFocused] = useState(false)

  const handleSearch = useCallback(() => {
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`)
    }
  }, [query, router])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch()
    }
  }

  const clearSearch = () => {
    setQuery("")
  }

  return (
    <div
      className={cn(
        "relative flex items-center gap-2 transition-all",
        variant === "hero" && "max-w-2xl mx-auto",
        className
      )}
    >
      <div
        className={cn(
          "relative flex-1 flex items-center rounded-full border transition-all",
          variant === "hero"
            ? "bg-white/90 dark:bg-white/10 backdrop-blur-xl shadow-xl border-white/20 h-14 px-6"
            : "bg-secondary/50 border-border h-10 px-4",
          focused && "ring-2 ring-primary/30 border-primary/50"
        )}
      >
        <Search className={cn(
          "shrink-0 text-muted-foreground",
          variant === "hero" ? "h-5 w-5" : "h-4 w-4"
        )} />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          className={cn(
            "flex-1 bg-transparent border-none outline-none placeholder:text-muted-foreground/60 text-foreground",
            variant === "hero" ? "text-base ml-3" : "text-sm ml-2"
          )}
        />
        {query && (
          <button onClick={clearSearch} className="p-1 hover:bg-muted rounded-full transition-colors">
            <X className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        )}
        {variant === "hero" && (
          <Button
            onClick={handleSearch}
            className="absolute right-2 rounded-full h-10 px-6 gradient-primary text-white font-medium shadow-lg"
          >
            Search
          </Button>
        )}
      </div>

      {showFilter && (
        <Button
          variant="outline"
          size="icon"
          onClick={onFilterClick}
          className="rounded-full shrink-0"
        >
          <SlidersHorizontal className="h-4 w-4" />
        </Button>
      )}
    </div>
  )
}
