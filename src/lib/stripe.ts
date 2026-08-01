import Stripe from "stripe"

// Stripe client — only initialized if key is present
export const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2024-04-10" as any })
  : null

// Plan definitions — price IDs come from your Stripe dashboard
// Create products + prices at https://dashboard.stripe.com/products
export const PLAN_CONFIG = {
  starter: {
    name: "Starter",
    priceInr: 99900, // ₹999 in paise
    priceId: process.env.STRIPE_PRICE_STARTER || "",
    formLimit: 25,
    submissionLimit: 2000,
  },
  pro: {
    name: "Pro",
    priceInr: 249900, // ₹2,499
    priceId: process.env.STRIPE_PRICE_PRO || "",
    formLimit: -1,
    submissionLimit: 20000,
  },
  agency: {
    name: "Agency",
    priceInr: 599900, // ₹5,999
    priceId: process.env.STRIPE_PRICE_AGENCY || "",
    formLimit: -1,
    submissionLimit: -1,
  },
} as const

export type PlanKey = "free" | "starter" | "pro" | "agency"

// Map a Stripe price ID back to a plan key
export function priceIdToPlan(priceId: string): PlanKey {
  for (const [key, cfg] of Object.entries(PLAN_CONFIG)) {
    if (cfg.priceId && cfg.priceId === priceId) return key as PlanKey
  }
  return "pro" // fallback
}
