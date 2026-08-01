import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { validateApiKey, corsHeaders } from "@/lib/api-auth"

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders })
}

// GET /api/v1/analytics?formId=xxx&days=30 — Analytics for a form or entire workspace
export async function GET(request: NextRequest) {
  const tenantId = await validateApiKey(request)
  if (!tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: corsHeaders })
  }

  const { searchParams } = new URL(request.url)
  const formId = searchParams.get("formId")
  const days = Math.min(365, Math.max(1, parseInt(searchParams.get("days") || "30")))

  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000)

  const submissionWhere = {
    tenantId,
    ...(formId ? { formId } : {}),
    createdAt: { gte: since },
  }

  const [total, submissions, form] = await Promise.all([
    prisma.submission.count({ where: submissionWhere }),
    prisma.submission.findMany({
      where: submissionWhere,
      select: { createdAt: true, country: true, device: true },
    }),
    formId
      ? prisma.form.findFirst({ where: { id: formId, tenantId }, select: { views: true, name: true } })
      : null,
  ])

  // Daily chart
  const bucket: Record<string, number> = {}
  const chart: { date: string; submissions: number }[] = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000)
    const key = d.toISOString().slice(0, 10)
    bucket[key] = 0
    chart.push({ date: key, submissions: 0 })
  }
  for (const s of submissions) {
    const key = s.createdAt.toISOString().slice(0, 10)
    if (key in bucket) bucket[key]++
  }
  chart.forEach((d) => { d.submissions = bucket[d.date] })

  // Breakdown
  const countryMap: Record<string, number> = {}
  const deviceMap: Record<string, number> = {}
  for (const s of submissions) {
    if (s.country) countryMap[s.country] = (countryMap[s.country] || 0) + 1
    if (s.device) deviceMap[s.device] = (deviceMap[s.device] || 0) + 1
  }

  const views = form?.views ?? 0
  const conversionRate = views > 0 ? parseFloat(((total / views) * 100).toFixed(1)) : null

  return NextResponse.json(
    {
      period: { days, since: since.toISOString() },
      ...(form ? { form: { name: form.name, views } } : {}),
      submissions: total,
      conversionRate,
      chart,
      countries: Object.entries(countryMap).sort((a, b) => b[1] - a[1]).map(([country, count]) => ({ country, count })),
      devices: Object.entries(deviceMap).sort((a, b) => b[1] - a[1]).map(([device, count]) => ({ device, count })),
    },
    { headers: corsHeaders }
  )
}
