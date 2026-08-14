import { logger } from "@/lib/logger"
import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { razorpay, RAZORPAY_PLANS, type RazorpayPlanKey } from "@/lib/razorpay"

// POST /api/razorpay/create-order — Create a Razorpay order for plan upgrade
export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (!razorpay) {
    return NextResponse.json(
      { error: "RAZORPAY_NOT_CONFIGURED" },
      { status: 400 }
    )
  }

  const { planKey } = await request.json()
  const plan = RAZORPAY_PLANS[planKey as RazorpayPlanKey]
  if (!plan) {
    return NextResponse.json({ error: "Invalid plan" }, { status: 400 })
  }

  // Get tenant (only owners may change the workspace's billing plan)
  const tenantMember = await prisma.tenantMember.findFirst({
    where: { userId: session.user.id, role: "owner" },
  })
  if (!tenantMember) {
    return NextResponse.json({ error: "No workspace found or not owner" }, { status: 400 })
  }

  try {
    // Create Razorpay order
    const order = await razorpay.orders.create({
      amount: plan.amount,
      currency: plan.currency,
      receipt: `ff_${tenantMember.tenantId.slice(0, 10)}_${Date.now()}`,
      notes: {
        tenantId: tenantMember.tenantId,
        planKey: plan.planKey,
        userId: session.user.id,
      },
    })

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      planName: plan.name,
      keyId: process.env.RAZORPAY_KEY_ID,
      prefill: {
        name: session.user.name || "",
        email: session.user.email || "",
      },
    })
  } catch (error: any) {
    logger.error("Razorpay order creation error:", error)
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    )
  }
}
