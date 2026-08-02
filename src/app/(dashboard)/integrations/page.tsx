"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { getIntegrations, connectIntegration, disconnectIntegration } from "@/actions/integrations"
import { getForms } from "@/actions/forms"
import {
  Search,
  MessageSquare,
  Sheet,
  Webhook,
  Zap,
  Database,
  Mail,
  BarChart3,
  CheckCircle,
  Loader2,
  PlayCircle,
} from "lucide-react"
import { cn } from "@/lib/utils"

const ICONS: Record<string, any> = {
  slack: MessageSquare, discord: MessageSquare, zapier: Zap, make: Webhook,
  google_sheets: Sheet, notion: Database, airtable: Database, hubspot: Database,
  salesforce: Database, mailchimp: Mail, brevo: Mail, meta_capi: BarChart3,
  ga4: BarChart3, gtm: BarChart3, webhook: Webhook,
  stripe: Database, razorpay: Database,
}

const CATEGORIES = ["All", "Notify", "Data", "Automation", "CRM", "Marketing", "Analytics", "Developer"]

const CONFIG_FIELD: Record<string, { label: string; placeholder: string; key: string } | { label: string; placeholder: string; key: string }[]> = {
  webhook: { label: "Webhook URL", placeholder: "https://your-endpoint.com/webhook", key: "url" },
  slack: { label: "Slack Webhook URL", placeholder: "https://hooks.slack.com/services/...", key: "url" },
  discord: { label: "Discord Webhook URL", placeholder: "https://discord.com/api/webhooks/...", key: "url" },
  zapier: { label: "Zapier Webhook URL", placeholder: "https://hooks.zapier.com/hooks/catch/...", key: "url" },
  make: { label: "Make Webhook URL", placeholder: "https://hook.make.com/...", key: "url" },
  google_sheets: [
    { label: "Spreadsheet ID", placeholder: "1BxiMVs0XRA5nFMd...", key: "sheetId" },
    { label: "Client Email (Service Account)", placeholder: "account@project.iam.gserviceaccount.com", key: "clientEmail" },
    { label: "Private Key", placeholder: "-----BEGIN PRIVATE KEY-----...", key: "privateKey" },
  ],
  notion: [
    { label: "Database ID", placeholder: "...", key: "databaseId" },
    { label: "Notion API Key", placeholder: "secret_...", key: "apiKey" },
  ],
  airtable: [
    { label: "Airtable Base ID", placeholder: "appXXXXXXXXXXXXXX", key: "baseId" },
    { label: "Table Name", placeholder: "Submissions", key: "tableId" },
    { label: "Personal Access Token", placeholder: "pat...", key: "pat" },
  ],
  hubspot: { label: "HubSpot Private App Token", placeholder: "pat-...", key: "apiKey" },
  salesforce: { label: "Salesforce Web-to-Lead OID", placeholder: "00D...", key: "oid" },
  mailchimp: [
    { label: "Mailchimp API Key", placeholder: "xxxxxxxx-us1", key: "apiKey" },
    { label: "Server Prefix", placeholder: "us1", key: "serverPrefix" },
    { label: "List ID", placeholder: "...", key: "listId" },
  ],
  brevo: [
    { label: "Brevo API Key", placeholder: "xkeysib-...", key: "apiKey" },
    { label: "List ID", placeholder: "...", key: "listId" },
  ],
  meta_capi: [
    { label: "Meta Access Token", placeholder: "EAAxxxxx", key: "apiKey" },
    { label: "Pixel ID", placeholder: "...", key: "pixelId" },
  ],
  ga4: [
    { label: "GA4 Measurement ID", placeholder: "G-XXXXXXXXXX", key: "measurementId" },
    { label: "GA4 API Secret", placeholder: "...", key: "apiSecret" },
  ],
  gtm: { label: "GTM Container ID", placeholder: "GTM-XXXXXXX", key: "containerId" },
  stripe: [
    { label: "Publishable Key", placeholder: "pk_live_...", key: "publishableKey" },
    { label: "Secret Key", placeholder: "sk_live_...", key: "secretKey" },
  ],
  razorpay: [
    { label: "Key ID", placeholder: "rzp_live_...", key: "keyId" },
    { label: "Key Secret", placeholder: "...", key: "keySecret" },
  ],
}

export default function IntegrationsPage() {
  const [integrations, setIntegrations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState("All")
  const [connectTarget, setConnectTarget] = useState<any>(null)
  const [configValue, setConfigValue] = useState<Record<string, string>>({})
  const [isSaving, setIsSaving] = useState(false)
  const [busyType, setBusyType] = useState<string | null>(null)
  const [testingType, setTestingType] = useState<string | null>(null)
  const [forms, setForms] = useState<any[]>([])
  const { addToast } = useToast()

  const load = () => {
    setLoading(true)
    Promise.all([getIntegrations(), getForms()])
      .then(([ints, frms]) => {
        setIntegrations(ints)
        setForms(frms)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const filtered = integrations.filter((i) => {
    const matchesSearch = i.name.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = category === "All" || i.cat === category
    return matchesSearch && matchesCategory
  })

  const handleDisconnect = async (type: string) => {
    setBusyType(type)
    try {
      await disconnectIntegration(type)
      addToast({ type: "success", title: "Disconnected" })
      load()
    } catch {
      addToast({ type: "error", title: "Couldn't disconnect" })
    } finally {
      setBusyType(null)
    }
  }

  const handleConnect = async () => {
    if (!connectTarget) return
    const fieldOrFields = CONFIG_FIELD[connectTarget.type]
    const fields = Array.isArray(fieldOrFields) ? fieldOrFields : fieldOrFields ? [fieldOrFields] : []
    
    for (const field of fields) {
      if (!configValue[field.key]?.trim()) {
        addToast({ type: "error", title: `Please enter a ${field.label.toLowerCase()}` })
        return
      }
    }
    
    setIsSaving(true)
    try {
      const config = fields.length > 0 ? { ...configValue } : {}
      await connectIntegration(connectTarget.type, config)
      addToast({ type: "success", title: `${connectTarget.name} connected` })
      setConnectTarget(null)
      setConfigValue({})
      load()
    } catch (e) {
      addToast({ type: "error", title: "Couldn't connect" })
    } finally {
      setIsSaving(false)
    }
  }

  const openConnectDialog = (integration: any) => {
    if (integration.connected) {
      setConfigValue({ ...integration.config })
    } else {
      setConfigValue({ targetFormId: "all" })
    }
    setConnectTarget(integration)
  }

  const handleTest = async (integration: any) => {
    const url = integration.config?.url
    if (!url) {
      addToast({ type: "error", title: "No URL configured for this integration" })
      return
    }
    setTestingType(integration.type)
    try {
      const res = await fetch("/api/v1/webhooks/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      })
      const data = await res.json()
      if (data.success) {
        addToast({ type: "success", title: "Webhook delivered!", description: data.message })
      } else {
        addToast({ type: "error", title: "Webhook failed", description: data.message })
      }
    } catch {
      addToast({ type: "error", title: "Test failed — check your network" })
    } finally {
      setTestingType(null)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[22px] font-bold text-foreground">Integrations</h1>
        <p className="text-[13px] text-muted-foreground mt-0.5">
          Connect FormFlow with your favorite tools
        </p>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search integrations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-1 flex-wrap">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={cn(
                "px-3 py-1.5 rounded-[6px] text-[12px] font-medium transition-colors",
                category === cat
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-border-soft hover:text-foreground"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <Loader2 className="w-5 h-5 animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((integration) => {
            const Icon = ICONS[integration.type] || Webhook
            const busy = busyType === integration.type
            return (
              <Card key={integration.type} className={cn("hover:shadow-md transition-shadow", busy && "opacity-50 pointer-events-none")}>
                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-[8px] flex items-center justify-center text-primary-foreground bg-primary">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-[14px] font-semibold text-foreground">{integration.name}</h3>
                        <span className="text-[11px] text-muted-foreground">{integration.cat}</span>
                      </div>
                    </div>
                    {integration.connected && (
                      <Badge variant="secondary" className="gap-1 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 border-emerald-500/20">
                        <CheckCircle className="w-3 h-3" /> Connected
                      </Badge>
                    )}
                  </div>
                  <p className="text-[13px] text-muted-foreground mb-4">{integration.desc}</p>
                  <div className="flex gap-2">
                    {integration.connected && integration.config?.url && (
                      <Button
                        variant="secondary"
                        size="sm"
                        className="gap-1 flex-1"
                        disabled={testingType === integration.type}
                        onClick={() => handleTest(integration)}
                      >
                        {testingType === integration.type ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <PlayCircle className="w-3.5 h-3.5" />
                        )}
                        Test
                      </Button>
                    )}
                    <Button
                      variant={integration.connected ? "secondary" : "default"}
                      size="sm"
                      className={cn("gap-1", integration.connected && !integration.config?.url ? "w-full" : "flex-1")}
                      onClick={() =>
                        integration.connected
                          ? handleDisconnect(integration.type)
                          : openConnectDialog(integration)
                      }
                    >
                      {integration.connected ? "Disconnect" : "Connect"}
                    </Button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <Dialog open={!!connectTarget} onOpenChange={(open) => { if (!open) { setConnectTarget(null); setConfigValue({}); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Connect {connectTarget?.name || ""}</DialogTitle>
            <DialogDescription>FormFlow will send new submission data to this integration.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {connectTarget && CONFIG_FIELD[connectTarget.type] ? (
              (Array.isArray(CONFIG_FIELD[connectTarget.type]) ? CONFIG_FIELD[connectTarget.type] as any[] : [CONFIG_FIELD[connectTarget.type]]).map((field: any) => (
                <div className="space-y-1.5" key={field.key}>
                  <Label>{field.label}</Label>
                  <Input
                    placeholder={field.placeholder}
                    value={configValue[field.key] || ""}
                    onChange={(e) => setConfigValue({ ...configValue, [field.key]: e.target.value })}
                  />
                </div>
              ))
            ) : (
              <p className="text-[13px] text-muted-foreground">No additional configuration needed — click connect to enable this integration.</p>
            )}

            <div className="grid gap-2">
              <Label>Apply to Form</Label>
              <select
                className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                value={configValue.targetFormId || "all"}
                onChange={(e) => setConfigValue({ ...configValue, targetFormId: e.target.value })}
              >
                <option value="all">All Forms (Default)</option>
                {forms.map((f) => (
                  <option key={f.id} value={f.id}>{f.name}</option>
                ))}
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => { setConnectTarget(null); setConfigValue({}) }} disabled={isSaving}>
              Cancel
            </Button>
            <Button onClick={handleConnect} disabled={isSaving}>
              {isSaving ? "Connecting..." : "Authorize"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
