import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { Ratelimit } from "@upstash/ratelimit"
import { Redis } from "@upstash/redis"
import { applyAutomationRules, fireWebhooks } from "@/lib/automation"
import { triggerWebhooks } from "@/lib/webhooks"
import { sendSubmissionNotification } from "@/lib/email"
import { z } from "zod"
import { checkSubmissionLimit } from "@/lib/limits"

const SubmissionSchema = z.object({
  formId: z.string().min(1, "formId is required"),
  data: z.record(z.string(), z.any()).refine(data => JSON.stringify(data).length <= 50000, {
    message: "Payload too large. Maximum size is 50KB."
  }),
  timeToComplete: z.number().int().optional(),
  utm_source: z.string().nullable().optional(),
  utm_medium: z.string().nullable().optional(),
  utm_campaign: z.string().nullable().optional(),
})

// Initialize Redis if env vars are present
let ratelimit: Ratelimit | null = null
if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
  ratelimit = new Ratelimit({
    redis: Redis.fromEnv(),
    limiter: Ratelimit.slidingWindow(10, "1 m"),
    analytics: true,
  })
}

function parseDevice(ua: string): string {
  if (/mobile/i.test(ua) && !/ipad|tablet/i.test(ua)) return "Mobile"
  if (/ipad|tablet/i.test(ua)) return "Tablet"
  return "Desktop"
}

function parseBrowser(ua: string): string {
  if (/edg\//i.test(ua)) return "Edge"
  if (/chrome|crios/i.test(ua) && !/edg\//i.test(ua)) return "Chrome"
  if (/firefox|fxios/i.test(ua)) return "Firefox"
  if (/safari/i.test(ua) && !/chrome|crios/i.test(ua)) return "Safari"
  return "Other"
}

function parseOs(ua: string): string {
  if (/windows/i.test(ua)) return "Windows"
  if (/mac os|macintosh/i.test(ua)) return "macOS"
  if (/android/i.test(ua)) return "Android"
  if (/iphone|ipad|ios/i.test(ua)) return "iOS"
  if (/linux/i.test(ua)) return "Linux"
  return "Other"
}

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  })
}

// POST /api/submit – Public endpoint for form submissions
export async function POST(request: NextRequest) {
  try {
    // ── Determine request origin ─────────────────────────────────────────
    const requestOrigin = request.headers.get("origin") || request.headers.get("referer") || ""
    let originHost = ""
    try {
      if (requestOrigin) originHost = new URL(requestOrigin).origin // e.g. "https://mywebsite.com"
    } catch {}

    // Default open CORS headers (may be tightened after domain check)
    const corsHeaders: Record<string, string> = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    }

    // Rate Limiting
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "127.0.0.1"
    if (ratelimit) {
      const { success } = await ratelimit.limit(`submit_${ip}`)
      if (!success) {
        return NextResponse.json(
          { error: "Too many requests. Please try again later." },
          { status: 429, headers: corsHeaders }
        )
      }
    }

    const body = await request.json()
    
    // Zod Validation
    const parseResult = SubmissionSchema.safeParse(body)
    if (!parseResult.success) {
      console.error("[Submit Error] Zod validation failed:", parseResult.error.issues);
      return NextResponse.json(
        { error: parseResult.error.issues[0].message || "Invalid payload format" },
        { status: 400, headers: corsHeaders }
      )
    }
    const { formId, data } = parseResult.data

    // Honeypot check
    if (data._hp) {
      return NextResponse.json(
        { success: true, message: "Submission received successfully" },
        { status: 201, headers: corsHeaders }
      )
    }
    const { _hp, ...cleanData } = data


    // Fetch form + tenant owner email for notification
    const form = await prisma.form.findUnique({
      where: { id: formId },
      select: {
        id: true,
        name: true,
        status: true,
        tenantId: true,
        settings: true,
        fields: true,
        tenant: {
          select: {
            members: {
              where: { role: "owner" },
              take: 1,
              select: {
                user: { select: { email: true, name: true } },
              },
            },
          },
        },
      },
    })

    if (!form) {
      return NextResponse.json({ error: "Form not found" }, { status: 404, headers: corsHeaders })
    }

    if (form.status !== "published") {
      return NextResponse.json({ error: "Form is currently inactive" }, { status: 403, headers: corsHeaders })
    }

    // ── Submission limits check ──────────────────────────────────────────────
    const limitCheck = await checkSubmissionLimit(form.tenantId)
    if (!limitCheck.allowed) {
      return NextResponse.json(
        { error: `This form has reached its submission limit for the ${limitCheck.plan} plan.` },
        { status: 402, headers: corsHeaders }
      )
    }

    // ── Domain whitelist check ──────────────────────────────────────────────
    const formSettings = (form.settings as any) || {}
    const rawAllowedDomains: string = formSettings.allowedDomains || ""
    if (rawAllowedDomains.trim()) {
      const allowedList: string[] = rawAllowedDomains
        .split(/[\n,]+/)                              // newline or comma-separated
        .map((d: string) => d.trim().replace(/\/+$/, "")) // strip trailing slashes
        .filter(Boolean)

      const isAllowed = allowedList.some((allowed: string) => {
        try { return new URL(allowed).origin === originHost } catch { return allowed === originHost }
      })

      if (!isAllowed && originHost) {
        console.warn(`[Security] Blocked submission to form ${formId} from unauthorized origin: ${originHost}`)
        return NextResponse.json(
          { error: "This form is not authorized to accept submissions from your domain." },
          { status: 403, headers: corsHeaders }
        )
      }

      // Tighten CORS to only the allowed origin
      if (isAllowed && originHost) {
        corsHeaders["Access-Control-Allow-Origin"] = originHost
        corsHeaders["Vary"] = "Origin"
      }
    }

    // Check plan submission limits (free: 100/mo, starter: 2000/mo, pro/agency: unlimited)
    const PLAN_LIMITS: Record<string, number> = { free: 100, starter: 2000, pro: -1, agency: -1 }
    const tenant = await prisma.tenant.findUnique({ where: { id: form.tenantId }, select: { plan: true } })
    const planLimit = PLAN_LIMITS[tenant?.plan || "free"] ?? 100
    if (planLimit > 0) {
      const monthStart = new Date()
      monthStart.setDate(1)
      monthStart.setHours(0, 0, 0, 0)
      const monthCount = await prisma.submission.count({
        where: { tenantId: form.tenantId, createdAt: { gte: monthStart } },
      })
      if (monthCount >= planLimit) {
        return NextResponse.json(
          { error: "Monthly submission limit reached. Please upgrade your plan." },
          { status: 429, headers: corsHeaders }
        )
      }
    }

    const userAgent = request.headers.get("user-agent") || ""
    let country =
      request.headers.get("x-vercel-ip-country") ||
      request.headers.get("cf-ipcountry") ||
      null
      
    let city = null
    // Fallback: If no headers provided by proxy, lookup IP using ip-api
    if (!country && ip && ip !== "127.0.0.1" && ip !== "::1") {
      try {
        const geoRes = await fetch(`http://ip-api.com/json/${ip}?fields=countryCode,city`)
        const geo = await geoRes.json()
        if (geo && geo.countryCode) {
          country = geo.countryCode
        }
        if (geo && geo.city) {
          city = geo.city
        }
      } catch (e) {
        console.error("IP Geolocation error:", e)
      }
    }
    
    // For local testing, default to a country so the dashboard looks good
    if (!country && process.env.NODE_ENV === "development") {
      country = "IN" // Default to India for local testing based on user persona
      city = "New Delhi"
    }

    const referrer = request.headers.get("referer") || request.headers.get("origin") || null

    // Parse UTM params from referrer URL
    let utmSource: string | null = parseResult.data.utm_source || null
    let utmMedium: string | null = parseResult.data.utm_medium || null
    let utmCampaign: string | null = parseResult.data.utm_campaign || null
    if (referrer && (!utmSource || !utmMedium || !utmCampaign)) {
      try {
        const refUrl = new URL(referrer)
        if (!utmSource) utmSource = refUrl.searchParams.get("utm_source")
        if (!utmMedium) utmMedium = refUrl.searchParams.get("utm_medium")
        if (!utmCampaign) utmCampaign = refUrl.searchParams.get("utm_campaign")
      } catch {}
    }
    // Also check if UTM params passed directly in submission data
    if (!utmSource && cleanData.utm_source) utmSource = String(cleanData.utm_source)
    if (!utmMedium && cleanData.utm_medium) utmMedium = String(cleanData.utm_medium)
    if (!utmCampaign && cleanData.utm_campaign) utmCampaign = String(cleanData.utm_campaign)

    const metaVariant = cleanData.__meta_variant || "A"
    
    // Remove meta fields from payload
    delete cleanData.__meta_timeToComplete
    delete cleanData.__meta_variant

    // -- Payment processing --
    const formFields = (form.fields || []) as any[];
    const paymentField = formFields.find(f => f.type === "payment");
    let paymentStatus = undefined;
    let paymentGateway = undefined;
    let paymentId = undefined;
    let checkoutUrl = undefined;
    let razorpayOptions = undefined;

    if (paymentField) {
      paymentStatus = "pending";
      paymentGateway = paymentField.paymentGateway || "stripe";
      const amount = paymentField.paymentAmount || 10;
      const currency = paymentField.paymentCurrency || "USD";

      const integration = await prisma.integration.findFirst({
        where: { tenantId: form.tenantId, type: paymentGateway, active: true }
      });
      if (!integration) {
        console.error(`[Submit Error] Payment gateway ${paymentGateway} is not configured`);
        return NextResponse.json({ error: `${paymentGateway} is not configured for this workspace` }, { status: 400, headers: corsHeaders });
      }

      if (paymentGateway === "stripe") {
        const config = integration.config as any;
        if (!config.secretKey) return NextResponse.json({ error: "Stripe secret key missing" }, { status: 400, headers: corsHeaders });

        const appUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
        const successUrl = `${appUrl}/submit-success?formId=${form.id}&session_id={CHECKOUT_SESSION_ID}`;
        
        const params = new URLSearchParams({
          "payment_method_types[0]": "card",
          "line_items[0][price_data][currency]": currency.toLowerCase(),
          "line_items[0][price_data][product_data][name]": form.name,
          "line_items[0][price_data][unit_amount]": String(Math.round(amount * 100)),
          "line_items[0][quantity]": "1",
          "mode": "payment",
          "success_url": successUrl,
          "cancel_url": requestOrigin || appUrl,
        });

        const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${config.secretKey}`,
            "Content-Type": "application/x-www-form-urlencoded"
          },
          body: params
        });
        const data = await res.json();
        if (data.error) {
          return NextResponse.json({ error: data.error.message }, { status: 400, headers: corsHeaders });
        }
        paymentId = data.id;
        checkoutUrl = data.url;
      } else if (paymentGateway === "razorpay") {
        const config = integration.config as any;
        if (!config.keyId || !config.keySecret) return NextResponse.json({ error: "Razorpay keys missing" }, { status: 400, headers: corsHeaders });
        
        const res = await fetch("https://api.razorpay.com/v1/orders", {
          method: "POST",
          headers: {
            Authorization: `Basic ${Buffer.from(config.keyId + ":" + config.keySecret).toString("base64")}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            amount: Math.round(amount * 100),
            currency: currency.toUpperCase(),
          })
        });
        const data = await res.json();
        if (data.error) {
          return NextResponse.json({ error: data.error.description }, { status: 400, headers: corsHeaders });
        }
        paymentId = data.id;
        razorpayOptions = {
          key: config.keyId,
          amount: Math.round(amount * 100),
          currency: currency.toUpperCase(),
          name: form.name,
          order_id: data.id,
        };
      }
    }

    // Save Submission
    const submission = await prisma.submission.create({
      data: {
        formId: form.id,
        tenantId: form.tenantId,
        payload: cleanData,
        status: "new",
        variant: metaVariant,
        tags: [],
        ip,
        userAgent,
        country,
        city,
        device: parseDevice(userAgent),
        browser: parseBrowser(userAgent),
        os: parseOs(userAgent),
        source: referrer,
        utmSource,
        utmMedium,
        utmCampaign,
        timeToComplete: parseResult.data.timeToComplete || null,
        paymentStatus,
        paymentGateway,
        paymentId,
      },
    })

    if (!paymentField) {
      // Run automation rules — best-effort
      const appUrl = process.env.NEXTAUTH_URL || "http://localhost:3000"
      applyAutomationRules(form.tenantId, submission.id, cleanData, {
        country,
        device: parseDevice(userAgent),
        source: referrer,
      }, {
        formName: form.name,
        formId: form.id,
        dashboardUrl: `${appUrl}/submissions`
      }).catch((e) => console.error("Automation error:", e))

      // Fire webhooks — best-effort
      fireWebhooks(form.tenantId, "submission.created", {
        formId: form.id,
        submissionId: submission.id,
        formName: form.name,
        dashboardUrl: `${appUrl}/submissions`,
        payload: cleanData,
        meta: {
          country,
          device: parseDevice(userAgent),
          source: referrer,
        },
      }).catch((e) => console.error("Webhook error:", e))

      // Fire advanced Developer Webhooks (HMAC signed)
      triggerWebhooks(form.tenantId, "form.submitted", {
        formId: form.id,
        submissionId: submission.id,
        formName: form.name,
        payload: cleanData,
        createdAt: submission.createdAt
      }).catch((e) => console.error("Webhook error:", e))

      // Send email notification to form owner — best-effort
      const ownerMember = form.tenant?.members?.[0]
      if (ownerMember?.user?.email) {
        sendSubmissionNotification({
          toEmail: ownerMember.user.email,
          toName: ownerMember.user.name,
          formName: form.name,
          submissionId: submission.id,
          fields: cleanData,
          submittedAt: submission.createdAt,
          dashboardUrl: `${appUrl}/submissions`,
        }).catch((e) => console.error("Email notification error:", e))
      }
    }

    return NextResponse.json(
      { 
        success: true, 
        message: paymentField ? "Proceeding to payment" : "Submission received successfully", 
        submissionId: submission.id,
        checkoutUrl,
        razorpayOptions,
      },
      { status: 201, headers: corsHeaders }
    )
  } catch (error: any) {
    console.error("Submission error:", error)
    return NextResponse.json(
      { error: "An internal server error occurred while processing the submission" },
      { status: 500, headers: { "Access-Control-Allow-Origin": "*" } }
    )
  }
}

