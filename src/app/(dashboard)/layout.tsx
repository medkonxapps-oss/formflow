"use client"

import React, { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSession, signOut } from "next-auth/react"
import {
  LayoutDashboard, FileText, Inbox, BarChart3, Workflow,
  Blocks, CreditCard, Settings, Users, Code,
  Search, LogOut, Menu, X, Sparkles, Globe,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Toaster } from "@/components/ui/toast"
import { CommandPalette } from "@/components/ui/command-palette"
import { ThemeToggle } from "@/components/theme-toggle"
import { Notifications } from "@/components/notifications"
import { WorkspaceSwitcher } from "@/components/workspace-switcher"

const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, exact: true },
  { label: "Forms", href: "/forms", icon: FileText },
  { label: "Pages", href: "/pages", icon: Globe },
  { label: "Templates", href: "/templates", icon: Sparkles },
  { label: "Submissions", href: "/submissions", icon: Inbox },
  { label: "Analytics", href: "/analytics", icon: BarChart3 },
  { label: "Automation", href: "/automation", icon: Workflow },
  { label: "Integrations", href: "/integrations", icon: Blocks },
  { label: "Billing", href: "/billing", icon: CreditCard },
  { label: "Settings", href: "/settings", icon: Settings },
  { label: "Team", href: "/team", icon: Users },
  { label: "API", href: "/api-docs", icon: Code },
]

function NavLink({ item, pathname, onClick }: { item: typeof NAV_ITEMS[0]; pathname: string; onClick?: () => void }) {
  const isActive = item.exact ? pathname === item.href : pathname?.startsWith(item.href)
  return (
    <Link
      href={item.href}
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 px-3 py-2 rounded-[8px] text-[13px] font-medium transition-colors",
        isActive ? "bg-accent-soft text-primary" : "text-muted-foreground hover:bg-border-soft hover:text-foreground"
      )}
    >
      <item.icon className="w-4 h-4 shrink-0" />
      {item.label}
    </Link>
  )
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { data: session } = useSession()
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const initials = (session?.user?.name || session?.user?.email || "U")
    .split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()

  const currentLabel = NAV_ITEMS.find((item) =>
    item.exact ? pathname === item.href : pathname?.startsWith(item.href)
  )?.label || "Dashboard"

  // ── Full-page bypass: page editor takes over the entire screen ──────────
  const isPageEditor = /\/pages\/[^/]+\/edit/.test(pathname || "")
  if (isPageEditor) {
    return (
      <>
        <Toaster />
        {children}
      </>
    )
  }

  return (
    <div className="bg-primary-gradient min-h-screen flex items-center justify-center p-4">
      <div className="flex h-[calc(100vh-2rem)] w-full overflow-hidden bg-background text-foreground font-sans rounded-xl glass-panel">
        <Toaster />

        <aside className="w-[240px] border-r border-border bg-background hidden md:flex md:flex-col shrink-0">
          <div className="flex h-14 items-center px-5 border-b border-border">
            <Link href="/dashboard" className="flex items-center gap-2 text-foreground">
              <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center">
                <span className="text-primary-foreground text-[11px] font-bold">F</span>
              </div>
              <span className="font-semibold text-[15px]">FormFlow</span>
            </Link>
          </div>
          <div className="px-3 pb-2">
            <WorkspaceSwitcher />
          </div>
          <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.label} item={item} pathname={pathname} />
            ))}
          </nav>
          <div className="p-3 border-t border-border">
            <div className="flex items-center gap-2.5 px-3 py-2">
              <div className="w-7 h-7 rounded-full bg-accent-soft flex items-center justify-center text-primary text-[11px] font-semibold shrink-0">
                {initials}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[12px] font-medium text-foreground truncate">{session?.user?.name || "Account"}</p>
                <p className="text-[11px] text-muted-foreground truncate">{session?.user?.email}</p>
              </div>
              <div className="flex items-center">
                <ThemeToggle />
                <button onClick={() => signOut({ callbackUrl: "/login" })} className="p-2 text-muted-foreground hover:text-foreground transition-colors" title="Sign out">
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* Mobile Nav Drawer */}
        {mobileNavOpen && (
          <>
            <div className="fixed inset-0 z-40 bg-black/40 md:hidden" onClick={() => setMobileNavOpen(false)} />
            <div className="fixed inset-y-0 left-0 z-50 w-[260px] bg-background border-r border-border flex flex-col md:hidden">
              <div className="flex h-14 items-center justify-between px-5 border-b border-border">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center">
                    <span className="text-primary-foreground text-[11px] font-bold">F</span>
                  </div>
                  <span className="font-semibold text-[15px]">FormFlow</span>
                </div>
                <button onClick={() => setMobileNavOpen(false)} className="p-1 text-muted-foreground hover:text-foreground">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="px-3 pb-2">
                <WorkspaceSwitcher />
              </div>
              <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
                {NAV_ITEMS.map((item) => (
                  <NavLink key={item.label} item={item} pathname={pathname} onClick={() => setMobileNavOpen(false)} />
                ))}
              </nav>
              <div className="p-3 border-t border-border flex items-center justify-between">
                <button
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="flex items-center gap-2 px-3 py-2 text-[13px] text-muted-foreground hover:bg-border-soft rounded-[8px] transition-colors"
                >
                  <LogOut className="w-4 h-4" /> Sign out
                </button>
                <ThemeToggle />
              </div>
            </div>
          </>
        )}

        {/* Main */}
        <main className="flex-1 flex flex-col overflow-y-auto min-w-0">
          {/* Topbar */}
          <header className="h-14 border-b border-border bg-background flex items-center justify-between px-4 md:px-6 sticky top-0 z-10 shrink-0">
            <div className="flex items-center gap-3">
              <button onClick={() => setMobileNavOpen(true)} className="p-1.5 text-muted-foreground hover:text-foreground transition-colors md:hidden">
                <Menu className="w-5 h-5" />
              </button>
              <h1 className="text-[14px] font-semibold text-foreground">{currentLabel}</h1>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button
                className="hidden sm:flex items-center gap-2 px-3 py-1.5 text-[12px] text-muted-foreground hover:text-foreground bg-border-soft/50 hover:bg-border-soft rounded-md transition-colors"
                onClick={() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true }))}
              >
                <Search className="w-3.5 h-3.5" />
                <span className="hidden lg:block">Search</span>
              </button>

              <div className="hidden md:block">
                <Notifications />
              </div>

              <div className="relative hidden md:block">
                <button
                  onClick={() => setMenuOpen((v) => !v)}
                  className="w-8 h-8 bg-accent-soft rounded-full flex items-center justify-center text-primary text-[12px] font-semibold hover:bg-primary hover:text-primary-foreground transition-colors"
                >
                  {initials}
                </button>
                {menuOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                    <div className="absolute right-0 top-10 z-20 w-52 rounded-[10px] border border-border bg-background shadow-lg py-1">
                      <div className="px-3 py-2.5 border-b border-border">
                        <p className="text-[13px] font-medium text-foreground truncate">{session?.user?.name || "Account"}</p>
                        <p className="text-[12px] text-muted-foreground truncate">{session?.user?.email}</p>
                      </div>
                      <Link href="/settings" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-3 py-2 text-[13px] text-muted-foreground hover:bg-border-soft hover:text-foreground transition-colors">
                        <Settings className="w-3.5 h-3.5" /> Settings
                      </Link>
                      <button
                        onClick={() => { setMenuOpen(false); signOut({ callbackUrl: "/login" }) }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-[13px] text-muted-foreground hover:bg-border-soft hover:text-foreground transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5" /> Sign out
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </header>

          {/* Page Content */}
          <div className={cn(
            "w-full",
            pathname?.includes("/automation/") && pathname !== "/automation"
              ? "h-[calc(100vh-56px)] pb-0"
              : "p-4 md:p-8 max-w-6xl mx-auto pb-24"
          )}>
            {children}
          </div>
        </main>
      </div>
      <CommandPalette />
    </div>
  )
}
