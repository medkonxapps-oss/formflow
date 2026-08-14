import { Card, CardContent } from "@/components/ui/card"
import { BarChart3, TrendingUp, Zap, Server } from "lucide-react"

export function OverviewTab({ data, isPending, period }: { data: any, isPending: boolean, period: string }) {
  if (!data) return null

  const maxTraffic = Math.max(...(data.chartData?.map((d: any) => Math.max(d.views, d.submissions)) || [1]))

  const STATS = [
    {
      label: "Total Traffic",
      value: data.totalViews?.toLocaleString("en-US") || "0",
      change: "page views",
      icon: BarChart3,
      color: "text-primary",
    },
    {
      label: "Total Conversions",
      value: data.totalConversions?.toLocaleString("en-US") || "0",
      change: "form submissions",
      icon: TrendingUp,
      color: "text-success",
    },
    {
      label: "Automation Success",
      value: `${data.automationSuccessRate}%`,
      change: "workflow executions",
      icon: Zap,
      color: "text-warning",
    },
    {
      label: "Integration Health",
      value: `${data.integrationHealth}%`,
      change: "API & webhooks",
      icon: Server,
      color: "text-primary",
    },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {STATS.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-3">
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
                <span className="text-[12px] font-medium text-muted-foreground uppercase tracking-wider">{stat.label}</span>
              </div>
              <p className="text-[28px] font-bold text-foreground leading-none">{stat.value}</p>
              <p className="text-[12px] mt-1 text-muted-foreground">
                {stat.change}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <div className="p-5 border-b border-border">
          <h2 className="text-[15px] font-semibold text-foreground">App Traffic Overview</h2>
          <p className="text-[12px] text-muted-foreground">Views vs Conversions — last {period} days</p>
        </div>
        <CardContent className="p-5">
          <div className={`flex items-end gap-1 h-[250px] transition-opacity ${isPending ? "opacity-40" : ""}`}>
            {!data.chartData || data.chartData.length === 0 ? (
              <div className="w-full h-full flex items-center justify-center text-[13px] text-muted-foreground">
                No data available for this period.
              </div>
            ) : (
              data.chartData.map((d: any) => (
                <div key={d.date} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group relative">
                  <div className="w-full flex justify-center items-end gap-[1px] h-[85%]">
                    {/* Views Bar */}
                    <div
                      className="w-1/2 rounded-t-[2px] bg-primary/40 hover:bg-primary/60 transition-colors min-h-[2px]"
                      style={{ height: `${Math.max((d.views / maxTraffic) * 100, d.views > 0 ? 2 : 0)}%` }}
                    />
                    {/* Conversions Bar */}
                    <div
                      className="w-1/2 rounded-t-[2px] bg-primary hover:bg-primary/80 transition-colors min-h-[2px]"
                      style={{ height: `${Math.max((d.submissions / maxTraffic) * 100, d.submissions > 0 ? 2 : 0)}%` }}
                    />
                  </div>
                  {/* Tooltip */}
                  {(d.views > 0 || d.submissions > 0) && (
                    <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-ink text-primary-foreground text-[10px] px-2 py-1 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                      <div>{d.views} Views</div>
                      <div>{d.submissions} Conversions</div>
                      <div className="text-[8px] opacity-70 mt-0.5">{d.date.substring(5)}</div>
                    </div>
                  )}
                  <span className="text-[9px] text-muted-foreground truncate max-w-full">
                    {parseInt(period) <= 14 ? d.date.substring(5) : d.date.substring(8)}
                  </span>
                </div>
              ))
            )}
          </div>
          <div className="flex items-center gap-4 mt-4 text-[12px] text-muted-foreground justify-center">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-primary/40" />
              Page Views
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-primary" />
              Conversions
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
