"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Eye, EyeOff, Loader2, Mail, Lock, User, Phone, MapPin, Calendar, Gift } from "lucide-react"
import { toast } from "sonner"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { createClient } from "@/lib/supabase/client"
import { customerRegisterSchema, sellerRegisterSchema } from "@/lib/validations/auth"
import { COUNTRY_CODE } from "@/lib/constants"

type Role = "customer" | "seller"

export default function RegisterPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [role, setRole] = useState<Role>("customer")

  // Pre-select role from URL param e.g. /register?role=seller
  useEffect(() => {
    const paramRole = searchParams.get("role")
    if (paramRole === "seller" || paramRole === "customer") {
      setRole(paramRole as Role)
    }
  }, [searchParams])
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    dob: "",
    address: "",
    password: "",
    confirm_password: "",
    referral_code: "",
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    // Auto-trim spaces for full_name
    const processedValue = name === "full_name" ? value.replace(/\s+/g, " ") : value
    setFormData({ ...formData, [name]: processedValue })
    setErrors({ ...errors, [name]: "" })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})

    // Validate based on role
    const schema = role === "customer" ? customerRegisterSchema : sellerRegisterSchema
    const result = schema.safeParse(formData)
    if (!result.success) {
      const fieldErrors: Record<string, string> = {}
      result.error.issues.forEach((err: any) => {
        if (err.path[0]) fieldErrors[err.path[0] as string] = err.message
      })
      setErrors(fieldErrors)
      return
    }

    setLoading(true)
    try {
      const supabase = createClient()
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            full_name: formData.full_name.trim(),
            role: role,
            phone: formData.phone,
            dob: formData.dob || null,
            address: formData.address || null,
          },
        },
      })

      if (error) {
        console.error("Supabase signUp error:", error, "message:", error.message, "status:", error.status)
        const msg = error.message || String(error) || "Registration failed. Please try again."
        toast.error(msg)
        return
      }

      // Check if user was actually created (email confirmation may be required)
      if (data?.user?.identities?.length === 0) {
        toast.error("An account with this email already exists.")
        return
      }

      toast.success("Account created! Please check your email to verify your account.")
      router.push("/login")
    } catch (err: unknown) {
      console.error("Registration error:", err)
      const message =
        err instanceof Error
          ? err.message
          : typeof err === "string"
            ? err
            : "Something went wrong. Please try again."
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Create an account</h2>
        <p className="text-muted-foreground mt-1">
          Join LocalMart and start shopping or selling today
        </p>
      </div>

      {/* Role Selector */}
      <Tabs value={role} onValueChange={(v) => { setRole(v as Role); setErrors({}) }}>
        <TabsList className="grid w-full grid-cols-2 h-11">
          <TabsTrigger value="customer" className="data-[state=active]:shadow-md font-medium">
            🛒 Customer
          </TabsTrigger>
          <TabsTrigger value="seller" className="data-[state=active]:shadow-md font-medium">
            🏪 Seller
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Full Name */}
        <div className="space-y-2">
          <Label htmlFor="full_name">Full Name</Label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="full_name"
              name="full_name"
              placeholder="John Doe"
              value={formData.full_name}
              onChange={handleChange}
              className="pl-10"
            />
          </div>
          {errors.full_name && <p className="text-xs text-destructive">{errors.full_name}</p>}
        </div>

        {/* Email */}
        <div className="space-y-2">
          <Label htmlFor="email">Email Address</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              className="pl-10"
            />
          </div>
          {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
        </div>

        {/* Phone */}
        <div className="space-y-2">
          <Label htmlFor="phone">Phone Number</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground font-medium">
              {COUNTRY_CODE}
            </span>
            <Input
              id="phone"
              name="phone"
              type="tel"
              placeholder="9876543210"
              value={formData.phone}
              onChange={handleChange}
              className="pl-14"
              maxLength={10}
            />
          </div>
          {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
        </div>

        {/* Seller-only fields */}
        <AnimatePresence>
          {role === "seller" && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-4 overflow-hidden"
            >
              {/* DOB */}
              <div className="space-y-2">
                <Label htmlFor="dob">Date of Birth</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="dob"
                    name="dob"
                    type="date"
                    value={formData.dob}
                    onChange={handleChange}
                    className="pl-10"
                  />
                </div>
                {errors.dob && <p className="text-xs text-destructive">{errors.dob}</p>}
              </div>

              {/* Address */}
              <div className="space-y-2">
                <Label htmlFor="address">Business Address</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Textarea
                    id="address"
                    name="address"
                    placeholder="Enter your business address"
                    value={formData.address}
                    onChange={handleChange}
                    className="pl-10 min-h-[80px]"
                  />
                </div>
                {errors.address && <p className="text-xs text-destructive">{errors.address}</p>}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Password */}
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Min 8 chars, uppercase, lowercase, number, special"
              value={formData.password}
              onChange={handleChange}
              className="pl-10 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
        </div>

        {/* Confirm Password */}
        <div className="space-y-2">
          <Label htmlFor="confirm_password">Confirm Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="confirm_password"
              name="confirm_password"
              type="password"
              placeholder="Re-enter your password"
              value={formData.confirm_password}
              onChange={handleChange}
              className="pl-10"
            />
          </div>
          {errors.confirm_password && <p className="text-xs text-destructive">{errors.confirm_password}</p>}
        </div>

        {/* Referral Code (customer only) */}
        {role === "customer" && (
          <div className="space-y-2">
            <Label htmlFor="referral_code">Referral Code (Optional)</Label>
            <div className="relative">
              <Gift className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="referral_code"
                name="referral_code"
                placeholder="Enter referral code"
                value={formData.referral_code}
                onChange={handleChange}
                className="pl-10"
              />
            </div>
          </div>
        )}

        {/* Submit */}
        <Button
          type="submit"
          className="w-full gradient-primary text-white font-semibold h-11 rounded-xl shadow-lg"
          disabled={loading}
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
          {loading ? "Creating Account..." : `Create ${role === "seller" ? "Seller" : ""} Account`}
        </Button>
      </form>

      <Separator />

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="text-primary font-semibold hover:underline">
          Sign In
        </Link>
      </p>
    </div>
  )
}
