export default function BillingLoading() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="space-y-2">
        <div className="h-7 w-20 bg-border-soft rounded-[8px]" />
        <div className="h-4 w-48 bg-border-soft rounded-[6px]" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-background border border-border rounded-[12px] p-5 space-y-4">
          <div className="h-3 w-24 bg-border-soft rounded" />
          <div className="h-8 w-20 bg-border-soft rounded" />
          <div className="h-5 w-16 bg-border-soft rounded-full" />
          <div className="h-8 w-full bg-border-soft rounded-[8px]" />
        </div>
        <div className="lg:col-span-2 bg-background border border-border rounded-[12px] p-5 space-y-5">
          <div className="h-3 w-24 bg-border-soft rounded" />
          {[...Array(2)].map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="flex justify-between">
                <div className="h-3 w-20 bg-border-soft rounded" />
                <div className="h-3 w-16 bg-border-soft rounded" />
              </div>
              <div className="h-2 w-full bg-border-soft rounded-full" />
            </div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-background border border-border rounded-[12px] p-5 space-y-3">
            <div className="h-4 w-16 bg-border-soft rounded" />
            <div className="h-6 w-20 bg-border-soft rounded" />
            <div className="space-y-1.5">
              {[...Array(4)].map((_, j) => (
                <div key={j} className="h-3 w-full bg-border-soft rounded" />
              ))}
            </div>
            <div className="h-8 w-full bg-border-soft rounded-[8px]" />
          </div>
        ))}
      </div>
    </div>
  )
}
