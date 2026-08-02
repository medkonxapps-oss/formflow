import { logger } from "@/lib/logger"
import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { verifyRazorpaySignature } from "@/lib/razorpay"

// POST /api/razorpay/verify-payment — Verify payment and upgrade plan
export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, planKey, tenantId } =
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

    logger.info(`✅ Tenant ${tenantId} upgraded to ${planKey} via Razorpay`)
    return NextResponse.json({ success: true, plan: planKey })
  } catch (error) {
    logger.error("Plan upgrade error:", error)
    return NextResponse.json({ error: "Failed to upgrade plan" }, { status: 500 })
  }
}
