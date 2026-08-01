export default function FormsLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-7 w-20 bg-border-soft rounded-[8px]" />
          <div className="h-4 w-48 bg-border-soft rounded-[6px]" />
        </div>
        <div className="h-9 w-32 bg-border-soft rounded-[8px]" />
      </div>
      <div className="h-9 w-64 bg-border-soft rounded-[8px]" />
      <div className="bg-background border border-border rounded-[12px] overflow-hidden">
        <div className="px-5 py-3 bg-border-soft/30 flex gap-4">
          {[...Array(7)].map((_, i) => (
            <div key={i} className="h-3 flex-1 bg-border-soft rounded" />
          ))}
        </div>
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-5 py-4 border-b border-border">
            <div className="flex-1 space-y-1.5">
              <div className="h-3 w-40 bg-border-soft rounded" />
              <div className="h-3 w-24 bg-border-soft rounded" />
            </div>
            <div className="h-5 w-16 bg-border-soft rounded-full" />
            <div className="h-3 w-10 bg-border-soft rounded" />
            <div className="h-3 w-10 bg-border-soft rounded" />
            <div className="h-3 w-10 bg-border-soft rounded" />
            <div className="h-3 w-20 bg-border-soft rounded" />
          </div>
        ))}
      </div>
    </div>
  )
}
