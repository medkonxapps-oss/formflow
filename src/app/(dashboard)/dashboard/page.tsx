import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  FileText, Users, BarChart3, TrendingUp,
  Plus, ArrowUpRight, Inbox, Eye, Zap,
} from "lucide-react"
import Link from "next/link"
import { getForms } from "@/actions/forms"
import { getSubmissions, getAnalytics } from "@/actions/submissions"
import { requireActiveTenant } from "@/lib/tenant"
import { checkFormCreationLimit } from "@/lib/limits"
import { TimeAgo } from "@/components/ui/time-ago"
export const metadata = { title: "Dashboard | FormFlow" }

function displayName(payload: any) {
  return payload?.name || payload?.fullName || payload?.firstName || "Unknown"
}
function displayEmail(payload: any) {
  return payload?.email || payload?.emailAddress || "No email"
}


export default async function DashboardPage() {
  const { tenantId } = await requireActiveTenant()
  const formLimit = await checkFormCreationLimit(tenantId)
  const [forms, submissions, analytics] = await Promise.all([
    getForms(),
    getSubmissions(),
    getAnalytics(30),
  ])

  const now = new Date()
  const todayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
  const yesterdayStart = new Date(todayStart.getTime() - 24 * 60 * 60 * 1000)

  const todaysLeads = submissions.filter((s) => new Date(s.createdAt) >= todayStart).length
  const yesterdaysLeads = submissions.filter((s) => {
    const d = new Date(s.createdAt)
    return d >= yesterdayStart && d < todayStart
  }).length
  const leadDelta = todaysLeads - yesterdaysLeads

  const monthStart = new Date(now); monthStart.setDate(monthStart.getDate() - 30)
  const monthlySubmissions = submissions.filter((s) => new Date(s.createdAt) >= monthStart).length

  const STATS = [
    {
      label: "Total Forms", value: String(forms.length),
      change: `${forms.filter((f) => f.status === "published").length} published`,
      changePositive: false, changeNegative: false,
      icon: FileText, color: "text-primary", bgColor: "bg-accent-soft",
    },
    {
      label: "Today's Leads", value: String(todaysLeads),
      change: leadDelta === 0 ? "same as yesterday" : leadDelta > 0 ? `+${leadDelta} vs yesterday` : `${leadDelta} vs yesterday`,
      changePositive: leadDelta > 0, changeNegative: leadDelta < 0,
      icon: Users, color: "text-success", bgColor: "bg-success-soft",
    },
    {
      label: "Monthly Submissions", value: monthlySubmissions.toLocaleString(),
      change: "last 30 days", changePositive: false, changeNegative: false,
      icon: BarChart3, color: "text-warning", bgColor: "bg-warning-soft",
    },
    {
      label: "Conversion Rate", value: analytics.conversionRate,
      change: "views → submissions", changePositive: false, changeNegative: false,
      icon: TrendingUp, color: "text-primary", bgColor: "bg-accent-soft",
    },
  ]

  const recentSubmissions = submissions.slice(0, 8)
  const topForms = [...forms].sort((a, b) => (b._count?.submissions || 0) - (a._count?.submissions || 0)).slice(0, 5)
  const newCount = submissions.filter((s) => s.status === "new").length

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold text-foreground">Dashboard</h1>
          <p className="text-[13px] text-muted-foreground mt-0.5">
            {now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {newCount > 0 && (
            <Link href="/submissions">
              <Button variant="secondary" size="sm" className="gap-1.5">
                <Inbox className="w-3.5 h-3.5" />{newCount} new
              </Button>
            </Link>
          )}
          {formLimit.allowed ? (
            <Link href="/forms">
              <Button className="gap-2"><Plus className="w-4 h-4" />Create Form</Button>
            </Link>
          ) : (
            <Button className="gap-2" disabled title="Limit reached - Upgrade to create more forms">
              <Plus className="w-4 h-4" />Create Form
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {STATS.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[12px] font-medium text-muted-foreground uppercase tracking-wider">{stat.label}</span>
                <div className={`w-8 h-8 rounded-[8px] ${stat.bgColor} flex items-center justify-center`}>
                  <stat.icon className={`w-4 h-4 ${stat.color}`} />
                </div>
              </div>
              <p className="text-[28px] font-bold text-foreground leading-none">{stat.value}</p>
              <p className={`text-[12px] mt-1 ${stat.changePositive ? "text-success" : stat.changeNegative ? "text-danger" : "text-muted-foreground"}`}>
                {stat.change}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-3">
          <div className="p-5 border-b border-border flex items-center justify-between">
            <div>
              <h2 className="text-[15px] font-semibold text-foreground">Recent Submissions</h2>
              <p className="text-[12px] text-muted-foreground">Latest across all forms</p>
            </div>
            <Link href="/submissions">
              <Button variant="ghost" size="sm" className="gap-1 text-[12px]">
                View all <ArrowUpRight className="w-3 h-3" />
              </Button>
            </Link>
          </div>
          <div className="divide-y divide-border-line">
            {recentSubmissions.length === 0 ? (
              <div className="px-5 py-10 text-center text-[13px] text-muted-foreground">
                No submissions yet. Publish a form and embed it to start collecting leads.
              </div>
            ) : recentSubmissions.map((sub: any) => (
              <div key={sub.id} className="px-5 py-3 flex items-center justify-between hover:bg-border-soft/30 transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-accent-soft flex items-center justify-center text-primary text-[12px] font-semibold shrink-0">
                    {displayName(sub.payload).charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className={`text-[13px] truncate ${sub.status === "new" ? "font-semibold text-foreground" : "font-medium text-foreground"}`}>
                        {displayName(sub.payload)}
                      </p>
                      {sub.status === "new" && <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />}
                    </div>
                    <p className="text-[12px] text-muted-foreground truncate">{displayEmail(sub.payload)}</p>
                  </div>
                </div>
                <div className="text-right shrink-0 ml-3">
                  <p className="text-[12px] text-muted-foreground truncate max-w-[120px]">{sub.form?.name || "—"}</p>
                  <div className="flex items-center justify-end gap-2 mt-0.5">
                    <Badge variant="outline" className={`text-[10px] uppercase font-bold border-0 ${sub.status === "new" ? "bg-primary-soft text-primary" : "bg-border-soft text-muted-foreground"}`}>
                      {sub.status}
                    </Badge>
                    <div className="text-[11px] text-muted-foreground"><TimeAgo date={sub.createdAt} /></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <div className="p-5 border-b border-border flex items-center justify-between">
            <div>
              <h2 className="text-[15px] font-semibold text-foreground">Top Forms</h2>
              <p className="text-[12px] text-muted-foreground">By submission count</p>
            </div>
            <Link href="/forms">
              <Button variant="ghost" size="sm" className="gap-1 text-[12px]">
                View all <ArrowUpRight className="w-3 h-3" />
              </Button>
            </Link>
          </div>
          <div className="divide-y divide-border-line">
            {topForms.length === 0 ? (
              <div className="px-5 py-10 text-center text-[13px] text-muted-foreground">No forms yet.</div>
            ) : topForms.map((form: any) => {
              const subCount = form._count?.submissions || 0
              const cvr = form.views > 0 ? `${((subCount / form.views) * 100).toFixed(1)}%` : "—"
              return (
                <Link href={`/forms/${form.id}/builder`} key={form.id} className="block px-5 py-3.5 hover:bg-border-soft/30 transition-colors">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-[13px] font-medium text-foreground truncate max-w-[160px]">{form.name}</p>
                    <Badge 
                      variant="secondary" 
                      className={`shrink-0 ${form.status === "published" ? "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 border-emerald-500/20" : ""}`}
                    >{form.status}</Badge>
                  </div>
                  <div className="flex gap-4 text-[12px] text-muted-foreground">
                    <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{(form.views || 0).toLocaleString()}</span>
                    <span className="flex items-center gap-1"><Inbox className="w-3 h-3" />{subCount}</span>
                    <span className="flex items-center gap-1"><Zap className="w-3 h-3" />{cvr}</span>
                  </div>
                </Link>
              )
            })}
          </div>
        </Card>
      </div>
    </div>
  )
}
