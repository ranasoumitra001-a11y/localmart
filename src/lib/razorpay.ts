import Razorpay from 'razorpay'
import crypto from 'crypto'

// Lazy-initialize to avoid build-time crash when env vars are not set
function getRazorpayClient() {
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '',
    key_secret: process.env.RAZORPAY_KEY_SECRET || '',
  })
}

export async function createRazorpayOrder(amount: number, receipt: string) {
  const razorpay = getRazorpayClient()
  const options = {
    amount: Math.round(amount * 100), // Convert to paise
    currency: 'INR',
    receipt,
  }

  return await razorpay.orders.create(options)
}

export function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  const body = orderId + '|' + paymentId
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
    .update(body.toString())
    .digest('hex')

  return expectedSignature === signature
}
