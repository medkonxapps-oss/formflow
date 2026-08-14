import { Card, CardContent } from "@/components/ui/card"
import { FileText, Users, Eye, TrendingUp } from "lucide-react"

export function PagesTab({ data, isPending }: { data: any, isPending: boolean }) {
  if (!data) return null

  const STATS = [
    {
      label: "Total Page Views",
      value: data.totalViews?.toLocaleString("en-US") || "0",
      icon: Eye,
      color: "text-primary",
    },
    {
      label: "Unique Visitors",
      value: data.uniqueVisitors?.toLocaleString("en-US") || "0",
      icon: Users,
      color: "text-success",
    },
    {
      label: "Avg Bounce Rate",
      value: data.bounceRate || "—",
      icon: TrendingUp,
      color: "text-warning",
    },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
          <FileText className="w-4 h-4 text-muted-foreground" />
          <h2 className="text-[15px] font-semibold text-foreground">Top Performing Pages</h2>
        </div>
        <div className={`transition-opacity ${isPending ? "opacity-40" : ""}`}>
          <div className="grid grid-cols-[1fr_100px] gap-4 px-5 py-3 border-b border-border text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">
            <span>Page Title</span>
            <span className="text-right">Views</span>
          </div>
          <div className="divide-y divide-border-line">
            {!data.topPages || data.topPages.length === 0 ? (
              <div className="px-5 py-10 text-center text-[13px] text-muted-foreground">
                No page data yet. Publish a page to see stats.
              </div>
            ) : (
              data.topPages.map((page: any, i: number) => (
                <div key={i} className="grid grid-cols-[1fr_100px] gap-4 px-5 py-3.5 items-center hover:bg-border-soft/50 transition-colors">
                  <span className="text-[13px] font-medium text-foreground truncate">{page.title}</span>
                  <span className="text-[13px] text-muted-foreground text-right">{page.views.toLocaleString()}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}
