"use client"

import { useState, useEffect } from "react"
import { Bell, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"

type Notification = {
  id: string
  title: string
  message: string
  type: string
  link?: string
  read: boolean
  createdAt: string
}

function timeAgo(dateString: string) {
  const date = new Date(dateString)
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (diffInSeconds < 60) return "just now"
  const diffInMinutes = Math.floor(diffInSeconds / 60)
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`
  const diffInHours = Math.floor(diffInMinutes / 60)
  if (diffInHours < 24) return `${diffInHours}h ago`
  const diffInDays = Math.floor(diffInHours / 24)
  return `${diffInDays}d ago`
}

export function Notifications() {
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  const fetchNotifications = async () => {
    try {
      const res = await fetch("/api/notifications")
      if (res.ok) {
        const data = await res.json()
        setNotifications(data)
      }
    } catch (e) {
      console.error("Failed to fetch notifications", e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchNotifications()
    // Poll every 30 seconds
    const interval = setInterval(fetchNotifications, 30000)
    return () => clearInterval(interval)
  }, [])

  const markAllAsRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    await fetch("/api/notifications", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}) // tenantId will be inferred
    })
  }

  const handleNotificationClick = async (notif: Notification) => {
    setOpen(false)
    
    // Mark this specific one as read
    if (!notif.read) {
      setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, read: true } : n))
      await fetch(`/api/notifications/${notif.id}/read`, { method: "PUT" })
    }

    if (notif.link) {
      router.push(notif.link)
    }
  }

  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <div className="relative">
      <button 
        onClick={() => {
          setOpen(!open)
          if (!open) fetchNotifications()
        }}
        className="relative p-2 text-muted-foreground hover:text-foreground transition-colors hover:bg-border-soft rounded-full"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full ring-2 ring-background" />
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-11 z-20 w-80 rounded-[10px] border border-border bg-background shadow-lg py-1">
            <div className="px-4 py-3 border-b border-border flex items-center justify-between">
              <h3 className="text-[14px] font-semibold text-foreground">Notifications</h3>
              {unreadCount > 0 && (
                <span className="text-[11px] font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                  {unreadCount} new
                </span>
              )}
            </div>
            
            <div className="max-h-[300px] overflow-y-auto">
              {loading && notifications.length === 0 ? (
                <div className="px-4 py-8 flex justify-center">
                  <Loader2 className="w-5 h-5 text-muted-foreground animate-spin" />
                </div>
              ) : notifications.length > 0 ? (
                notifications.map((notif) => (
                  <div 
                    key={notif.id} 
                    onClick={() => handleNotificationClick(notif)}
                    className="px-4 py-3 border-b border-border-soft last:border-0 hover:bg-border-soft/30 transition-colors cursor-pointer flex gap-3"
                  >
                    <div className="mt-1 shrink-0">
                      <div className={`w-2 h-2 rounded-full ${!notif.read ? 'bg-primary' : 'bg-transparent'}`} />
                    </div>
                    <div>
                      <p className={`text-[13px] ${!notif.read ? 'font-semibold text-foreground' : 'font-medium text-muted-foreground'}`}>
                        {notif.title}
                      </p>
                      <p className="text-[12px] text-muted-foreground mt-0.5 leading-snug">{notif.message}</p>
                      <p className="text-[10px] text-muted-foreground mt-1.5 font-medium">{timeAgo(notif.createdAt)}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="px-4 py-6 text-center text-muted-foreground text-[13px]">
                  No new notifications
                </div>
              )}
            </div>
            
            {notifications.length > 0 && unreadCount > 0 && (
              <div className="px-4 py-2 border-t border-border bg-border-soft/30 text-center">
                <button onClick={markAllAsRead} className="text-[12px] font-medium text-primary hover:underline">
                  Mark all as read
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
