"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { MapPin, CreditCard, Loader2, ShieldCheck } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { useAuth } from "@/components/providers/auth-provider"
import { formatPrice } from "@/lib/utils"
import { RAZORPAY_KEY_ID } from "@/lib/constants"

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open: () => void }
  }
}

export default function CheckoutPage() {
  const router = useRouter()
  const { user, profile } = useAuth()
  const [loading, setLoading] = useState(false)
  const [address, setAddress] = useState(profile?.address || "")

  const handlePayment = async () => {
    if (!address.trim()) {
      toast.error("Please enter a delivery address")
      return
    }

    setLoading(true)
    try {
      // Load Razorpay script
      if (!window.Razorpay) {
        const script = document.createElement("script")
        script.src = "https://checkout.razorpay.com/v1/checkout.js"
        script.async = true
        document.body.appendChild(script)
        await new Promise((resolve) => { script.onload = resolve })
      }

      // Create order on server
      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: 999, receipt: `order_${Date.now()}` }),
      })
      const { orderId } = await res.json()

      // Open Razorpay checkout
      const options = {
        key: RAZORPAY_KEY_ID,
        amount: 999 * 100,
        currency: "INR",
        name: "LocalMart",
        description: "Order Payment",
        order_id: orderId,
        prefill: {
          name: profile?.full_name,
          email: profile?.email,
          contact: profile?.phone ? `+91${profile.phone}` : "",
        },
        theme: { color: "#7c3aed" },
        handler: async (response: Record<string, string>) => {
          // Verify payment
          await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          })
          toast.success("Payment successful! Order placed.")
          router.push("/orders")
        },
      }

      const rzp = new window.Razorpay(options)
      rzp.open()
    } catch (error) {
      toast.error("Payment failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-2xl font-bold mb-6">Checkout</h1>

      <div className="space-y-6">
        {/* Delivery Address */}
        <div className="glass-card rounded-2xl p-6">
          <h3 className="font-semibold flex items-center gap-2 mb-4">
            <MapPin className="h-5 w-5 text-primary" /> Delivery Address
          </h3>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Full Name</Label>
                <Input value={profile?.full_name || ""} disabled className="rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input value={profile?.phone ? `+91 ${profile.phone}` : ""} disabled className="rounded-xl" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Address *</Label>
              <Textarea
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter your full delivery address"
                className="rounded-xl min-h-[100px]"
              />
            </div>
          </div>
        </div>

        {/* Payment Method */}
        <div className="glass-card rounded-2xl p-6">
          <h3 className="font-semibold flex items-center gap-2 mb-4">
            <CreditCard className="h-5 w-5 text-primary" /> Payment Method
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            Pay securely via Razorpay — UPI, Credit/Debit Card, Net Banking, Wallets
          </p>
          <div className="flex items-center gap-2">
            {["UPI", "VISA", "MC", "RuPay", "Net Banking"].map((m) => (
              <span key={m} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-muted">{m}</span>
            ))}
          </div>
        </div>

        {/* Order Summary */}
        <div className="glass-card rounded-2xl p-6">
          <h3 className="font-semibold mb-4">Order Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatPrice(999)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span className="text-emerald-600 font-medium">FREE</span></div>
          </div>
          <Separator className="my-3" />
          <div className="flex justify-between font-bold text-lg">
            <span>Total</span>
            <span>{formatPrice(999)}</span>
          </div>
        </div>

        {/* Place Order */}
        <Button
          className="w-full h-14 rounded-2xl gradient-primary text-white font-bold text-lg shadow-xl"
          onClick={handlePayment}
          disabled={loading}
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <ShieldCheck className="h-5 w-5 mr-2" />}
          {loading ? "Processing..." : `Pay ${formatPrice(999)}`}
        </Button>

        <p className="text-xs text-center text-muted-foreground">
          By placing this order, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  )
}
