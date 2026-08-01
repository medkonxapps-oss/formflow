export default function IntegrationsLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-7 w-32 bg-border-soft rounded-[8px]" />
        <div className="h-4 w-56 bg-border-soft rounded-[6px]" />
      </div>
      <div className="flex gap-3 flex-wrap">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="h-8 w-20 bg-border-soft rounded-[6px]" />
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(9)].map((_, i) => (
          <div key={i} className="bg-background border border-border rounded-[12px] p-5 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-border-soft rounded-[8px]" />
              <div className="space-y-1.5">
                <div className="h-3.5 w-24 bg-border-soft rounded" />
                <div className="h-3 w-16 bg-border-soft rounded" />
              </div>
            </div>
            <div className="h-3 w-full bg-border-soft rounded" />
            <div className="h-3 w-4/5 bg-border-soft rounded" />
            <div className="h-8 w-full bg-border-soft rounded-[8px]" />
          </div>
        ))}
      </div>
    </div>
  )
}
