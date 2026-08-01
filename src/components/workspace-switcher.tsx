"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { ChevronDown, Plus, Check, Building2, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { listMyWorkspaces, getActiveWorkspaceId, switchWorkspace } from "@/actions/workspace"

interface Workspace {
  id: string
  name: string
  plan: string
  role: string
}

const PLAN_COLORS: Record<string, string> = {
  free: "bg-border-soft text-muted-foreground",
  starter: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  pro: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400",
  agency: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
}

export function WorkspaceSwitcher({ activeTenantId }: { activeTenantId?: string }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [workspaces, setWorkspaces] = useState<Workspace[]>([])
  const [currentId, setCurrentId] = useState<string | null>(activeTenantId || null)
  const [switching, setSwitching] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      listMyWorkspaces(),
      activeTenantId ? Promise.resolve(activeTenantId) : getActiveWorkspaceId()
    ]).then(([ws, activeId]) => {
      setWorkspaces(ws as Workspace[])
      
      // If we got an activeId, set it. Otherwise fallback to first workspace
      if (activeId) {
        setCurrentId(activeId)
      } else if (!currentId && ws.length > 0) {
        setCurrentId(ws[0].id)
      }
      
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [activeTenantId]) // eslint-disable-line react-hooks/exhaustive-deps

  const current = workspaces.find((w) => w.id === currentId) || workspaces[0]

  const switchTo = async (tenantId: string) => {
    if (tenantId === currentId || switching) return
    setSwitching(true)
    setOpen(false)
    try {
      await switchWorkspace(tenantId)
      window.location.href = "/"
    } catch (error) {
      console.error("Failed to switch workspace", error)
    } finally {
      setSwitching(false)
    }
  }

  if (loading) {
    return (
      <div className="h-8 w-36 rounded-[8px] bg-border-soft animate-pulse" />
    )
  }

  if (workspaces.length <= 1 && !loading) {
    // Single workspace — just show the name, no switcher needed
    return (
      <div className="flex items-center gap-1.5 px-2 py-1 rounded-[8px] text-[12px] font-medium text-foreground max-w-[160px]">
        <Building2 className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
        <span className="truncate">{current?.name || "Workspace"}</span>
      </div>
    )
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 px-2 py-1.5 rounded-[8px] border border-border hover:bg-border-soft transition-colors text-[12px] font-medium text-foreground max-w-[200px] group"
      >
        {switching ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground shrink-0" />
        ) : (
          <Building2 className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
        )}
        <span className="truncate flex-1">{current?.name || "Workspace"}</span>
        <ChevronDown className={cn("w-3.5 h-3.5 text-muted-foreground shrink-0 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full mt-1.5 z-40 w-64 rounded-[12px] border border-border bg-background shadow-xl py-1.5 overflow-hidden">
            {/* Workspaces list */}
            <div className="px-2 pt-1 pb-0.5">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground px-2 mb-1">
                Your Workspaces
              </p>
            </div>
            <div className="max-h-48 overflow-y-auto">
              {workspaces.map((ws) => (
                <button
                  key={ws.id}
                  onClick={() => switchTo(ws.id)}
                  className="w-full flex items-center gap-2 px-3 py-2 hover:bg-border-soft transition-colors text-left"
                >
                  <div className="w-6 h-6 rounded-md bg-primary/10 text-primary flex items-center justify-center text-[11px] font-bold shrink-0">
                    {ws.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-foreground truncate">{ws.name}</p>
                    <p className="text-[10px] text-muted-foreground capitalize">{ws.role}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className={cn("text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded-full", PLAN_COLORS[ws.plan] || PLAN_COLORS.free)}>
                      {ws.plan}
                    </span>
                    {ws.id === currentId && <Check className="w-3.5 h-3.5 text-primary" />}
                  </div>
                </button>
              ))}
            </div>
            {/* Create new workspace */}
            <div className="border-t border-border mt-1 pt-1">
              <button
                onClick={() => { setOpen(false); router.push("/settings?tab=workspaces") }}
                className="w-full flex items-center gap-2 px-3 py-2 hover:bg-border-soft transition-colors text-[12px] text-muted-foreground hover:text-foreground"
              >
                <Plus className="w-3.5 h-3.5" />
                New workspace
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
