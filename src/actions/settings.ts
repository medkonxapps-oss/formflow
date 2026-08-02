"use server"

import prisma from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { requireActiveTenant } from "@/lib/tenant"
import crypto from "crypto"



export async function getWorkspace() {
  const { tenantId } = await requireActiveTenant()
  return prisma.tenant.findUnique({ where: { id: tenantId } })
}

export async function updateWorkspace(input: { name: string }) {
  const { tenantId } = await requireActiveTenant()
  await prisma.tenant.update({
    where: { id: tenantId },
    data: { name: input.name },
  })
  revalidatePath("/settings")
}

export async function updateCustomDomain(input: { domain: string | null }) {
  const { tenantId } = await requireActiveTenant()
  const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } })
  if (!tenant || tenant.plan !== "agency") {
    throw new Error("Custom domains are only available on the Agency plan.")
  }

  // Clean the domain string (remove https://, trailing slashes)
  let cleanDomain = null
  if (input.domain) {
    cleanDomain = input.domain.replace(/^https?:\/\//, "").replace(/\/$/, "").trim()
  }

  await prisma.tenant.update({
    where: { id: tenantId },
    data: { domain: cleanDomain },
  })
  revalidatePath("/settings")
}


export async function updateProfile(input: { name: string }) {
  const session = await auth()
  if (!session?.user?.id) redirect("/login")
  await prisma.user.update({
    where: { id: session.user.id },
    data: { name: input.name },
  })
  revalidatePath("/settings")
}

export async function getSecuritySettings() {
  const session = await auth()
  if (!session?.user?.id) redirect("/login")
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { twoFactorEnabled: true }
  })
  return user ? { twoFactorEnabled: user.twoFactorEnabled } : null
}

export async function getWorkspaceUsage() {
  const { tenantId } = await requireActiveTenant()
  const [formCount, submissionCount] = await Promise.all([
    prisma.form.count({ where: { tenantId } }),
    prisma.submission.count({
      where: {
        tenantId,
        createdAt: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) },
      },
    }),
  ])
  return { formCount, submissionCount }
}

export async function getApiKeys() {
  const { tenantId } = await requireActiveTenant()
  return prisma.apiKey.findMany({
    where: { tenantId },
    select: { id: true, name: true, prefix: true, type: true, createdAt: true, lastUsedAt: true, active: true },
    orderBy: { createdAt: "desc" },
  })
}

function generateKey(type: "live" | "test") {
  const raw = crypto.randomBytes(24).toString("hex")
  const key = `ff_${type}_sk_${raw}`
  return { key, prefix: key.slice(0, 16) }
}

export async function createApiKey(name: string = "Default", type: "live" | "test" = "live") {
  const { tenantId } = await requireActiveTenant()
  const { key, prefix } = generateKey(type)
  const hashedKey = crypto.createHash("sha256").update(key).digest("hex")
  await prisma.apiKey.create({
    data: { tenantId, name, key: hashedKey, prefix, type },
  })
  revalidatePath("/settings")
  return key // Return the unhashed key once so the user can copy it
}

export async function revokeApiKey(id: string) {
  const { tenantId } = await requireActiveTenant()
  await prisma.apiKey.deleteMany({ where: { id, tenantId } })
  revalidatePath("/settings")
}

// ─── Billing ────────────────────────────────────────────────────

export async function createCheckoutSession(planKey: "starter" | "pro" | "agency") {
  const session = await auth()
  if (!session?.user?.id) redirect("/login")

  const { tenantId } = await requireActiveTenant()
  const { stripe, PLAN_CONFIG } = await import("@/lib/stripe")

  // Stripe not configured — can't proceed
  if (!stripe) {
    throw new Error("STRIPE_NOT_CONFIGURED")
  }

  const plan = PLAN_CONFIG[planKey]
  if (!plan.priceId) {
    throw new Error("STRIPE_PRICE_NOT_CONFIGURED")
  }

  const appUrl = process.env.NEXTAUTH_URL || "http://localhost:3000"

  // Get or create Stripe customer
  const existing = await prisma.subscription.findUnique({
    where: { tenantId },
    select: { stripeCustomerId: true },
  })

  let customerId = existing?.stripeCustomerId || undefined

  if (!customerId) {
    const customer = await stripe.customers.create({
      email: session.user.email || undefined,
      name: session.user.name || undefined,
      metadata: { tenantId },
    })
    customerId = customer.id
  }

  const checkoutSession = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [{ price: plan.priceId, quantity: 1 }],
    client_reference_id: tenantId,
    success_url: `${appUrl}/billing?success=1&plan=${planKey}`,
    cancel_url: `${appUrl}/billing?canceled=1`,
    subscription_data: {
      metadata: { tenantId, plan: planKey },
    },
    allow_promotion_codes: true,
    billing_address_collection: "auto",
  })

  return checkoutSession.url!
}

export async function createPortalSession() {
  const session = await auth()
  if (!session?.user?.id) redirect("/login")
  const { tenantId } = await requireActiveTenant()
  const { stripe } = await import("@/lib/stripe")

  if (!stripe) throw new Error("STRIPE_NOT_CONFIGURED")

  const sub = await prisma.subscription.findUnique({
    where: { tenantId },
    select: { stripeCustomerId: true },
  })

  if (!sub?.stripeCustomerId) throw new Error("No Stripe customer found")

  const appUrl = process.env.NEXTAUTH_URL || "http://localhost:3000"
  const portalSession = await stripe.billingPortal.sessions.create({
    customer: sub.stripeCustomerId,
    return_url: `${appUrl}/billing`,
  })

  return portalSession.url
}

export async function getSubscription() {
  const { tenantId } = await requireActiveTenant()
  const workspace = await prisma.tenant.findUnique({
    where: { id: tenantId },
    select: { plan: true },
  })
  const sub = await prisma.subscription.findUnique({
    where: { tenantId },
    select: {
      status: true,
      currentPeriodEnd: true,
      stripeCustomerId: true,
      stripeSubscriptionId: true,
    },
  })
  return { plan: workspace?.plan || "free", subscription: sub }
}
