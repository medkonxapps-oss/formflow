"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"
import { getApiKeys, createApiKey, revokeApiKey } from "@/actions/settings"
import {
  Key,
  Copy,
  Eye,
  EyeOff,
  Trash2,
  Plus,
  Code,
  Terminal,
  Loader2,
  Check,
} from "lucide-react"

const PLACEHOLDER_KEY = "ff_live_sk_your_api_key"

function buildSnippets(key: string) {
  const base = typeof window !== "undefined" ? window.location.origin : "https://yourapp.com"
  return {
    submit: `fetch('${base}/api/submit', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    formId: 'your-form-id',
    data: {
      name: 'John Doe',
      email: 'john@example.com',
      message: 'Hello!'
    }
  })
})`,
    getForms: `fetch('${base}/api/v1/forms', {
  headers: { 'Authorization': 'Bearer ${key}' }
})
.then(r => r.json())
.then(console.log)`,
    getSubmissions: `fetch('${base}/api/v1/forms/{formId}/submissions?limit=20&page=1', {
  headers: { 'Authorization': 'Bearer ${key}' }
})
.then(r => r.json())
.then(console.log)`,
    patchSubmission: `fetch('${base}/api/v1/submissions/{submissionId}', {
  method: 'PATCH',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ${key}'
  },
  body: JSON.stringify({ status: 'read', tags: ['lead'] })
})`,
    analytics: `fetch('${base}/api/v1/analytics?formId={formId}&days=30', {
  headers: { 'Authorization': 'Bearer ${key}' }
})
.then(r => r.json())
.then(console.log)`,
    embed: `<!-- Method 1: Script init -->
<div id="formflow-{formId}"></div>
<script src="${base}/embed.js"></script>
<script>FormFlow.init({ formId: '{formId}' });</script>

<!-- Method 2: Custom element -->
<script src="${base}/embed.js"></script>
<form-flow form="{formId}"></form-flow>

<!-- Method 3: Per-form direct script -->
<script src="${base}/f/{formId}.js"></script>`,
  }
}

const ENDPOINTS = [
  {
    method: "POST",
    path: "/api/submit",
    desc: "Submit form data (public, no auth required)",
    snippetKey: "submit" as const,
    auth: false,
  },
  {
    method: "GET",
    path: "/api/v1/forms",
    desc: "List all forms. Query: ?status=published&page=1&limit=20",
    snippetKey: "getForms" as const,
    auth: true,
  },
  {
    method: "GET",
    path: "/api/v1/forms/:id/submissions",
    desc: "List submissions for a form. Query: ?status=new&since=ISO_DATE&page=1&limit=20",
    snippetKey: "getSubmissions" as const,
    auth: true,
  },
  {
    method: "PATCH",
    path: "/api/v1/submissions/:id",
    desc: "Update a submission's status, tags, starred, or notes",
    snippetKey: "patchSubmission" as const,
    auth: true,
  },
  {
    method: "GET",
    path: "/api/v1/analytics",
    desc: "Analytics for a form or workspace. Query: ?formId=xxx&days=30",
    snippetKey: "analytics" as const,
    auth: true,
  },
]

const METHOD_COLORS: Record<string, string> = {
  GET: "bg-success-soft text-success",
  POST: "bg-accent-soft text-primary",
  PATCH: "bg-warning-soft text-warning",
  DELETE: "bg-danger-soft text-danger",
}

export default function ApiDocsPage() {
  const [tab, setTab] = useState("keys")
  const [keys, setKeys] = useState<any[]>([])
  const [keysError, setKeysError] = useState(false)
  const [loading, setLoading] = useState(true)
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({})
  const [newKey, setNewKey] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const { addToast } = useToast()

  const activeKey = newKey || keys[0]?.key || PLACEHOLDER_KEY
  const snippets = buildSnippets(activeKey)

  const loadKeys = () => {
    setLoading(true)
    getApiKeys().then(setKeys).finally(() => setLoading(false))
  }

  useEffect(() => {
    getApiKeys()
      .then(setKeys)
      .catch(() => setKeysError(true))
      .finally(() => setLoading(false))
  }, [])

  const toggleShow = (id: string) => setShowKeys((p) => ({ ...p, [id]: !p[id] }))

  const copy = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 1500)
  }

  const handleCreate = async () => {
    setIsCreating(true)
    try {
      const key = await createApiKey(`Key ${keys.length + 1}`)
      setNewKey(key)
      loadKeys()
      addToast({ type: "success", title: "API key created", description: "Copy it now — you won't see it again." })
    } catch {
      addToast({ type: "error", title: "Couldn't create key" })
    } finally {
      setIsCreating(false)
    }
  }

  const handleRevoke = async (id: string) => {
    try {
      await revokeApiKey(id)
      addToast({ type: "success", title: "Key revoked" })
      if (newKey) setNewKey(null)
      loadKeys()
    } catch {
      addToast({ type: "error", title: "Couldn't revoke key" })
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[22px] font-bold text-foreground">API & Developer</h1>
        <p className="text-[13px] text-muted-foreground mt-0.5">
          Manage API keys and integrate FormFlow into your apps
        </p>
      </div>

      <Tabs defaultValue="keys" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="keys">API Keys</TabsTrigger>
          <TabsTrigger value="docs">REST API</TabsTrigger>
          <TabsTrigger value="embed">Embed</TabsTrigger>
        </TabsList>
        
        <TabsContent value="keys">
        <div className="space-y-4">
          {newKey && (
            <div className="rounded-[10px] border border-warning/40 bg-warning-soft p-4 space-y-2">
              <p className="text-[13px] font-semibold text-foreground">
                ⚠ Copy this key now — it won&apos;t be shown again.
              </p>
              <div className="flex items-center gap-2">
                <code className="flex-1 text-[12px] bg-background border border-border rounded-[6px] px-3 py-2 font-mono overflow-x-auto">
                  {newKey}
                </code>
                <Button size="sm" variant="secondary" onClick={() => copy(newKey, "new")}>
                  {copiedId === "new" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </Button>
              </div>
            </div>
          )}

          <Card>
            <CardContent className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[14px] font-semibold text-foreground">Your API Keys</p>
                  <p className="text-[12px] text-muted-foreground mt-0.5">
                    Pass as <code className="bg-border-soft px-1 rounded font-mono">Authorization: Bearer &lt;key&gt;</code>
                  </p>
                </div>
                <Button size="sm" className="gap-1.5" onClick={handleCreate} disabled={isCreating}>
                  {isCreating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                  New Key
                </Button>
              </div>

              {loading ? (
                <div className="flex justify-center py-8 text-muted-foreground">
                  <Loader2 className="w-5 h-5 animate-spin" />
                </div>
              ) : keysError ? (
                <div className="text-center py-8 text-[13px] text-muted-foreground">
                  <p>Sign in to manage your API keys.</p>
                  <a href="/login" className="text-primary hover:underline mt-1 inline-block">Go to login →</a>
                </div>
              ) : keys.length === 0 ? (
                <div className="text-center py-8 text-[13px] text-muted-foreground">
                  No API keys yet. Create one to get started.
                </div>
              ) : (
                <div className="divide-y divide-border-line border border-border rounded-[8px]">
                  {keys.map((k) => (
                    <div key={k.id} className="flex items-center gap-3 px-4 py-3">
                      <Key className="w-4 h-4 text-muted-foreground shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[13px] font-medium text-foreground">{k.name}</span>
                          <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 border-emerald-500/20">live</Badge>
                        </div>
                        <code className="text-[12px] text-muted-foreground font-mono">
                          {showKeys[k.id] ? k.key : `${k.prefix}************`}
                        </code>
                        {k.lastUsed && (
                          <p className="text-[11px] text-muted-foreground mt-0.5">
                            Last used {new Date(k.lastUsed).toLocaleDateString("en-GB")}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <button onClick={() => toggleShow(k.id)} className="p-1.5 text-muted-foreground hover:text-foreground transition-colors rounded">
                          {showKeys[k.id] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                        <button onClick={() => copy(k.key, k.id)} className="p-1.5 text-muted-foreground hover:text-foreground transition-colors rounded">
                          {copiedId === k.id ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                        <button onClick={() => handleRevoke(k.id)} className="p-1.5 text-muted-foreground hover:text-danger transition-colors rounded">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        </TabsContent>

        <TabsContent value="docs">
        <div className="space-y-4">
          <div className="rounded-[10px] bg-accent-soft/50 border border-primary/20 p-4">
            <p className="text-[13px] text-foreground">
              Base URL: <code className="font-mono bg-background px-1.5 py-0.5 rounded text-primary">{typeof window !== "undefined" ? window.location.origin : "https://yourapp.com"}/api/v1</code>
            </p>
            <p className="text-[12px] text-muted-foreground mt-1">
              Authenticated endpoints require <code className="font-mono">Authorization: Bearer &lt;api_key&gt;</code> header.
              Code snippets below use your first active key automatically.
            </p>
          </div>

          {ENDPOINTS.map((ep) => (
            <Card key={ep.path}>
              <div className="p-4 border-b border-border flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2.5">
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded font-mono ${METHOD_COLORS[ep.method] || "bg-border-soft text-muted-foreground"}`}>
                    {ep.method}
                  </span>
                  <code className="text-[13px] font-semibold text-foreground font-mono">{ep.path}</code>
                  {ep.auth && <Badge variant="secondary">Auth required</Badge>}
                </div>
                <span className="text-[12px] text-muted-foreground">{ep.desc}</span>
              </div>
              <CardContent className="p-0 relative">
                <button
                  onClick={() => copy(snippets[ep.snippetKey], ep.path)}
                  className="absolute top-3 right-3 z-10 p-1.5 rounded-[6px] bg-white/10 text-gray-400 hover:text-primary-foreground transition-colors"
                >
                  {copiedId === ep.path ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
                <pre className="p-5 text-[12px] font-mono text-[#cdd6f4] overflow-x-auto bg-[#1e1e2e] rounded-b-[12px] leading-relaxed">
                  <code>{snippets[ep.snippetKey]}</code>
                </pre>
              </CardContent>
            </Card>
          ))}
        </div>
        </TabsContent>

        <TabsContent value="embed">
        <div className="space-y-4">
          <div className="rounded-[10px] bg-accent-soft/50 border border-primary/20 p-4">
            <p className="text-[13px] text-foreground">
              Three embed patterns — all render identical output, load async, and work on any static site.
            </p>
          </div>
          <Card>
            <div className="p-4 border-b border-border flex items-center gap-2">
              <Code className="w-4 h-4 text-muted-foreground" />
              <h3 className="text-[14px] font-semibold text-foreground">Embed Patterns</h3>
            </div>
            <CardContent className="p-0 relative">
              <button
                onClick={() => copy(snippets.embed, "embed")}
                className="absolute top-3 right-3 z-10 p-1.5 rounded-[6px] bg-white/10 text-gray-400 hover:text-primary-foreground transition-colors"
              >
                {copiedId === "embed" ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
              <pre className="p-5 text-[12px] font-mono text-[#cdd6f4] overflow-x-auto bg-[#1e1e2e] rounded-b-[12px] leading-relaxed">
                <code>{snippets.embed}</code>
              </pre>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 space-y-3">
              <h4 className="text-[13px] font-semibold text-foreground">How it works</h4>
              {[
                ["Auto host detection", "embed.js reads its own src to detect the host — no hardcoding required."],
                ["Shadow DOM isolation", "The form renders inside a Shadow DOM so your site's CSS never conflicts."],
                ["Async loading", "The script tag is non-blocking — it never slows down your page."],
                ["Honeypot spam protection", "A hidden field traps bots silently without CAPTCHAs."],
              ].map(([title, desc]) => (
                <div key={title} className="flex gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                  <div>
                      <p className="text-[13px] font-medium text-foreground">{title}</p>
                      <p className="text-[12px] text-muted-foreground">{desc}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
