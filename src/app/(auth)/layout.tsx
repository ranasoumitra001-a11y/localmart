import type { Metadata } from "next"
import { Store } from "lucide-react"
import Link from "next/link"
import { APP_NAME } from "@/lib/constants"

export const metadata: Metadata = {
  title: "Sign In",
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex">
      {/* Left Panel — Brand */}
      <div className="hidden lg:flex lg:w-1/2 gradient-hero relative overflow-hidden">
        <div className="absolute inset-0 bg-black/20" />
        {/* Decorative circles */}
        <div className="absolute -top-20 -left-20 w-80 h-80 rounded-full bg-white/5" />
        <div className="absolute -bottom-40 -right-20 w-[500px] h-[500px] rounded-full bg-white/5" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full bg-white/5" />
        
        <div className="relative z-10 flex flex-col items-center justify-center w-full text-white p-12">
          <div className="h-16 w-16 rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center mb-6 shadow-2xl">
            <Store className="h-8 w-8" />
          </div>
          <h1 className="text-4xl font-bold mb-3">{APP_NAME}</h1>
          <p className="text-lg text-white/80 text-center max-w-md">
            Your neighborhood marketplace — fresh products delivered fast from local sellers near you.
          </p>
          <div className="mt-12 grid grid-cols-3 gap-6 text-center">
            {[
              { value: "10K+", label: "Products" },
              { value: "500+", label: "Sellers" },
              { value: "50K+", label: "Customers" },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-sm text-white/60">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel — Auth Form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-background">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <Link href="/" className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <div className="h-10 w-10 rounded-xl gradient-primary flex items-center justify-center shadow-lg">
              <Store className="h-5 w-5 text-white" />
            </div>
            <span className="text-2xl font-bold text-gradient">{APP_NAME}</span>
          </Link>
          {children}
        </div>
      </div>
    </div>
  )
}
