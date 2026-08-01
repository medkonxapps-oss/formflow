import Razorpay from "razorpay"

export const razorpay = process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
  ? new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    })
  : null

// Plan definitions — amounts in paise (₹1 = 100 paise)
export const RAZORPAY_PLANS = {
  starter: {
    name: "FormFlow Starter",
    amount: 99900,       // ₹999
    currency: "INR",
    period: "monthly",
    interval: 1,
    planKey: "starter",
    features: ["25 forms", "2,000 submissions/mo", "Email notifications", "Google Sheets"],
  },
  pro: {
    name: "FormFlow Pro",
    amount: 249900,      // ₹2,499
    currency: "INR",
    period: "monthly",
    interval: 1,
    planKey: "pro",
    features: ["Unlimited forms", "20,000 submissions/mo", "Full automation", "API access"],
  },
  agency: {
    name: "FormFlow Agency",
    amount: 599900,      // ₹5,999
    currency: "INR",
    period: "monthly",
    interval: 1,
    planKey: "agency",
    features: ["Unlimited everything", "White-label", "Client workspaces", "Priority support"],
  },
} as const

export type RazorpayPlanKey = keyof typeof RAZORPAY_PLANS

// Verify Razorpay webhook/payment signature
export function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  const crypto = require("crypto")
  const secret = process.env.RAZORPAY_KEY_SECRET || ""
  const body = orderId + "|" + paymentId
  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(body)
    .digest("hex")
  return expectedSignature === signature
}

export function verifyRazorpayWebhookSignature(body: string, signature: string): boolean {
  const crypto = require("crypto")
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET || ""
  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(body)
    .digest("hex")
  return expectedSignature === signature
}
