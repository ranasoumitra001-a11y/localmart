import { NextRequest, NextResponse } from "next/server"
import crypto from "crypto"
import { createClient } from "@supabase/supabase-js"

// Use service role for webhook processing
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get("x-razorpay-signature")

    if (!signature) {
      return NextResponse.json({ error: "Missing signature" }, { status: 400 })
    }

    // Verify webhook signature
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "")
      .update(body)
      .digest("hex")

    if (expectedSignature !== signature) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
    }

    const event = JSON.parse(body)

    switch (event.event) {
      case "payment.captured": {
        const payment = event.payload.payment.entity
        await supabaseAdmin
          .from("orders")
          .update({
            payment_status: "paid",
            order_status: "confirmed",
            razorpay_payment_id: payment.id,
          })
          .eq("razorpay_order_id", payment.order_id)
        break
      }
      case "payment.failed": {
        const payment = event.payload.payment.entity
        await supabaseAdmin
          .from("orders")
          .update({ payment_status: "failed" })
          .eq("razorpay_order_id", payment.order_id)
        break
      }
      case "refund.processed": {
        const refund = event.payload.refund.entity
        await supabaseAdmin
          .from("orders")
          .update({
            payment_status: "refunded",
            order_status: "refunded",
          })
          .eq("razorpay_payment_id", refund.payment_id)
        break
      }
    }

    return NextResponse.json({ status: "ok" })
  } catch (error) {
    console.error("Webhook error:", error)
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 })
  }
}
