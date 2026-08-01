export default function SettingsLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-7 w-24 bg-border-soft rounded-[8px]" />
        <div className="h-4 w-64 bg-border-soft rounded-[6px]" />
      </div>
      <div className="flex gap-2">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-8 w-24 bg-border-soft rounded-[6px]" />
        ))}
      </div>
      <div className="bg-background border border-border rounded-[12px] p-6 space-y-5">
        <div className="flex items-center gap-4 pb-4 border-b border-border">
          <div className="w-16 h-16 rounded-full bg-border-soft" />
          <div className="space-y-2">
            <div className="h-4 w-32 bg-border-soft rounded" />
            <div className="h-3 w-48 bg-border-soft rounded" />
          </div>
        </div>
        {[...Array(3)].map((_, i) => (
          <div key={i} className="space-y-1.5">
            <div className="h-3 w-20 bg-border-soft rounded" />
            <div className="h-9 w-full bg-border-soft rounded-[8px]" />
          </div>
        ))}
      </div>
    </div>
  )
}
