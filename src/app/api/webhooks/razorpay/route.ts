import { logger } from "@/lib/logger"
import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay"

// POST /api/webhooks/razorpay — Razorpay webhook handler
export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = request.headers.get("x-razorpay-signature")

  if (!signature || !process.env.RAZORPAY_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 })
  }

  const isValid = verifyRazorpayWebhookSignature(body, signature)
  if (!isValid) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
  }

  const event = JSON.parse(body)
  const { event: eventName, payload } = event

  try {
    switch (eventName) {
      case "payment.captured": {
        const payment = payload.payment.entity
        const notes = payment.notes || {}
        const tenantId = notes.tenantId
        const planKey = notes.planKey

        if (tenantId && planKey) {
          await prisma.tenant.update({
            where: { id: tenantId },
            data: { plan: planKey },
          })

          const nextMonth = new Date()
          nextMonth.setMonth(nextMonth.getMonth() + 1)

          await prisma.subscription.upsert({
            where: { tenantId },
            update: {
              stripeSubscriptionId: payment.id,
              status: "active",
              currentPeriodEnd: nextMonth,
            },
            create: {
              tenantId,
              stripeSubscriptionId: payment.id,
              status: "active",
              currentPeriodEnd: nextMonth,
            },
          })
          logger.info(`✅ Webhook: Tenant ${tenantId} upgraded to ${planKey}`)
        }
        break
      }

      case "payment.failed": {
        const payment = payload.payment.entity
        const notes = payment.notes || {}
        const tenantId = notes.tenantId
        if (tenantId) {
          await prisma.subscription.updateMany({
            where: { tenantId },
            data: { status: "past_due" },
          })
        }
        break
      }

      case "subscription.cancelled": {
        const sub = payload.subscription.entity
        const notes = sub.notes || {}
        const tenantId = notes.tenantId
        if (tenantId) {
          await prisma.tenant.update({ where: { id: tenantId }, data: { plan: "free" } })
          await prisma.subscription.updateMany({ where: { tenantId }, data: { status: "canceled" } })
        }
        break
      }

      default:
        logger.info(`Unhandled Razorpay event: ${eventName}`)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    logger.error("Razorpay webhook error:", error)
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 })
  }
}
