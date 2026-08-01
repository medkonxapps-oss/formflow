"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { EmptyState } from "@/components/ui/empty-state"
import { useToast } from "@/hooks/use-toast"
import { getRules, createRule, toggleRule, deleteRule } from "@/actions/automation"
import { useRouter } from "next/navigation"
import {
  Plus, Workflow, Zap, Trash2, Tag,
  UserPlus, AlertTriangle, Loader2, X, Globe, MessageSquare, Mail, Edit
} from "lucide-react"
import { cn } from "@/lib/utils"

const ACTION_ICONS: Record<string, typeof Tag> = {
  add_tag: Tag,
  assign: UserPlus,
  set_priority: AlertTriangle,
  set_status: Zap,
  webhook: Globe,
  slack: MessageSquare,
  email: Mail,
}

const ACTION_LABELS: Record<string, string> = {
  add_tag: "Add tag",
  assign: "Assign to",
  set_priority: "Set priority",
  set_status: "Set status",
  webhook: "Trigger Webhook",
  slack: "Send Slack message",
  email: "Send Email",
}

const OPERATOR_OPTIONS = [
  { value: "equals", label: "equals" },
  { value: "not_equals", label: "not equals" },
  { value: "contains", label: "contains" },
  { value: "greater_than", label: "greater than" },
  { value: "less_than", label: "less than" },
]

const ACTION_OPTIONS = [
  { value: "add_tag", label: "Add tag" },
  { value: "assign", label: "Assign to" },
  { value: "set_priority", label: "Set priority" },
  { value: "set_status", label: "Set status" },
  { value: "webhook", label: "Trigger Webhook" },
  { value: "slack", label: "Send Slack message" },
  { value: "email", label: "Send Email" },
]

const ACTION_PLACEHOLDERS: Record<string, string> = {
  add_tag: "e.g. vip, hot-lead",
  assign: "e.g. sales-team",
  set_priority: "high / medium / low",
  set_status: "read / archived",
  webhook: "e.g. https://hooks.zapier.com/...",
  slack: "Slack Webhook URL",
  email: "e.g. team@example.com",
}

type Condition = { field: string; operator: string; value: string }
type Action = { type: string; value: string }

function emptyCondition(): Condition { return { field: "", operator: "equals", value: "" } }
function emptyAction(): Action { return { type: "add_tag", value: "" } }

export default function AutomationPage() {
  const [rules, setRules] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [createOpen, setCreateOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const { addToast } = useToast()
  const router = useRouter()

  const [ruleName, setRuleName] = useState("")

  const load = () => {
    setLoading(true)
    getRules().then(setRules).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const resetForm = () => {
    setRuleName("")
  }

  const handleToggle = async (id: string) => {
    setBusyId(id)
    setRules((prev) => prev.map((r) => r.id === id ? { ...r, active: !r.active } : r))
    try {
      await toggleRule(id)
    } catch {
      addToast({ type: "error", title: "Couldn't update rule" })
      load()
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (id: string) => {
    setBusyId(id)
    try {
      await deleteRule(id)
      setRules((prev) => prev.filter((r) => r.id !== id))
      addToast({ type: "success", title: "Rule deleted" })
    } catch {
      addToast({ type: "error", title: "Couldn't delete rule" })
    } finally {
      setBusyId(null)
    }
  }

  const handleCreate = async () => {
    if (!ruleName.trim()) { addToast({ type: "error", title: "Give your rule a name" }); return }

    setIsSaving(true)
    try {
      const ruleId = await createRule({
        name: ruleName,
        conditions: [],
        actions: [],
      })
      addToast({ type: "success", title: "Automation rule created" })
      setCreateOpen(false)
      resetForm()
      router.push(`/automation/${ruleId}`)
    } catch {
      addToast({ type: "error", title: "Couldn't create rule" })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold text-foreground">Automation</h1>
          <p className="text-[13px] text-muted-foreground mt-0.5">
            Auto-tag, route, and prioritize submissions the moment they come in
          </p>
        </div>
        <Button className="gap-2" onClick={() => setCreateOpen(true)}>
          <Plus className="w-4 h-4" /> Create Rule
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <Loader2 className="w-5 h-5 animate-spin" />
        </div>
      ) : rules.length === 0 ? (
        <EmptyState
          icon={<Workflow className="w-10 h-10" />}
          title="No automation rules"
          description="Create your first rule to automate lead routing and tagging."
          action={
            <Button className="gap-2" onClick={() => setCreateOpen(true)}>
              <Plus className="w-4 h-4" /> Create Rule
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {rules.map((rule) => {
            const conds = (rule.conditions as Condition[]) || []
            const acts = (rule.actions as any[]) || []
            return (
              <Card
                key={rule.id}
                className={cn(!rule.active && "opacity-60", busyId === rule.id && "opacity-40 pointer-events-none")}
              >
                <div className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={cn("w-8 h-8 rounded-[8px] flex items-center justify-center", rule.active ? "bg-accent-soft" : "bg-border-soft")}>
                        <Zap className={cn("w-4 h-4", rule.active ? "text-primary" : "text-muted-foreground")} />
                      </div>
                      <div>
                        <h3 className="text-[14px] font-semibold text-foreground">{rule.name}</h3>
                        <p className="text-[12px] text-muted-foreground">{conds.length} condition{conds.length !== 1 ? "s" : ""} · {acts.length} action{acts.length !== 1 ? "s" : ""}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggle(rule.id)}
                        className={cn("w-9 h-5 rounded-full transition-colors relative", rule.active ? "bg-primary" : "bg-border-line")}
                      >
                        <div className={cn("w-4 h-4 rounded-full bg-white shadow-sm absolute top-0.5 transition-transform", rule.active ? "translate-x-4" : "translate-x-0.5")} />
                      </button>
                      <button
                        onClick={() => router.push(`/automation/${rule.id}`)}
                        className="p-1.5 rounded text-muted-foreground hover:text-primary hover:bg-accent-soft transition-colors"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleDelete(rule.id)} className="p-1.5 rounded text-muted-foreground hover:text-danger hover:bg-danger-soft transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2 mt-4">
                    <p className="text-[12px] text-muted-foreground">Click the edit icon to view the visual graph.</p>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* Create Rule Modal */}
      <Dialog open={createOpen} onOpenChange={(open) => { if (!open) { setCreateOpen(false); resetForm() } }}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Create automation rule</DialogTitle>
            <DialogDescription>Rules run on every new submission using a visual workflow graph.</DialogDescription>
          </DialogHeader>
          <div className="space-y-5 py-2">
            {/* Name */}
            <div className="space-y-1.5">
              <Label>Rule name</Label>
              <Input placeholder="e.g. Tag high-value leads" value={ruleName} onChange={(e) => setRuleName(e.target.value)} />
            </div>
          </div>

          <DialogFooter>
            <Button variant="secondary" onClick={() => { setCreateOpen(false); resetForm() }} disabled={isSaving}>Cancel</Button>
            <Button onClick={handleCreate} disabled={isSaving}>
              {isSaving ? "Creating..." : "Create Rule"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
