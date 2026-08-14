import { Card, CardContent } from "@/components/ui/card"
import { Eye, Inbox, BarChart3, TrendingUp, Globe, Monitor, Smartphone, Tablet } from "lucide-react"

const DEVICE_ICONS: Record<string, any> = {
  Desktop: Monitor,
  Mobile: Smartphone,
  Tablet: Tablet,
}

export function FormsTab({ data, isPending, period }: { data: any, isPending: boolean, period: string }) {
  if (!data) return null

  const chartData = data.chartData || []
  const maxSubmissions = Math.max(...chartData.map((d: any) => d.submissions), 1)
  const topCountries = data.topCountries || []
  const devices = data.devices || []

  const STATS = [
    {
      label: "Active Forms",
      value: data.activeForms?.toLocaleString("en-US") || "0",
      change: "published forms",
      icon: Eye,
      color: "text-primary",
    },
    {
      label: "Total Submissions",
      value: data.totalSubmissions?.toLocaleString("en-US") || "0",
      change: "all time",
      icon: Inbox,
      color: "text-success",
    },
    {
      label: `Submissions (${period}d)`,
      value: (data.periodSubmissions ?? 0).toLocaleString("en-US"),
      change: `${data.submissionDelta ?? "—"} vs prev period`,
      icon: BarChart3,
      color: "text-warning",
      deltaPositive: (data.submissionDelta ?? "0").startsWith("+"),
    },
    {
      label: "Conversion Rate",
      value: data.conversionRate || "—",
      change: "views → submissions",
      icon: TrendingUp,
      color: "text-primary",
    },
  ]

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {STATS.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-3">
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
                <span className="text-[12px] font-medium text-muted-foreground uppercase tracking-wider">{stat.label}</span>
              </div>
              <p className="text-[28px] font-bold text-foreground leading-none">{stat.value}</p>
              <p className={`text-[12px] mt-1 ${
                stat.change?.startsWith("+") ? "text-success" :
                stat.change?.startsWith("-") ? "text-danger" :
                "text-muted-foreground"
              }`}>
                {stat.change}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Chart */}
      <Card>
        <div className="p-5 border-b border-border">
          <h2 className="text-[15px] font-semibold text-foreground">Submissions over time</h2>
          <p className="text-[12px] text-muted-foreground">Daily breakdown — last {period} days</p>
        </div>
        <CardContent className="p-5">
          <div className={`flex items-end gap-1 h-[200px] transition-opacity ${isPending ? "opacity-40" : ""}`}>
            {chartData.length === 0 ? (
              <div className="w-full h-full flex items-center justify-center text-[13px] text-muted-foreground">
                No data available for this period.
              </div>
            ) : (
              chartData.map((d: any) => (
                <div key={d.date} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group relative">
                  <div
                    className="w-full rounded-t-[3px] bg-primary hover:bg-primary/80 transition-colors min-h-[2px]"
                    style={{ height: `${Math.max((d.submissions / maxSubmissions) * 100, d.submissions > 0 ? 2 : 0)}%` }}
                  />
                  {/* Tooltip */}
                  {d.submissions > 0 && (
                    <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-ink text-primary-foreground text-[10px] px-1.5 py-0.5 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                      {d.submissions} on {d.date.substring(5)}
                    </div>
                  )}
                  <span className="text-[9px] text-muted-foreground truncate max-w-full">
                    {parseInt(period) <= 14 ? d.date.substring(5) : d.date.substring(8)}
                  </span>
                </div>
              ))
            )}
          </div>
          <div className="flex items-center gap-4 mt-4 text-[12px] text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-primary" />
              Submissions
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Geo + Device */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="p-5 border-b border-border flex items-center gap-2">
            <Globe className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-[15px] font-semibold text-foreground">Top Countries</h2>
          </div>
          <div className="p-5 space-y-3">
            {topCountries.length === 0 ? (
              <p className="text-[13px] text-muted-foreground">No location data yet.</p>
            ) : (
              topCountries.map((c: any) => {
                let countryName = c.country
                try {
                  countryName = new Intl.DisplayNames(['en'], { type: 'region' }).of(c.country) || c.country
                } catch (e) {}
                
                return (
                  <div key={c.country} className="flex items-center gap-3">
                    <span className="text-[13px] text-foreground w-32 shrink-0 truncate" title={countryName}>{countryName}</span>
                    <div className="flex-1 h-2 bg-border-soft rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: `${c.pct}%` }} />
                    </div>
                    <span className="text-[12px] text-muted-foreground w-16 text-right">{c.count} ({c.pct}%)</span>
                  </div>
                )
              })
            )}
          </div>
        </Card>

        <Card>
          <div className="p-5 border-b border-border flex items-center gap-2">
            <Monitor className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-[15px] font-semibold text-foreground">Devices</h2>
          </div>
          <div className="p-5 space-y-4">
            {devices.length === 0 ? (
              <p className="text-[13px] text-muted-foreground">No device data yet.</p>
            ) : (
              devices.map((d: any) => {
                const Icon = DEVICE_ICONS[d.device] || Monitor
                return (
                  <div key={d.device} className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-[8px] bg-accent-soft flex items-center justify-center">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[13px] font-medium text-foreground">{d.device}</span>
                        <span className="text-[12px] text-muted-foreground">{d.count} ({d.pct}%)</span>
                      </div>
                      <div className="h-1.5 bg-border-soft rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full" style={{ width: `${d.pct}%` }} />
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
