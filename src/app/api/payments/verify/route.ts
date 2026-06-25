import { NextRequest, NextResponse } from "next/server"
import { verifyRazorpaySignature } from "@/lib/razorpay"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      order_id,
    } = await request.json()

    // Verify signature
    const isValid = verifyRazorpaySignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    )

    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid payment signature" },
        { status: 400 }
      )
    }

    // Update order in database
    const supabase = await createClient()
    const { error } = await (supabase
      .from("orders") as any)
      .update({
        payment_status: "paid",
        order_status: "confirmed",
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
      })
      .eq("id", order_id)

    if (error) {
      console.error("Order update error:", error)
      return NextResponse.json(
        { error: "Failed to update order" },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true, message: "Payment verified successfully" })
  } catch (error) {
    console.error("Payment verification error:", error)
    return NextResponse.json(
      { error: "Payment verification failed" },
      { status: 500 }
    )
  }
}
