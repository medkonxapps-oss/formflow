import crypto from "crypto"
import prisma from "./prisma"

type WebhookEvent = "form.submitted"

interface WebhookPayload {
  event: WebhookEvent
  data: any
  timestamp: string
}

export async function triggerWebhooks(tenantId: string, event: WebhookEvent, data: any) {
  try {
    // 1. Fetch active webhooks for this tenant that subscribe to this event
    const webhooks = await prisma.webhook.findMany({
      where: {
        tenantId,
        active: true,
        events: {
          array_contains: event, // Note: For Postgres Jsonb array_contains might need raw query if using older Prisma, but let's use string-based checking for simplicity if needed. Actually prisma JSON filter `path` or `array_contains` works in modern Prisma. We'll fetch all and filter in JS to be safe.
        },
      },
    })

    if (!webhooks.length) return

    const timestamp = new Date().toISOString()
    const payload: WebhookPayload = { event, data, timestamp }
    const payloadStr = JSON.stringify(payload)

    // 2. Fire webhooks concurrently
    await Promise.all(
      webhooks.map(async (webhook) => {
        // We do a manual filter just in case the JSON filter above isn't perfectly supported in SQLite (though we use Postgres)
        const events = Array.isArray(webhook.events) ? webhook.events : typeof webhook.events === 'string' ? JSON.parse(webhook.events) : []
        if (!events.includes(event)) return

        const signature = crypto
          .createHmac("sha256", webhook.secret)
          .update(payloadStr)
          .digest("hex")

        const startTime = Date.now()
        let success = false
        let statusCode: number | null = null
        let responseBody: string | null = null

        try {
          const res = await fetch(webhook.url, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-formflow-signature": signature,
              "x-formflow-event": event,
            },
            body: payloadStr,
          })

          statusCode = res.status
          success = res.ok
          responseBody = await res.text()
        } catch (error: any) {
          success = false
          responseBody = error.message
        }

        const duration = Date.now() - startTime

        // 3. Log delivery
        await prisma.webhookDelivery.create({
          data: {
            webhookId: webhook.id,
            event,
            url: webhook.url,
            requestBody: payload as any,
            responseBody: responseBody ? responseBody.slice(0, 5000) : null, // truncate large responses
            statusCode,
            success,
            duration,
          },
        })
      })
    )
  } catch (error) {
    console.error("Failed to trigger webhooks:", error)
  }
}
