"use server"

import prisma from "@/lib/prisma"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { requireActiveTenant } from "@/lib/tenant"

export async function getSubmissions() {
  const { tenantId } = await requireActiveTenant()

  const submissions = await prisma.submission.findMany({
    where: { tenantId },
    orderBy: { createdAt: 'desc' },
    include: {
      form: {
        select: { name: true, fields: true }
      }
    }
  })
  
  return submissions
}

export async function updateSubmission(
  submissionId: string,
  patch: { status?: string; starred?: boolean; tags?: string[]; notes?: string }
) {
  const { tenantId } = await requireActiveTenant()

  await prisma.submission.updateMany({
    where: { id: submissionId, tenantId },
    data: patch,
  })

  revalidatePath("/submissions")
  revalidatePath("/")
}

export async function deleteSubmission(submissionId: string) {
  const { tenantId } = await requireActiveTenant()

  await prisma.submission.deleteMany({
    where: { id: submissionId, tenantId },
  })

  revalidatePath("/submissions")
  revalidatePath("/")
}

export async function bulkUpdateSubmissions(ids: string[], patch: { status?: string }) {
  const { tenantId } = await requireActiveTenant()

  await prisma.submission.updateMany({
    where: { id: { in: ids }, tenantId },
    data: patch,
  })

  revalidatePath("/submissions")
}

export async function getAnalytics(days: number = 30) {
  const { tenantId } = await requireActiveTenant()

  const [activeForms, totalSubmissions, allForms, recentSubmissions, prevSubmissions] = await Promise.all([
    prisma.form.count({ where: { tenantId, status: "published" } }),
    prisma.submission.count({ where: { tenantId } }),
    prisma.form.findMany({ where: { tenantId }, select: { views: true } }),
    prisma.submission.findMany({
      where: {
        tenantId,
        createdAt: { gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000) },
      },
      select: { createdAt: true, country: true, device: true },
    }),
    // Previous period for comparison
    prisma.submission.count({
      where: {
        tenantId,
        createdAt: {
          gte: new Date(Date.now() - days * 2 * 24 * 60 * 60 * 1000),
          lt: new Date(Date.now() - days * 24 * 60 * 60 * 1000),
        },
      },
    }),
  ])

  const totalViews = allForms.reduce((sum, f) => sum + f.views, 0)
  const conversionRate = totalViews > 0 ? ((totalSubmissions / totalViews) * 100).toFixed(1) + "%" : "—"
  const periodSubmissions = recentSubmissions.length
  const submissionDelta = periodSubmissions - prevSubmissions
  const submissionDeltaStr = submissionDelta >= 0 ? `+${submissionDelta}` : `${submissionDelta}`

  // Build daily bucket for the selected period
  const dailyBuckets: { date: string; submissions: number }[] = []
  const bucket: Record<string, number> = {}
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000)
    const key = d.toISOString().slice(0, 10)
    bucket[key] = 0
    dailyBuckets.push({ date: key, submissions: 0 })
  }
  for (const s of recentSubmissions) {
    const key = s.createdAt.toISOString().slice(0, 10)
    if (key in bucket) bucket[key]++
  }
  const chartData = dailyBuckets.map((d) => ({ date: d.date, submissions: bucket[d.date] }))

  const countryTotals: Record<string, number> = {}
  const deviceTotals: Record<string, number> = {}
  for (const s of recentSubmissions) {
    if (s.country) countryTotals[s.country] = (countryTotals[s.country] || 0) + 1
    if (s.device) deviceTotals[s.device] = (deviceTotals[s.device] || 0) + 1
  }
  const totalGeo = Object.values(countryTotals).reduce((a, b) => a + b, 0)
  const topCountries = Object.entries(countryTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([country, count]) => ({ country, count, pct: totalGeo > 0 ? Math.round((count / totalGeo) * 100) : 0 }))
  const totalDevices = Object.values(deviceTotals).reduce((a, b) => a + b, 0)
  const devices = Object.entries(deviceTotals)
    .sort((a, b) => b[1] - a[1])
    .map(([device, count]) => ({ device, count, pct: totalDevices > 0 ? Math.round((count / totalDevices) * 100) : 0 }))

  return {
    activeForms,
    totalSubmissions,
    periodSubmissions,
    submissionDelta: submissionDeltaStr,
    conversionRate,
    chartData,
    topCountries,
    devices,
  }
}

export async function bulkDeleteSubmissions(ids: string[]) {
  const { tenantId } = await requireActiveTenant()

  await prisma.submission.deleteMany({
    where: { id: { in: ids }, tenantId },
  })

  revalidatePath("/submissions")
}
