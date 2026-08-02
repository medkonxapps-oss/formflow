import { logger } from "@/lib/logger"
import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"

// Shared utilities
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

export async function POST(request: NextRequest) {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  }

  try {
    const body = await request.json()
    const { formId, event, utm_source, utm_medium, utm_campaign, fieldId, variant } = body

    if (!formId || !event) {
      return NextResponse.json({ error: "formId and event are required" }, { status: 400, headers: corsHeaders })
    }

    const form = await prisma.form.findUnique({
      where: { id: formId },
      select: { id: true, tenantId: true },
    })

    if (!form) {
      return NextResponse.json({ error: "Form not found" }, { status: 404, headers: corsHeaders })
    }

    const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "127.0.0.1"
    const userAgent = request.headers.get("user-agent") || ""
    
    let country = request.headers.get("x-vercel-ip-country") || request.headers.get("cf-ipcountry") || null
    let city = null

    if (!country && ip && ip !== "127.0.0.1" && ip !== "::1") {
      try {
        const geoRes = await fetch(`http://ip-api.com/json/${ip}?fields=countryCode,city`)
        const geo = await geoRes.json()
        if (geo && geo.countryCode) country = geo.countryCode
        if (geo && geo.city) city = geo.city
      } catch (e) {}
    }
    
    if (!country && process.env.NODE_ENV === "development") {
      country = "IN"
      city = "New Delhi"
    }

    const referrer = request.headers.get("referer") || request.headers.get("origin") || null
    let utmSource = utm_source || null
    let utmMedium = utm_medium || null
    let utmCampaign = utm_campaign || null

    if (referrer && (!utmSource || !utmMedium || !utmCampaign)) {
      try {
        const refUrl = new URL(referrer)
        if (!utmSource) utmSource = refUrl.searchParams.get("utm_source")
        if (!utmMedium) utmMedium = refUrl.searchParams.get("utm_medium")
        if (!utmCampaign) utmCampaign = refUrl.searchParams.get("utm_campaign")
      } catch {}
    }

    await prisma.formAnalytics.create({
      data: {
        formId: form.id,
        tenantId: form.tenantId,
        event,
        variant: variant || "A",
        fieldId: fieldId || null,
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
      },
    })

    if (event === "view") {
      await prisma.form.update({
        where: { id: form.id },
        data: { views: { increment: 1 } },
      })
    }

    return NextResponse.json({ success: true }, { status: 200, headers: corsHeaders })
  } catch (error: any) {
    logger.error("[ANALYTICS_TRACK]", error)
    return NextResponse.json({ error: "Failed to track analytics" }, { status: 500, headers: corsHeaders })
  }
}
