export default function AnalyticsLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-7 w-28 bg-border-soft rounded-[8px]" />
          <div className="h-4 w-56 bg-border-soft rounded-[6px]" />
        </div>
        <div className="h-9 w-36 bg-border-soft rounded-[8px]" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-background border border-border rounded-[12px] p-5 space-y-3">
            <div className="h-3 w-24 bg-border-soft rounded" />
            <div className="h-8 w-16 bg-border-soft rounded" />
            <div className="h-3 w-20 bg-border-soft rounded" />
          </div>
        ))}
      </div>
      <div className="bg-background border border-border rounded-[12px] overflow-hidden">
        <div className="p-5 border-b border-border space-y-1">
          <div className="h-4 w-40 bg-border-soft rounded" />
          <div className="h-3 w-56 bg-border-soft rounded" />
        </div>
        <div className="p-5">
          <div className="h-[200px] bg-border-soft/40 rounded-[8px]" />
        </div>
      </div>
    </div>
  )
}
