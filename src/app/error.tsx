"use client"

import { useEffect } from "react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error("Global error:", error)
  }, [error])

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="text-center max-w-md space-y-4">
        <div className="w-16 h-16 rounded-full bg-danger-soft flex items-center justify-center mx-auto">
          <span className="text-danger text-2xl font-bold">!</span>
        </div>
        <h1 className="text-[24px] font-bold text-foreground">Something went wrong</h1>
        <p className="text-[14px] text-muted-foreground">
          {error.message || "An unexpected error occurred. Our team has been notified."}
        </p>
        {error.digest && (
          <p className="text-[11px] text-muted-foreground font-mono">Error ID: {error.digest}</p>
        )}
        <div className="flex gap-3 justify-center pt-2">
          <Button variant="secondary" onClick={reset}>Try again</Button>
          <Link href="/dashboard"><Button>Go to Dashboard</Button></Link>
        </div>
      </div>
    </div>
  )
}
