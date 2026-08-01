export default function DashboardLoading() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-7 w-32 bg-border-soft rounded-[8px]" />
          <div className="h-4 w-48 bg-border-soft rounded-[6px]" />
        </div>
        <div className="h-9 w-32 bg-border-soft rounded-[8px]" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-background border border-border rounded-[12px] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="h-3 w-24 bg-border-soft rounded" />
              <div className="w-8 h-8 bg-border-soft rounded-[8px]" />
            </div>
            <div className="h-8 w-16 bg-border-soft rounded" />
            <div className="h-3 w-20 bg-border-soft rounded" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 bg-background border border-border rounded-[12px] overflow-hidden">
          <div className="p-5 border-b border-border">
            <div className="h-4 w-36 bg-border-soft rounded" />
          </div>
          {[...Array(5)].map((_, i) => (
            <div key={i} className="px-5 py-3 flex items-center gap-3 border-b border-border">
              <div className="w-8 h-8 rounded-full bg-border-soft shrink-0" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3 w-32 bg-border-soft rounded" />
                <div className="h-3 w-24 bg-border-soft rounded" />
              </div>
            </div>
          ))}
        </div>
        <div className="lg:col-span-2 bg-background border border-border rounded-[12px] overflow-hidden">
          <div className="p-5 border-b border-border">
            <div className="h-4 w-24 bg-border-soft rounded" />
          </div>
          {[...Array(4)].map((_, i) => (
            <div key={i} className="px-5 py-4 border-b border-border space-y-2">
              <div className="h-3 w-40 bg-border-soft rounded" />
              <div className="h-3 w-24 bg-border-soft rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
