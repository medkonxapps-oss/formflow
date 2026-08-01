export default function AutomationLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-7 w-32 bg-border-soft rounded-[8px]" />
          <div className="h-4 w-64 bg-border-soft rounded-[6px]" />
        </div>
        <div className="h-9 w-32 bg-border-soft rounded-[8px]" />
      </div>
      {[...Array(3)].map((_, i) => (
        <div key={i} className="bg-background border border-border rounded-[12px] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-border-soft rounded-[8px]" />
              <div className="space-y-1.5">
                <div className="h-3.5 w-32 bg-border-soft rounded" />
                <div className="h-3 w-24 bg-border-soft rounded" />
              </div>
            </div>
            <div className="w-9 h-5 bg-border-soft rounded-full" />
          </div>
          <div className="flex gap-2">
            <div className="h-5 w-12 bg-border-soft rounded" />
            <div className="h-5 w-32 bg-border-soft rounded-full" />
            <div className="h-5 w-24 bg-border-soft rounded-full" />
          </div>
        </div>
      ))}
    </div>
  )
}
