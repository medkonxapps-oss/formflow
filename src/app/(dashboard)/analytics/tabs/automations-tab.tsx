import { Card, CardContent } from "@/components/ui/card"
import { Zap, CheckCircle2, Activity, ListOrdered } from "lucide-react"

export function AutomationsTab({ data, isPending, period }: { data: any, isPending: boolean, period: string }) {
  if (!data) return null

  const chartData = data.chartData || []
  const maxExecutions = Math.max(...chartData.map((d: any) => d.success + d.error), 1)

  const STATS = [
    {
      label: "Total Executions",
      value: data.totalExecutions?.toLocaleString("en-US") || "0",
      icon: Activity,
      color: "text-primary",
    },
    {
      label: "Success Rate",
      value: data.successRate || "—",
      icon: CheckCircle2,
      color: "text-success",
    },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {STATS.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-3">
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
                <span className="text-[12px] font-medium text-muted-foreground uppercase tracking-wider">{stat.label}</span>
              </div>
              <p className="text-[28px] font-bold text-foreground leading-none">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <div className="p-5 border-b border-border">
          <h2 className="text-[15px] font-semibold text-foreground">Automation Runs</h2>
          <p className="text-[12px] text-muted-foreground">Success vs Error breakdown — last {period} days</p>
        </div>
        <CardContent className="p-5">
          <div className={`flex items-end gap-1 h-[250px] transition-opacity ${isPending ? "opacity-40" : ""}`}>
            {chartData.length === 0 ? (
              <div className="w-full h-full flex items-center justify-center text-[13px] text-muted-foreground">
                No data available for this period.
              </div>
            ) : (
              chartData.map((d: any) => (
                <div key={d.date} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group relative">
                  <div className="w-full flex justify-center items-end gap-[1px] h-[85%]">
                    {/* Success Bar */}
                    <div
                      className="w-1/2 rounded-t-[2px] bg-success hover:bg-success/80 transition-colors min-h-[2px]"
                      style={{ height: `${Math.max((d.success / maxExecutions) * 100, d.success > 0 ? 2 : 0)}%` }}
                    />
                    {/* Error Bar */}
                    <div
                      className="w-1/2 rounded-t-[2px] bg-danger hover:bg-danger/80 transition-colors min-h-[2px]"
                      style={{ height: `${Math.max((d.error / maxExecutions) * 100, d.error > 0 ? 2 : 0)}%` }}
                    />
                  </div>
                  {/* Tooltip */}
                  {(d.success > 0 || d.error > 0) && (
                    <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-ink text-primary-foreground text-[10px] px-2 py-1 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                      <div>{d.success} Success</div>
                      <div>{d.error} Errors</div>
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
              <div className="w-3 h-3 rounded bg-success" />
              Success
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-danger" />
              Error
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <div className="p-5 border-b border-border flex items-center gap-2">
          <Zap className="w-4 h-4 text-muted-foreground" />
          <h2 className="text-[15px] font-semibold text-foreground">Most Triggered Automations</h2>
        </div>
        <div className={`transition-opacity ${isPending ? "opacity-40" : ""}`}>
          <div className="grid grid-cols-[1fr_100px_100px] gap-4 px-5 py-3 border-b border-border text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">
            <span>Rule Name</span>
            <span className="text-right">Executions</span>
            <span className="text-right">Success Rate</span>
          </div>
          <div className="divide-y divide-border-line">
            {!data.mostTriggered || data.mostTriggered.length === 0 ? (
              <div className="px-5 py-10 text-center text-[13px] text-muted-foreground">
                No automation executions yet.
              </div>
            ) : (
              data.mostTriggered.map((rule: any, i: number) => {
                const sr = rule.executions > 0 ? ((rule.successes / rule.executions) * 100).toFixed(0) + "%" : "—"
                return (
                  <div key={i} className="grid grid-cols-[1fr_100px_100px] gap-4 px-5 py-3.5 items-center hover:bg-border-soft/50 transition-colors">
                    <span className="text-[13px] font-medium text-foreground truncate">{rule.name}</span>
                    <span className="text-[13px] text-muted-foreground text-right">{rule.executions.toLocaleString()}</span>
                    <span className="text-[13px] text-muted-foreground text-right">{sr}</span>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}
