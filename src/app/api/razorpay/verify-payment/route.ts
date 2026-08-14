import { logger } from "@/lib/logger"
import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { razorpay, verifyRazorpaySignature, RAZORPAY_PLANS, type RazorpayPlanKey } from "@/lib/razorpay"

// POST /api/razorpay/verify-payment — Verify payment and upgrade plan
export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (!razorpay) {
    return NextResponse.json({ error: "RAZORPAY_NOT_CONFIGURED" }, { status: 400 })
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
    await request.json()

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return NextResponse.json({ error: "Missing payment details" }, { status: 400 })
  }

  // Verify signature
  const isValid = verifyRazorpaySignature(
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature
  )

  if (!isValid) {
    return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 })
  }

  try {
    // Fetch the actual order + payment from Razorpay. Do NOT trust client-supplied
    // planKey/tenantId — the order notes were set server-side at order creation time.
    const [order, payment] = await Promise.all([
      razorpay.orders.fetch(razorpay_order_id),
      razorpay.payments.fetch(razorpay_payment_id),
    ])

    // Payment must belong to the same order and actually be captured
    if (payment.order_id !== order.id) {
      return NextResponse.json({ error: "Payment does not match order" }, { status: 400 })
    }
    if (payment.status !== "captured") {
      return NextResponse.json({ error: "Payment not captured" }, { status: 400 })
    }

    const notes = (order.notes || {}) as Record<string, string>
    const tenantId = notes.tenantId
    const planKey = notes.planKey as RazorpayPlanKey
    const plan = RAZORPAY_PLANS[planKey]

    if (!tenantId || !plan) {
      return NextResponse.json({ error: "Invalid order notes" }, { status: 400 })
    }

    // Amount paid must exactly match the plan's price
    if (Number(payment.amount) !== Number(order.amount) || Number(order.amount) !== plan.amount) {
      return NextResponse.json({ error: "Amount mismatch" }, { status: 400 })
    }

    // Session user must be an owner of the tenant tied to the order
    const member = await prisma.tenantMember.findUnique({
      where: { userId_tenantId: { userId: session.user.id, tenantId } },
    })
    if (!member || member.role !== "owner") {
      return NextResponse.json({ error: "Unauthorized or not owner" }, { status: 403 })
    }

    // Upgrade plan in DB
    await prisma.tenant.update({
      where: { id: tenantId },
      data: { plan: planKey },
    })

    // Store subscription record
    const now = new Date()
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, now.getDate())

    await prisma.subscription.upsert({
      where: { tenantId },
      update: {
        stripeSubscriptionId: razorpay_payment_id, // reusing field for Razorpay payment ID
        stripeCustomerId: razorpay_order_id,        // reusing field for Razorpay order ID
        status: "active",
        currentPeriodEnd: nextMonth,
      },
      create: {
        tenantId,
        stripeSubscriptionId: razorpay_payment_id,
        stripeCustomerId: razorpay_order_id,
        status: "active",
        currentPeriodEnd: nextMonth,
      },
    })

    logger.info(`Tenant ${tenantId} upgraded to ${planKey} via Razorpay`)
    return NextResponse.json({ success: true, plan: planKey })
  } catch (error) {
    logger.error("Plan upgrade error:", error)
    return NextResponse.json({ error: "Failed to upgrade plan" }, { status: 500 })
  }
}
