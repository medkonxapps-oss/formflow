import { Card, CardContent } from "@/components/ui/card"
import { Server, Activity, CheckCircle2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"

export function IntegrationsTab({ data, isPending }: { data: any, isPending: boolean }) {
  if (!data) return null

  const STATS = [
    {
      label: "Total API Calls",
      value: data.totalCalls?.toLocaleString("en-US") || "0",
      icon: Activity,
      color: "text-primary",
    },
    {
      label: "Delivery Success Rate",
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
        <div className="p-5 border-b border-border flex items-center gap-2">
          <Server className="w-4 h-4 text-muted-foreground" />
          <h2 className="text-[15px] font-semibold text-foreground">Top Integrations Usage</h2>
        </div>
        <div className={`transition-opacity ${isPending ? "opacity-40" : ""}`}>
          <div className="grid grid-cols-[1fr_120px_100px_100px] gap-4 px-5 py-3 border-b border-border text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">
            <span>Integration Name</span>
            <span>Type</span>
            <span className="text-right">Calls</span>
            <span className="text-right">Errors</span>
          </div>
          <div className="divide-y divide-border-line">
            {!data.topIntegrations || data.topIntegrations.length === 0 ? (
              <div className="px-5 py-10 text-center text-[13px] text-muted-foreground">
                No integration usage data yet.
              </div>
            ) : (
              data.topIntegrations.map((int: any, i: number) => (
                <div key={i} className="grid grid-cols-[1fr_120px_100px_100px] gap-4 px-5 py-3.5 items-center hover:bg-border-soft/50 transition-colors">
                  <span className="text-[13px] font-medium text-foreground truncate">{int.name}</span>
                  <span>
                    <Badge variant="secondary" className="text-[10px] capitalize bg-accent-soft text-primary">{int.type}</Badge>
                  </span>
                  <span className="text-[13px] text-muted-foreground text-right">{int.calls.toLocaleString()}</span>
                  <span className={`text-[13px] text-right ${int.errors > 0 ? "text-danger" : "text-muted-foreground"}`}>
                    {int.errors.toLocaleString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}
