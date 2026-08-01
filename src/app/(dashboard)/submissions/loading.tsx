export default function SubmissionsLoading() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-7 w-40 bg-border-soft rounded-[8px]" />
          <div className="h-4 w-56 bg-border-soft rounded-[6px]" />
        </div>
        <div className="h-9 w-28 bg-border-soft rounded-[8px]" />
      </div>
      <div className="h-9 w-72 bg-border-soft rounded-[8px]" />
      <div className="h-10 w-full bg-border-soft rounded-[8px]" />
      <div className="bg-background border border-border rounded-[12px] overflow-hidden">
        <div className="px-4 py-3 bg-border-soft/30 flex gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-3 w-16 bg-border-soft rounded flex-1" />
          ))}
        </div>
        {[...Array(8)].map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-4 py-3 border-b border-border">
            <div className="w-8 h-8 rounded-full bg-border-soft shrink-0" />
            <div className="flex-1 space-y-1.5">
              <div className="h-3 w-32 bg-border-soft rounded" />
              <div className="h-3 w-24 bg-border-soft rounded" />
            </div>
            <div className="h-3 w-20 bg-border-soft rounded" />
            <div className="h-3 w-16 bg-border-soft rounded" />
            <div className="h-5 w-12 bg-border-soft rounded-full" />
          </div>
        ))}
      </div>
    </div>
  )
}
