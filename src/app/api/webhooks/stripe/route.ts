import { logger } from "@/lib/logger"
﻿import { NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"
import prisma from "@/lib/prisma"
import { stripe, priceIdToPlan } from "@/lib/stripe"

function getCurrentPeriodEnd(subscription: Stripe.Subscription) {
  const currentPeriodEnd = (subscription as unknown as { current_period_end?: number }).current_period_end
  return currentPeriodEnd ? new Date(currentPeriodEnd * 1000) : null
}

export async function POST(request: NextRequest) {
  if (!stripe) {
    return NextResponse.json({ error: "Stripe not configured" }, { status: 400 })
  }

  const body = await request.text()
  const signature = request.headers.get("stripe-signature")

  if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Missing signature or webhook secret" }, { status: 400 })
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET)
  } catch (err: any) {
    logger.error(`Webhook signature verification failed: ${err.message}`)
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session
        const tenantId = session.client_reference_id
        const subscriptionId = session.subscription as string
        const customerId = session.customer as string

        if (!tenantId || !subscriptionId) break

        const sub = await stripe.subscriptions.retrieve(subscriptionId)
        const priceId = sub.items.data[0]?.price.id || ""
        const planKey = priceIdToPlan(priceId)
        const currentPeriodEnd = getCurrentPeriodEnd(sub)

        await prisma.subscription.upsert({
          where: { tenantId },
          update: {
            stripeSubscriptionId: subscriptionId,
            stripeCustomerId: customerId,
            stripePriceId: priceId,
            status: sub.status,
            currentPeriodEnd,
          },
          create: {
            tenantId,
            stripeSubscriptionId: subscriptionId,
            stripeCustomerId: customerId,
            stripePriceId: priceId,
            status: sub.status,
            currentPeriodEnd,
          },
        })

        await prisma.tenant.update({
          where: { id: tenantId },
          data: { plan: planKey },
        })

        logger.info(`âœ… Tenant ${tenantId} upgraded to ${planKey}`)
        break
      }

      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription
        const priceId = sub.items.data[0]?.price.id || ""
        const planKey = priceIdToPlan(priceId)
        const currentPeriodEnd = getCurrentPeriodEnd(sub)

        await prisma.subscription.updateMany({
          where: { stripeSubscriptionId: sub.id },
          data: {
            status: sub.status,
            stripePriceId: priceId,
            currentPeriodEnd,
          },
        })

        // Update tenant plan from subscription metadata or price mapping
        const tenantMeta = sub.metadata?.tenantId
        if (tenantMeta) {
          await prisma.tenant.update({
            where: { id: tenantMeta },
            data: { plan: sub.status === "active" ? planKey : "free" },
          })
        }
        break
      }

      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription
        await prisma.subscription.updateMany({
          where: { stripeSubscriptionId: sub.id },
          data: { status: "canceled" },
        })

        const tenantMeta = sub.metadata?.tenantId
        if (tenantMeta) {
          await prisma.tenant.update({
            where: { id: tenantMeta },
            data: { plan: "free" },
          })
        }
        break
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice
        const subId = (invoice as any).subscription as string
        if (subId) {
          await prisma.subscription.updateMany({
            where: { stripeSubscriptionId: subId },
            data: { status: "past_due" },
          })
        }
        break
      }

      default:
        break
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    logger.error("Stripe Webhook Error:", error)
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 })
  }
}

