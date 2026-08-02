"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"
import { useSession } from "next-auth/react"
import {
  getWorkspace, updateWorkspace, updateProfile, updateCustomDomain,
  getApiKeys, createApiKey, revokeApiKey, getSecuritySettings
} from "@/actions/settings"
import { getWebhooks, createWebhook, deleteWebhook, toggleWebhook } from "@/actions/webhooks"
import { listMyWorkspaces, createWorkspace, transferOwnership } from "@/actions/workspace"
import { Save, Loader2, Key, Copy, Trash2, Check, User, Plus, Building2, ArrowRightLeft, Crown, ShieldAlert, ShieldCheck } from "lucide-react"
import { cn } from "@/lib/utils"

export default function SettingsPage() {
  const { data: session } = useSession()
  const searchParams = useSearchParams()
  const defaultTab = searchParams?.get("tab") || "profile"

  return (
    <div className="bg-primary-gradient min-h-screen flex items-center justify-center p-8">
      <div className="space-y-6 glass-panel p-6 rounded-[12px] max-w-4xl w-full">
      <div>
        <h1 className="text-[22px] font-bold text-foreground">Settings</h1>
        <p className="text-[13px] text-muted-foreground mt-0.5">Manage your account and workspace preferences</p>
      </div>

      <Tabs defaultValue={defaultTab} className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="workspace">Workspace</TabsTrigger>
          <TabsTrigger value="workspaces">All Workspaces</TabsTrigger>
          <TabsTrigger value="api">API Keys</TabsTrigger>
          <TabsTrigger value="webhooks">Webhooks</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
        </TabsList>
        
        <TabsContent value="profile">
          <ProfileTab session={session} />
        </TabsContent>
        <TabsContent value="security">
          <SecurityTab />
        </TabsContent>
        <TabsContent value="workspace">
          <WorkspaceTab />
        </TabsContent>
        <TabsContent value="workspaces">
          <WorkspacesTab />
        </TabsContent>
        <TabsContent value="api">
          <ApiKeysTab />
        </TabsContent>
        <TabsContent value="webhooks">
          <WebhooksTab />
        </TabsContent>
        <TabsContent value="notifications">
          <NotificationsTab />
        </TabsContent>
      </Tabs>
      </div>
    </div>
  )
}

function ProfileTab({ session }: { session: any }) {
  const [name, setName] = useState(session?.user?.name || "")
  const [isSaving, setIsSaving] = useState(false)
  const { addToast } = useToast()

  useEffect(() => {
    if (session?.user?.name) setName(session.user.name)
  }, [session])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await updateProfile({ name })
      addToast({ type: "success", title: "Profile updated" })
    } catch {
      addToast({ type: "error", title: "Couldn't update profile" })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Card>
      <CardContent className="p-6 space-y-5">
        <div className="flex items-center gap-4 pb-4 border-b border-border">
          <div className="w-16 h-16 rounded-full bg-accent-soft flex items-center justify-center text-primary text-xl font-bold">
            {(name || session?.user?.email || "U").charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-[14px] font-semibold text-foreground">{name || "—"}</p>
            <p className="text-[12px] text-muted-foreground">{session?.user?.email}</p>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Display name</Label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
          />
        </div>

        <div className="space-y-1.5">
          <Label>Email address</Label>
          <Input value={session?.user?.email || ""} disabled />
          <p className="text-[12px] text-muted-foreground">Email cannot be changed here.</p>
        </div>

        <div className="pt-2">
          <Button className="gap-2" onClick={handleSave} disabled={isSaving}>
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function SecurityTab() {
  const [enabled, setEnabled] = useState(false)
  const [loading, setLoading] = useState(true)
  const [setupMode, setSetupMode] = useState(false)
  const [qrUri, setQrUri] = useState("")
  const [secret, setSecret] = useState("")
  const [code, setCode] = useState("")
  const [verifyLoading, setVerifyLoading] = useState(false)
  const { addToast } = useToast()

  useEffect(() => {
    getSecuritySettings().then(res => {
      if (res) setEnabled(res.twoFactorEnabled)
      setLoading(false)
    })
  }, [])

  const handleStartSetup = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/2fa/generate", { method: "POST" })
      const data = await res.json()
      if (data.success) {
        setQrUri(data.uri)
        setSecret(data.secret)
        setSetupMode(true)
      } else {
        addToast({ type: "error", title: "Failed to generate 2FA setup" })
      }
    } catch (e) {
      addToast({ type: "error", title: "An error occurred" })
    }
    setLoading(false)
  }

  const handleVerify = async () => {
    setVerifyLoading(true)
    try {
      const res = await fetch("/api/2fa/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code })
      })
      const data = await res.json()
      if (data.success) {
        setEnabled(true)
        setSetupMode(false)
        setCode("")
        addToast({ type: "success", title: "Two-Factor Authentication enabled!" })
      } else {
        addToast({ type: "error", title: data.error || "Invalid verification code" })
      }
    } catch (e) {
      addToast({ type: "error", title: "An error occurred" })
    }
    setVerifyLoading(false)
  }

  const handleDisable = async () => {
    if (!confirm("Are you sure you want to disable 2FA? This will reduce your account security.")) return
    setLoading(true)
    try {
      const res = await fetch("/api/2fa/verify", { method: "DELETE" })
      const data = await res.json()
      if (data.success) {
        setEnabled(false)
        addToast({ type: "success", title: "Two-Factor Authentication disabled." })
      }
    } catch (e) {
      addToast({ type: "error", title: "An error occurred" })
    }
    setLoading(false)
  }

  if (loading && !setupMode) return <div className="text-sm text-muted-foreground">Loading...</div>

  return (
    <Card>
      <CardContent className="p-6 space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            {enabled ? <ShieldCheck className="w-5 h-5 text-success" /> : <ShieldAlert className="w-5 h-5 text-muted-foreground" />}
            Two-Factor Authentication
          </h2>
          <p className="text-[13px] text-muted-foreground mt-1">
            Add an extra layer of security to your account by requiring a verification code when signing in.
          </p>
        </div>

        {enabled ? (
          <div className="flex items-center justify-between border border-border p-4 rounded-md bg-accent-soft">
            <div className="text-sm text-success font-medium flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-success"></div>
              2FA is currently enabled
            </div>
            <Button variant="outline" size="sm" onClick={handleDisable} disabled={loading}>
              Disable 2FA
            </Button>
          </div>
        ) : !setupMode ? (
          <div className="pt-2">
            <Button onClick={handleStartSetup} disabled={loading}>
              Setup 2FA
            </Button>
          </div>
        ) : (
          <div className="border border-border p-5 rounded-md space-y-4">
            <h3 className="font-semibold text-sm">Scan this QR Code</h3>
            <p className="text-xs text-muted-foreground">
              Use Google Authenticator, Authy, or your preferred TOTP app to scan the code below.
            </p>
            <div className="bg-white p-2 inline-block rounded-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(qrUri)}`} alt="2FA QR Code" width={160} height={160} />
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Or enter this code manually:</p>
              <code className="bg-accent-soft px-2 py-1 rounded text-sm font-mono">{secret}</code>
            </div>
            <div className="pt-4 border-t border-border max-w-sm space-y-2">
              <Label htmlFor="verify-code">Verify Code</Label>
              <div className="flex gap-2">
                <Input 
                  id="verify-code" 
                  value={code} 
                  onChange={e => setCode(e.target.value)} 
                  placeholder="123456" 
                  maxLength={6} 
                />
                <Button onClick={handleVerify} disabled={verifyLoading || code.length !== 6}>
                  {verifyLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify"}
                </Button>
                <Button variant="ghost" onClick={() => setSetupMode(false)}>Cancel</Button>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function WorkspaceTab() {
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState("")
  const [slug, setSlug] = useState("")
  const [plan, setPlan] = useState("")
  const [customDomain, setCustomDomain] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const { addToast } = useToast()

  useEffect(() => {
    getWorkspace().then((ws: any) => {
      setName(ws?.name || "")
      setSlug(ws?.slug || "")
      setPlan(ws?.plan || "free")
      setCustomDomain(ws?.domain || "")
      setLoading(false)
    })
  }, [])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await updateWorkspace({ name })
      if (plan === "agency") {
        await updateCustomDomain({ domain: customDomain || null })
      }
      addToast({ type: "success", title: "Workspace updated" })
    } catch (err: any) {
      addToast({ type: "error", title: err.message || "Couldn't save changes" })
    } finally {
      setIsSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-muted-foreground">
        <Loader2 className="w-5 h-5 animate-spin" />
      </div>
    )
  }

  return (
    <Card>
      <CardContent className="p-6 space-y-5">
        <div className="space-y-1.5">
          <Label>Workspace name</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Workspace slug</Label>
          <Input value={slug} disabled />
          <p className="text-[12px] text-muted-foreground">Used in URLs — can't be changed after creation.</p>
        </div>
        <div className="space-y-1.5">
          <Label>Current plan</Label>
          <Input value={plan.charAt(0).toUpperCase() + plan.slice(1)} disabled />
        </div>
        <div className="space-y-1.5">
          <Label>Custom domain <span className="text-[11px] text-muted-foreground ml-1">(Agency plan)</span></Label>
          <Input 
            value={customDomain} 
            onChange={(e) => setCustomDomain(e.target.value)}
            placeholder="forms.youragency.com" 
            disabled={plan !== "agency"} 
          />
          <p className="text-[12px] text-muted-foreground">
            {plan === "agency" 
              ? "Map this domain to your workspace. CNAME must point to formflow.app." 
              : "White-label custom domain — available on Agency plan."}
          </p>
        </div>
        <div className="pt-2">
          <Button className="gap-2" onClick={handleSave} disabled={isSaving}>
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function ApiKeysTab() {
  const [keys, setKeys] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [newKey, setNewKey] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const { addToast } = useToast()

  const load = () => {
    setLoading(true)
    getApiKeys().then(setKeys).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleCreate = async () => {
    setIsCreating(true)
    try {
      const key = await createApiKey(`Key ${keys.length + 1}`)
      setNewKey(key)
      load()
      addToast({ type: "success", title: "API key created — copy it now!" })
    } catch {
      addToast({ type: "error", title: "Couldn't create API key" })
    } finally {
      setIsCreating(false)
    }
  }

  const handleRevoke = async (id: string) => {
    try {
      await revokeApiKey(id)
      addToast({ type: "success", title: "API key revoked" })
      if (newKey) setNewKey(null)
      load()
    } catch {
      addToast({ type: "error", title: "Couldn't revoke key" })
    }
  }

  const copy = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 1500)
  }

  return (
    <Card>
      <CardContent className="p-6 space-y-5">
        {newKey && (
          <div className="rounded-[8px] border border-warning/30 bg-warning-soft p-4 space-y-2">
            <p className="text-[12.5px] font-medium text-[#78350f]">⚠ Copy this key now — you won't see it again.</p>
            <div className="flex items-center gap-2">
              <code className="flex-1 text-[12px] bg-background border border-border rounded-[6px] px-3 py-2 font-mono overflow-x-auto">
                {newKey}
              </code>
              <Button size="sm" variant="secondary" onClick={() => copy(newKey, "new")} className="gap-1">
                {copiedId === "new" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              </Button>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between">
          <div>
            <p className="text-[13px] font-medium text-foreground">API Keys</p>
            <p className="text-[12px] text-muted-foreground">
              Use with <code className="bg-border-soft px-1 rounded text-[11px]">Authorization: Bearer &lt;key&gt;</code>
            </p>
          </div>
          <Button size="sm" className="gap-1" onClick={handleCreate} disabled={isCreating}>
            <Key className="w-3.5 h-3.5" /> {isCreating ? "Creating..." : "New Key"}
          </Button>
        </div>

        {loading ? (
          <div className="flex justify-center py-8 text-muted-foreground">
            <Loader2 className="w-5 h-5 animate-spin" />
          </div>
        ) : keys.length === 0 ? (
          <p className="text-[13px] text-muted-foreground py-6 text-center">No API keys yet.</p>
        ) : (
          <div className="divide-y divide-border-line border border-border rounded-[8px]">
            {keys.map((k) => (
              <div key={k.id} className="flex items-center gap-3 px-4 py-3">
                <Key className="w-4 h-4 text-muted-foreground shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium text-foreground">{k.name}</p>
                  <p className="text-[12px] text-muted-foreground font-mono">{k.prefix}••••••••</p>
                  {k.lastUsed && (
                    <p className="text-[11px] text-muted-foreground">Last used: {new Date(k.lastUsed).toLocaleDateString("en-GB")}</p>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => copy(k.key ?? k.prefix, k.id)} className="p-1.5 rounded text-muted-foreground hover:text-foreground transition-colors">
                    {copiedId === k.id ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                  <button onClick={() => handleRevoke(k.id)} className="p-1.5 rounded text-muted-foreground hover:text-danger transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

const NOTIFICATION_DEFAULTS = [
  { key: "new_submission", label: "New submission emails", desc: "Get an email for every new form submission", defaultOn: true },
  { key: "weekly_digest", label: "Weekly digest", desc: "Receive a weekly summary of all submissions", defaultOn: true },
  { key: "automation_alerts", label: "Automation alerts", desc: "Notify when automation rules trigger", defaultOn: false },
  { key: "usage_warnings", label: "Usage warnings", desc: "Alert when approaching plan limits", defaultOn: true },
]

function NotificationsTab() {
  const [prefs, setPrefs] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(NOTIFICATION_DEFAULTS.map((n) => [n.key, n.defaultOn]))
  )
  const [saved, setSaved] = useState(false)
  const { addToast } = useToast()

  const toggle = (key: string) => setPrefs((p) => ({ ...p, [key]: !p[key] }))

  const handleSave = async () => {
    localStorage.setItem("ff_notification_prefs", JSON.stringify(prefs))
    setSaved(true)
    addToast({ type: "success", title: "Notification preferences saved" })
    setTimeout(() => setSaved(false), 2000)
  }

  useEffect(() => {
    const stored = localStorage.getItem("ff_notification_prefs")
    if (stored) {
      try { setPrefs(JSON.parse(stored)) } catch {}
    }
  }, [])

  return (
    <Card>
      <CardContent className="p-6 space-y-4">
        {NOTIFICATION_DEFAULTS.map((item) => (
          <div key={item.key} className="flex items-center justify-between py-2 border-b border-border last:border-0">
            <div>
              <p className="text-[13px] font-medium text-foreground">{item.label}</p>
              <p className="text-[12px] text-muted-foreground">{item.desc}</p>
            </div>
            <button
              onClick={() => toggle(item.key)}
              className={cn(
                "w-9 h-5 rounded-full transition-colors relative flex-shrink-0",
                prefs[item.key] ? "bg-primary" : "bg-border-line"
              )}
            >
              <div
                className={cn(
                  "w-4 h-4 rounded-full bg-white shadow-sm absolute top-0.5 transition-transform",
                  prefs[item.key] ? "translate-x-4" : "translate-x-0.5"
                )}
              />
            </button>
          </div>
        ))}
        <div className="pt-2">
          <Button className="gap-2" onClick={handleSave}>
            {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {saved ? "Saved" : "Save Preferences"}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

// ─── All Workspaces Tab ──────────────────────────────────────────────────────

const PLAN_BADGE: Record<string, string> = {
  free: "bg-border-soft text-muted-foreground",
  starter: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  pro: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400",
  agency: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
}

function WorkspacesTab() {
  const router = useRouter()
  const { addToast } = useToast()
  const [workspaces, setWorkspaces] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [newName, setNewName] = useState("")
  const [creating, setCreating] = useState(false)
  const [showCreate, setShowCreate] = useState(false)
  const [transferTarget, setTransferTarget] = useState<string | null>(null) // tenantId
  const [transferEmail, setTransferEmail] = useState("")
  const [transferLink, setTransferLink] = useState<string | null>(null)
  const [transferring, setTransferring] = useState(false)

  const load = () => {
    setLoading(true)
    listMyWorkspaces().then((ws: any) => {
      setWorkspaces(ws)
      setLoading(false)
    }).catch(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleCreate = async () => {
    if (!newName.trim()) return
    setCreating(true)
    try {
      const ws = await createWorkspace(newName)
      addToast({ type: "success", title: `Workspace "${(ws as any).name}" created!` })
      setNewName("")
      setShowCreate(false)
      load()
    } catch (e: any) {
      addToast({ type: "error", title: e.message || "Failed to create workspace" })
    } finally {
      setCreating(false)
    }
  }

  const handleTransfer = async () => {
    if (!transferTarget || !transferEmail.trim()) return
    setTransferring(true)
    try {
      // Switch to target workspace first, then transfer
      await fetch("/api/switch-workspace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenantId: transferTarget }),
      })
      const res = await transferOwnership(transferEmail)
      if (res?.link) {
        setTransferLink(res.link)
        addToast({ type: "success", title: "Transfer invitation generated" })
      } else {
        addToast({ type: "success", title: "Ownership transferred successfully" })
        setTransferTarget(null)
      }
      load()
      router.refresh()
    } catch (e: any) {
      addToast({ type: "error", title: e.message || "Transfer failed" })
    } finally {
      setTransferring(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-muted-foreground">
        <Loader2 className="w-5 h-5 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* List of workspaces */}
      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[14px] font-semibold text-foreground">Your Workspaces</p>
              <p className="text-[12px] text-muted-foreground">{workspaces.length} workspace{workspaces.length !== 1 ? "s" : ""} — click to switch or manage</p>
            </div>
            <Button size="sm" className="gap-1" onClick={() => setShowCreate((v) => !v)}>
              <Plus className="w-3.5 h-3.5" /> New Workspace
            </Button>
          </div>

          {/* Create new workspace form */}
          {showCreate && (
            <div className="rounded-[10px] border border-primary/20 bg-accent-soft/30 p-4 space-y-3">
              <p className="text-[13px] font-medium text-foreground">Create a new workspace</p>
              <div className="flex gap-2">
                <Input
                  placeholder="e.g. Client A Workspace"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                  className="flex-1"
                  autoFocus
                />
                <Button onClick={handleCreate} disabled={creating || !newName.trim()} className="gap-1">
                  {creating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                  Create
                </Button>
              </div>
              <p className="text-[11px] text-muted-foreground">Each workspace has isolated forms, submissions, and billing.</p>
            </div>
          )}

          {/* Workspace list */}
          <div className="divide-y divide-border-line border border-border rounded-[10px] overflow-hidden">
            {workspaces.map((ws) => (
              <div key={ws.id} className="flex items-center gap-3 px-4 py-3.5">
                <div className="w-9 h-9 rounded-[8px] bg-primary/10 text-primary flex items-center justify-center text-[13px] font-bold shrink-0">
                  {ws.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-[13px] font-medium text-foreground truncate">{ws.name}</p>
                    {ws.role === "owner" && <Crown className="w-3 h-3 text-amber-500 shrink-0" />}
                    <span className={cn("text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded-full shrink-0", PLAN_BADGE[ws.plan] || PLAN_BADGE.free)}>
                      {ws.plan}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground capitalize">Your role: {ws.role}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant="secondary"
                    size="sm"
                    className="text-[12px] gap-1"
                    onClick={async () => {
                      try {
                        const { switchWorkspace } = await import("@/actions/workspace")
                        await switchWorkspace(ws.id)
                        addToast({ type: "success", title: `Switched to "${ws.name}"` })
                        window.location.href = "/"
                      } catch (error) {
                        addToast({ type: "error", title: "Failed to switch workspace" })
                      }
                    }}
                  >
                    <Building2 className="w-3 h-3" /> Switch
                  </Button>
                  {ws.role === "owner" && (
                    <Button
                      variant="secondary"
                      size="sm"
                      className="text-[12px] gap-1 text-warning hover:text-warning"
                      onClick={() => { setTransferTarget(ws.id); setTransferEmail("") }}
                    >
                      <ArrowRightLeft className="w-3 h-3" /> Transfer
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Transfer ownership dialog */}
      {transferTarget && (() => {
        const ws = workspaces.find((w) => w.id === transferTarget)
        return (
          <Card className="border-warning/40">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center gap-2">
                <ArrowRightLeft className="w-4 h-4 text-warning" />
                <p className="text-[14px] font-semibold text-foreground">Transfer Ownership — {ws?.name}</p>
              </div>
              <div className="rounded-[8px] bg-warning-soft border border-warning/25 px-3 py-2.5 text-[12px] text-[#78350f]">
                ⚠ You will become an <strong>Admin</strong> after transfer. The new owner will have full control.
              </div>
              <div className="space-y-1.5">
                <Label>New owner email address</Label>
                <Input
                  placeholder="client@example.com"
                  value={transferEmail}
                  onChange={(e) => setTransferEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleTransfer()}
                />
                <p className="text-[11px] text-muted-foreground">
                  If this email isn't registered yet, a placeholder account will be created. They can sign up with this email to access their workspace.
                </p>
              </div>
              <div className="flex gap-2">
                {!transferLink ? (
                  <>
                    <Button
                      onClick={handleTransfer}
                      disabled={transferring || !transferEmail.trim()}
                      className="gap-1 bg-warning text-warning-foreground hover:bg-warning/90"
                    >
                      {transferring ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ArrowRightLeft className="w-3.5 h-3.5" />}
                      {transferring ? "Generating..." : "Generate Transfer Link"}
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => { setTransferTarget(null); setTransferLink(null); }}
                    >
                      Cancel
                    </Button>
                  </>
                ) : (
                  <div className="w-full space-y-3 border-t border-border pt-4">
                    <p className="text-[13px] font-medium text-foreground">
                      Invitation Link Generated!
                    </p>
                    <p className="text-[12px] text-muted-foreground">
                      Share this link with {transferEmail}. Once they accept, ownership will be transferred.
                    </p>
                    <div className="flex items-center gap-2">
                      <Input value={transferLink} readOnly className="font-mono text-[11px] bg-muted" />
                      <Button size="icon" variant="outline" onClick={() => {
                        navigator.clipboard.writeText(transferLink);
                        addToast({ type: "success", title: "Link copied to clipboard" })
                      }}>
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                    <Button
                      variant="ghost"
                      className="w-full mt-2"
                      onClick={() => { setTransferTarget(null); setTransferLink(null); }}
                    >
                      Close
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )
      })()}
    </div>
  )
}


function WebhooksTab() {
  const [webhooks, setWebhooks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState("")
  const [url, setUrl] = useState("")
  const { addToast } = useToast()

  useEffect(() => {
    load()
  }, [])

  const load = async () => {
    const data = await getWebhooks()
    setWebhooks(data)
    setLoading(false)
  }

  const handleCreate = async () => {
    if (!name.trim() || !url.trim()) return
    setCreating(true)
    try {
      await createWebhook({ name, url })
      setName("")
      setUrl("")
      addToast({ type: "success", title: "Webhook created" })
      await load()
    } catch (err: any) {
      addToast({ type: "error", title: err.message || "Couldn't create webhook" })
    } finally {
      setCreating(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure?")) return
    try {
      await deleteWebhook(id)
      addToast({ type: "success", title: "Webhook deleted" })
      await load()
    } catch (err) {
      addToast({ type: "error", title: "Couldn't delete webhook" })
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="space-y-1">
            <h3 className="text-[14px] font-semibold text-foreground">Add New Webhook</h3>
            <p className="text-[12.5px] text-muted-foreground">Receive real-time form submission data on your server.</p>
          </div>
          <div className="flex items-start gap-2">
            <div className="flex-1 space-y-2">
              <Input placeholder="e.g. Production Endpoint" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="flex-[2] space-y-2">
              <Input placeholder="https://api.yourdomain.com/webhooks/formflow" value={url} onChange={(e) => setUrl(e.target.value)} />
            </div>
            <Button disabled={creating || !name || !url} onClick={handleCreate} className="shrink-0 gap-1 mt-0">
              {creating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
              Create
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {loading ? (
          <div className="flex justify-center p-8"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>
        ) : webhooks.length === 0 ? (
          <div className="text-center p-8 border border-border border-dashed rounded-lg text-muted-foreground text-[13px]">
            No webhooks configured yet.
          </div>
        ) : (
          webhooks.map((wh) => (
            <Card key={wh.id} className="overflow-hidden">
              <div className="p-4 flex items-center justify-between border-b border-border/50 bg-muted/20">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-success"></span>
                    <p className="text-[14px] font-medium text-foreground">{wh.name}</p>
                  </div>
                  <p className="text-[12px] text-muted-foreground font-mono">{wh.url}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(wh.id)}>
                    <Trash2 className="w-4 h-4 text-muted-foreground hover:text-danger" />
                  </Button>
                </div>
              </div>
              <div className="p-4 bg-muted/10 text-[12px] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground font-medium">Signing Secret (HMAC SHA-256)</span>
                  <code className="text-foreground bg-background px-2 py-1 rounded border border-border">{wh.secret}</code>
                </div>
                {wh.deliveries?.length > 0 && (
                  <div className="pt-3 border-t border-border/50">
                    <span className="text-muted-foreground mb-2 block font-medium">Recent Deliveries</span>
                    <div className="space-y-1.5">
                      {wh.deliveries.map((del: any) => (
                        <div key={del.id} className="flex justify-between items-center bg-background border border-border px-3 py-2 rounded">
                          <span className="font-mono text-[11px] text-foreground">{new Date(del.createdAt).toLocaleString()}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-muted-foreground text-[11px]">{del.duration}ms</span>
                            <span className={`text-[11px] px-1.5 py-0.5 rounded font-medium ${del.success ? 'bg-success/20 text-success' : 'bg-danger/20 text-danger'}`}>
                              {del.statusCode || "ERR"}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
