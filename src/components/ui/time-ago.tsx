"use client"

import React, { useEffect, useState } from "react"

function formatTimeAgo(date: Date) {
  const diffMs = Date.now() - new Date(date).getTime()
  const mins = Math.floor(diffMs / 60000)
  if (mins < 1) return "just now"
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

export function TimeAgo({ date }: { date: Date | string }) {
  const [formatted, setFormatted] = useState(() => formatTimeAgo(new Date(date)))

  useEffect(() => {
    // Update immediately in case of SSR mismatch
    setFormatted(formatTimeAgo(new Date(date)))

    // Update every minute
    const interval = setInterval(() => {
      setFormatted(formatTimeAgo(new Date(date)))
    }, 60000)

    return () => clearInterval(interval)
  }, [date])

  return <span suppressHydrationWarning>{formatted}</span>
}
