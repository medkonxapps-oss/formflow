import { notFound } from "next/navigation"
import { auth } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Eye, Inbox, TrendingUp, Globe, Monitor, Smartphone, Tablet, Download, BarChart2, Lock } from "lucide-react"

const DEVICE_ICONS: Record<string, any> = { Desktop: Monitor, Mobile: Smartphone, Tablet: Tablet }

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const form = await prisma.form.findUnique({ where: { id }, select: { name: true } })
  return { title: `${form?.name || "Form"} Analytics | FormFlow` }
}

export default async function FormAnalyticsPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return notFound()

  const { id } = await params

  const tenantMember = await prisma.tenantMember.findFirst({ 
    where: { userId: session.user.id },
    include: { tenant: { select: { plan: true } } }
  })
  if (!tenantMember) return notFound()
  const plan = tenantMember.tenant.plan

  const form = await prisma.form.findFirst({
    where: { id, tenantId: tenantMember.tenantId },
    select: { id: true, name: true, status: true, views: true, createdAt: true },
  })
  if (!form) return notFound()

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)

  const [totalSubs, recentSubs, allSubmissions, formAnalyticsEvents] = await Promise.all([
    prisma.submission.count({ where: { formId: id } }),
    prisma.submission.count({ where: { formId: id, createdAt: { gte: thirtyDaysAgo } } }),
    prisma.submission.findMany({
      where: { formId: id, createdAt: { gte: thirtyDaysAgo } },
      select: { 
        createdAt: true, 
        variant: true,
        country: true, 
        city: true,
        device: true, 
        browser: true, 
        source: true,
        utmSource: true,
        utmMedium: true,
        utmCampaign: true,
        timeToComplete: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.formAnalytics.findMany({
      where: { formId: id, createdAt: { gte: thirtyDaysAgo } },
      select: { event: true, fieldId: true, variant: true }
    })
  ])

  const cvr = form.views > 0 ? `${((totalSubs / form.views) * 100).toFixed(1)}%` : "—"

  // Build 30-day chart
  const bucket: Record<string, number> = {}
  const chart: { date: string; count: number }[] = []
  for (let i = 29; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000)
    const key = d.toISOString().slice(0, 10)
    bucket[key] = 0
    chart.push({ date: key, count: 0 })
  }
  for (const s of allSubmissions) {
    const key = s.createdAt.toISOString().slice(0, 10)
    if (key in bucket) bucket[key]++
  }
  chart.forEach((d) => { d.count = bucket[d.date] })
  const maxCount = Math.max(...chart.map((d) => d.count), 1)

  // Country breakdown
  const countryMap: Record<string, number> = {}
  const cityMap: Record<string, number> = {}
  const deviceMap: Record<string, number> = {}
  const browserMap: Record<string, number> = {}
  const sourceMap: Record<string, number> = {}
  const utmMap: Record<string, number> = {}
  
  // Field drop-offs & Variant stats
  const fieldInteracts: Record<string, number> = {}
  let totalInteracts = 0
  const variantViews = { A: 0, B: 0 }
  const variantSubs = { A: 0, B: 0 }

  formAnalyticsEvents.forEach(a => {
    if (a.event === "interact" && a.fieldId) {
      fieldInteracts[a.fieldId] = (fieldInteracts[a.fieldId] || 0) + 1
      totalInteracts++
    } else if (a.event === "view") {
      if (a.variant === "B") variantViews.B++
      else variantViews.A++
    }
  })
  
  allSubmissions.forEach(s => {
    if (s.variant === "B") variantSubs.B++
    else variantSubs.A++
  })
  let totalTime = 0
  let timeCount = 0

  for (const s of allSubmissions) {
    if (s.country) countryMap[s.country] = (countryMap[s.country] || 0) + 1
    if (s.city) cityMap[s.city] = (cityMap[s.city] || 0) + 1
    if (s.device) deviceMap[s.device] = (deviceMap[s.device] || 0) + 1
    if (s.browser) browserMap[s.browser] = (browserMap[s.browser] || 0) + 1
    if (s.source) {
      try { const u = new URL(s.source); sourceMap[u.hostname] = (sourceMap[u.hostname] || 0) + 1 } catch {}
    }
    
    const utm = s.utmSource || s.utmCampaign || s.utmMedium
    if (utm) utmMap[utm] = (utmMap[utm] || 0) + 1

    if (s.timeToComplete) {
      totalTime += s.timeToComplete
      timeCount++
    }
  }
  
  const avgTimeSeconds = timeCount > 0 ? Math.round(totalTime / timeCount) : 0
  const avgTimeStr = avgTimeSeconds > 60 
    ? `${Math.floor(avgTimeSeconds / 60)}m ${avgTimeSeconds % 60}s` 
    : `${avgTimeSeconds}s`
  const topCountries = Object.entries(countryMap).sort((a, b) => b[1] - a[1]).slice(0, 6)
    .map(([country, count]) => ({ country, count, pct: allSubmissions.length > 0 ? Math.round((count / allSubmissions.length) * 100) : 0 }))
  const topCities = Object.entries(cityMap).sort((a, b) => b[1] - a[1]).slice(0, 6)
    .map(([city, count]) => ({ city, count, pct: allSubmissions.length > 0 ? Math.round((count / allSubmissions.length) * 100) : 0 }))
  const devices = Object.entries(deviceMap).sort((a, b) => b[1] - a[1])
    .map(([device, count]) => ({ device, count, pct: allSubmissions.length > 0 ? Math.round((count / allSubmissions.length) * 100) : 0 }))
  const browsers = Object.entries(browserMap).sort((a, b) => b[1] - a[1]).slice(0, 5)
  const sources = Object.entries(sourceMap).sort((a, b) => b[1] - a[1]).slice(0, 5)
  const utms = Object.entries(utmMap).sort((a, b) => b[1] - a[1]).slice(0, 5)
  
  const fieldDropoffs = Object.entries(fieldInteracts)
    .sort((a, b) => b[1] - a[1]) // Sort by most interacts
    .map(([field, count], index, array) => {
      // Calculate drop-off based on the next field in the funnel (if it exists)
      const nextCount = index < array.length - 1 ? array[index + 1][1] : totalSubs
      const dropoffCount = Math.max(0, count - nextCount)
      const dropoffPct = count > 0 ? Math.round((dropoffCount / count) * 100) : 0
      return { field, count, dropoffCount, dropoffPct }
    })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href={`/forms/${form.id}/builder`}>
          <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground">
            <ArrowLeft className="w-4 h-4" /> Back to builder
          </Button>
        </Link>
        <div className="h-5 w-px bg-border-line" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-[20px] font-bold text-foreground truncate">{form.name}</h1>
            <Badge 
              variant="secondary"
              className={form.status === "published" ? "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 border-emerald-500/20" : ""}
            >{form.status}</Badge>
          </div>
          <p className="text-[12px] text-muted-foreground">Form analytics — last 30 days</p>
        </div>
        
        <Link href={`/api/v1/analytics/export?formId=${form.id}`} target="_blank">
          <Button variant="outline" size="sm" className="gap-2 bg-background/50 backdrop-blur-sm border-border-line">
            <Download className="w-4 h-4" /> Export CSV
          </Button>
        </Link>
      </div>

      {plan === "free" ? (
        <div className="flex flex-col items-center justify-center p-12 mt-8 text-center glass-panel rounded-xl border border-border">
          <div className="w-16 h-16 bg-accent-soft rounded-full flex items-center justify-center mb-6">
            <Lock className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-[20px] font-bold text-foreground mb-3">Advanced Analytics Locked</h2>
          <p className="text-[14px] text-muted-foreground max-w-[400px] mb-8">
            Upgrade to the Pro or Agency plan to unlock advanced insights including drop-off funnels, geographic data, and UTM campaign tracking.
          </p>
          <Link href="/billing">
            <Button size="lg" className="px-8 shadow-xl shadow-primary/20">Upgrade Now</Button>
          </Link>
        </div>
      ) : (
        <>
          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Views", value: form.views.toLocaleString(), icon: Eye, color: "text-primary", bg: "bg-accent-soft" },
          { label: "Total Submissions", value: totalSubs.toLocaleString(), icon: Inbox, color: "text-success", bg: "bg-success-soft" },
          { label: "Conversion Rate", value: cvr, icon: TrendingUp, color: "text-warning", bg: "bg-warning-soft" },
          { label: "Avg Time to Complete", value: avgTimeSeconds > 0 ? avgTimeStr : "—", icon: TrendingUp, color: "text-primary", bg: "bg-accent-soft" },
        ].map((stat) => (
          <Card key={stat.label} className="glass-panel hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[12px] font-medium text-muted-foreground uppercase tracking-wider">{stat.label}</span>
                <div className={`w-8 h-8 rounded-[8px] ${stat.bg} flex items-center justify-center`}>
                  <stat.icon className={`w-4 h-4 ${stat.color}`} />
                </div>
              </div>
              <p className="text-[28px] font-bold text-foreground leading-none">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* A/B Testing Stats */}
      {(variantViews.B > 0 || variantSubs.B > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="glass-panel border-primary/20 bg-primary/5">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[14px] font-semibold text-foreground">Variant A Performance</span>
                <Badge variant="outline" className="bg-background text-primary">Original</Badge>
              </div>
              <div className="flex items-center gap-6">
                <div>
                  <p className="text-[11px] text-muted-foreground uppercase">Views</p>
                  <p className="text-[20px] font-bold">{variantViews.A.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground uppercase">Conversions</p>
                  <p className="text-[20px] font-bold">{variantSubs.A.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground uppercase">Conv. Rate</p>
                  <p className="text-[20px] font-bold text-primary">{variantViews.A > 0 ? ((variantSubs.A / variantViews.A) * 100).toFixed(1) : 0}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="glass-panel border-success/20 bg-success/5">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[14px] font-semibold text-foreground">Variant B Performance</span>
                <Badge variant="outline" className="bg-background text-success">Challenger</Badge>
              </div>
              <div className="flex items-center gap-6">
                <div>
                  <p className="text-[11px] text-muted-foreground uppercase">Views</p>
                  <p className="text-[20px] font-bold">{variantViews.B.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground uppercase">Conversions</p>
                  <p className="text-[20px] font-bold">{variantSubs.B.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground uppercase">Conv. Rate</p>
                  <p className="text-[20px] font-bold text-success">{variantViews.B > 0 ? ((variantSubs.B / variantViews.B) * 100).toFixed(1) : 0}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Chart */}
      <Card className="glass-panel">
        <div className="p-5 border-b border-border">
          <h2 className="text-[15px] font-semibold text-foreground">Daily submissions — last 30 days</h2>
        </div>
        <CardContent className="p-5">
          <div className="flex items-end gap-1 h-[160px]">
            {chart.map((d) => (
              <div key={d.date} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group relative">
                <div
                  className="w-full rounded-t-[3px] bg-primary hover:bg-primary/80 transition-colors min-h-[2px]"
                  style={{ height: `${Math.max((d.count / maxCount) * 100, d.count > 0 ? 2 : 0)}%` }}
                />
                {d.count > 0 && (
                  <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-ink text-primary-foreground text-[10px] px-1.5 py-0.5 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 z-10 pointer-events-none">
                    {d.count} on {d.date.substring(5)}
                  </div>
                )}
                <span className="text-[9px] text-muted-foreground">{d.date.substring(8)}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      
      {/* Field Drop-offs Funnel */}
      <Card className="glass-panel">
        <div className="p-5 border-b border-border flex items-center gap-2">
          <BarChart2 className="w-4 h-4 text-muted-foreground" />
          <h2 className="text-[15px] font-semibold text-foreground">Field Drop-off Funnel</h2>
        </div>
        <div className="p-5">
          {fieldDropoffs.length === 0 ? (
            <p className="text-[13px] text-muted-foreground">No field interaction data yet. Data will appear as users interact with your form fields.</p>
          ) : (
            <div className="space-y-4">
              {fieldDropoffs.map((fd, i) => (
                <div key={fd.field} className="relative">
                  {i !== 0 && (
                    <div className="absolute -top-4 left-4 w-px h-4 bg-border-line" />
                  )}
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-accent-soft text-primary flex items-center justify-center text-[12px] font-bold shrink-0">
                      {i + 1}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-baseline mb-1">
                        <span className="text-[14px] font-medium text-foreground">{fd.field}</span>
                        <span className="text-[13px] text-muted-foreground">{fd.count} interacts</span>
                      </div>
                      <div className="h-2 bg-border-soft rounded-full overflow-hidden w-full relative">
                         <div className="h-full bg-primary absolute left-0" style={{ width: `${Math.max(5, (fd.count / fieldDropoffs[0].count) * 100)}%` }} />
                      </div>
                      {fd.dropoffCount > 0 && (
                        <p className="text-[12px] text-warning mt-1.5 flex items-center gap-1">
                          <TrendingUp className="w-3 h-3 rotate-180" />
                          {fd.dropoffCount} users ({fd.dropoffPct}%) dropped off here
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              
              {/* Final Submission Step */}
              <div className="relative pt-4">
                <div className="absolute top-0 left-4 w-px h-4 bg-border-line" />
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-success-soft text-success flex items-center justify-center shrink-0">
                    <Inbox className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-baseline">
                      <span className="text-[14px] font-medium text-foreground">Completed Submission</span>
                      <span className="text-[13px] text-success font-medium">{totalSubs} completes</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Breakdown grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Countries & Cities */}
        <div className="space-y-6">
          <Card className="glass-panel">
            <div className="p-5 border-b border-border flex items-center gap-2">
              <Globe className="w-4 h-4 text-muted-foreground" />
              <h2 className="text-[15px] font-semibold text-foreground">Top Countries</h2>
            </div>
            <div className="p-5 space-y-3">
              {topCountries.length === 0 ? (
                <p className="text-[13px] text-muted-foreground">No location data yet.</p>
              ) : topCountries.map((c) => (
                <div key={c.country} className="flex items-center gap-3">
                  <span className="text-[13px] text-foreground w-28 shrink-0 truncate">{c.country}</span>
                  <div className="flex-1 h-2 bg-border-soft rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: `${c.pct}%` }} />
                  </div>
                  <span className="text-[12px] text-muted-foreground w-16 text-right">{c.count} ({c.pct}%)</span>
                </div>
              ))}
            </div>
          </Card>
          
          <Card className="glass-panel">
            <div className="p-5 border-b border-border flex items-center gap-2">
              <Globe className="w-4 h-4 text-muted-foreground" />
              <h2 className="text-[15px] font-semibold text-foreground">Top Cities</h2>
            </div>
            <div className="p-5 space-y-3">
              {topCities.length === 0 ? (
                <p className="text-[13px] text-muted-foreground">No city data yet.</p>
              ) : topCities.map((c) => (
                <div key={c.city} className="flex items-center gap-3">
                  <span className="text-[13px] text-foreground w-28 shrink-0 truncate">{c.city}</span>
                  <div className="flex-1 h-2 bg-border-soft rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: `${c.pct}%` }} />
                  </div>
                  <span className="text-[12px] text-muted-foreground w-16 text-right">{c.count} ({c.pct}%)</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Devices */}
        <Card className="glass-panel">
          <div className="p-5 border-b border-border flex items-center gap-2">
            <Monitor className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-[15px] font-semibold text-foreground">Devices</h2>
          </div>
          <div className="p-5 space-y-3">
            {devices.length === 0 ? (
              <p className="text-[13px] text-muted-foreground">No device data yet.</p>
            ) : devices.map((d) => {
              const Icon = DEVICE_ICONS[d.device] || Monitor
              return (
                <div key={d.device} className="flex items-center gap-3">
                  <Icon className="w-4 h-4 text-muted-foreground shrink-0" />
                  <span className="text-[13px] text-foreground w-20 shrink-0">{d.device}</span>
                  <div className="flex-1 h-2 bg-border-soft rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: `${d.pct}%` }} />
                  </div>
                  <span className="text-[12px] text-muted-foreground w-16 text-right">{d.count} ({d.pct}%)</span>
                </div>
              )
            })}
          </div>
        </Card>

        {/* Browsers */}
        <Card className="glass-panel">
          <div className="p-5 border-b border-border">
            <h2 className="text-[15px] font-semibold text-foreground">Browsers</h2>
          </div>
          <div className="divide-y divide-border-line">
            {browsers.length === 0 ? (
              <div className="p-5 text-[13px] text-muted-foreground">No browser data yet.</div>
            ) : browsers.map(([browser, count]) => (
              <div key={browser} className="flex items-center justify-between px-5 py-3">
                <span className="text-[13px] text-foreground">{browser}</span>
                <span className="text-[12px] text-muted-foreground">{count} submissions</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Traffic Sources */}
        <Card className="glass-panel">
          <div className="p-5 border-b border-border">
            <h2 className="text-[15px] font-semibold text-foreground">Traffic Sources</h2>
          </div>
          <div className="divide-y divide-border-line">
            {sources.length === 0 ? (
              <div className="p-5 text-[13px] text-muted-foreground">No source data yet.</div>
            ) : sources.map(([source, count]) => (
              <div key={source} className="flex items-center justify-between px-5 py-3">
                <span className="text-[13px] text-foreground truncate max-w-[200px]">{source}</span>
                <span className="text-[12px] text-muted-foreground shrink-0">{count} submissions</span>
              </div>
            ))}
          </div>
        </Card>

        {/* UTM Campaigns */}
        <Card className="glass-panel lg:col-span-2">
          <div className="p-5 border-b border-border">
            <h2 className="text-[15px] font-semibold text-foreground">Top Campaigns (UTM)</h2>
          </div>
          <div className="divide-y divide-border-line">
            {utms.length === 0 ? (
              <div className="p-5 text-[13px] text-muted-foreground">No campaign tracking data yet. Enable UTM tracking on your links to see them here.</div>
            ) : utms.map(([utm, count]) => (
              <div key={utm} className="flex items-center justify-between px-5 py-3">
                <span className="text-[13px] text-foreground truncate max-w-sm">{utm}</span>
                <span className="text-[12px] text-muted-foreground shrink-0">{count} submissions</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
        </>
      )}
    </div>
  )
}
