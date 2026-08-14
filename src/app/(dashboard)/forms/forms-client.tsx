"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { createForm, duplicateForm, archiveForm, restoreForm, deleteForm } from "@/actions/forms"
import { useRouter } from "next/navigation"
import {
  Plus,
  Search,
  MoreHorizontal,
  FileText,
  Eye,
  Inbox,
  TrendingUp,
  Copy,
  Archive,
  ArchiveRestore,
  Trash2,
  Code,
  ExternalLink,
  Check,
  BarChart3,
} from "lucide-react"

function EmbedModal({
  form,
  onClose,
}: {
  form: { id: string; name: string } | null
  onClose: () => void
}) {
  const [mode, setMode] = useState<"script" | "direct" | "element">("script")
  const [copied, setCopied] = useState(false)
  const { addToast } = useToast()
  if (!form) return null

  const origin = typeof window !== "undefined" ? window.location.origin : "https://formflow.app"
  const snippets = {
    script: `<div id="formflow-${form.id}"></div>\n<script src="${origin}/embed.js"></script>\n<script>\n  FormFlow.init({ formId: "${form.id}" });\n</script>`,
    direct: `<script src="${origin}/f/${form.id}.js"></script>`,
    element: `<script src="${origin}/embed.js"></script>\n<form-flow form="${form.id}" host="${origin}"></form-flow>`,
  }

  const copy = () => {
    navigator.clipboard.writeText(snippets[mode])
    setCopied(true)
    addToast({ type: "success", title: "Embed code copied" })
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <Dialog open={!!form} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Embed "{form.name}"</DialogTitle>
          <DialogDescription>Paste this into your site — works anywhere HTML runs.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="flex gap-1.5">
            {(
              [
                ["script", "Script Embed"],
                ["direct", "Direct Script"],
                ["element", "Custom Element"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                onClick={() => setMode(k)}
                className={`px-2.5 py-1.5 rounded-[6px] text-[12px] font-medium transition-colors ${
                  mode === k ? "bg-accent-soft text-primary" : "bg-border-soft text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="relative rounded-[10px] bg-[#14161C] border border-[#22242C]">
            <div className="absolute top-2 right-2 z-10">
              <button
                onClick={copy}
                className="flex items-center gap-1.5 rounded-[6px] bg-[#22242C] border border-[#33353E] px-2.5 py-1.5 text-[11px] font-medium text-[#E7E9EE] hover:bg-[#2b2d36] transition-colors shadow-sm"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-muted-foreground" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <div className="overflow-x-auto p-4 pr-24">
              <pre className="text-[#E7E9EE] font-mono text-[13px] leading-relaxed">
                {snippets[mode]}
              </pre>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default function FormsClient({ 
  initialForms, 
  limits 
}: { 
  initialForms: any[],
  limits?: {
    forms: { allowed: boolean; current: number; limit: number; plan: string }
    submissions: { allowed: boolean; current: number; limit: number; plan: string }
  }
}) {
  const [search, setSearch] = useState("")
  const [createOpen, setCreateOpen] = useState(false)
  const [newFormName, setNewFormName] = useState("")
  const [isCreating, setIsCreating] = useState(false)
  const [embedFor, setEmbedFor] = useState<any>(null)
  const [deleteTarget, setDeleteTarget] = useState<any>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const router = useRouter()
  const { addToast } = useToast()

  const filtered = initialForms.filter((f) =>
    f.name.toLowerCase().includes(search.toLowerCase())
  )

  const handleCreate = async () => {
    if (!newFormName.trim()) return
    if (limits && !limits.forms.allowed) {
      addToast({ type: "error", title: `Limit reached: Upgrade to create more forms.` })
      return
    }
    setIsCreating(true)
    try {
      const id = await createForm(newFormName)
      router.push(`/forms/${id}/builder`)
    } catch (e) {
      console.error(e)
      addToast({ type: "error", title: "Couldn't create form" })
      setIsCreating(false)
    }
  }

  const handleDuplicate = async (form: any) => {
    setBusyId(form.id)
    try {
      await duplicateForm(form.id)
      addToast({ type: "success", title: `Duplicated "${form.name}"` })
      router.refresh()
    } catch (e) {
      addToast({ type: "error", title: "Couldn't duplicate form" })
    } finally {
      setBusyId(null)
    }
  }

  const handleArchiveToggle = async (form: any) => {
    setBusyId(form.id)
    try {
      if (form.status === "archived") {
        await restoreForm(form.id)
        addToast({ type: "success", title: `Restored "${form.name}"` })
      } else {
        await archiveForm(form.id)
        addToast({ type: "success", title: `Archived "${form.name}"` })
      }
      router.refresh()
    } catch (e) {
      addToast({ type: "error", title: "Something went wrong" })
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    const form = deleteTarget
    setDeleteTarget(null)
    setBusyId(form.id)
    try {
      await deleteForm(form.id)
      addToast({ type: "success", title: `Deleted "${form.name}"` })
      router.refresh()
    } catch (e) {
      addToast({ type: "error", title: "Couldn't delete form" })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold text-foreground">Forms</h1>
          <p className="text-[13px] text-muted-foreground mt-0.5">
            Create, manage, and embed your forms
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          {limits && (
            <div className="flex gap-4 items-center mr-4 bg-accent-soft px-3 py-1.5 rounded-lg border border-primary/20 text-[11px]">
              <div>
                <div className="flex justify-between gap-2 mb-1"><span className="text-muted-foreground">Forms</span> <span className="font-medium text-foreground">{limits.forms.current} / {limits.forms.limit > 9999 ? "∞" : limits.forms.limit}</span></div>
                <div className="w-32 h-1.5 bg-background rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${Math.min(100, (limits.forms.current / limits.forms.limit) * 100)}%`, minWidth: limits.forms.current > 0 ? '6px' : '0' }} />
                </div>
              </div>
              <div className="w-px h-6 bg-border" />
              <div>
                <div className="flex justify-between gap-2 mb-1"><span className="text-muted-foreground" title="Submissions limit resets monthly">Submissions/mo</span> <span className="font-medium text-foreground">{limits.submissions.current} / {limits.submissions.limit > 9999 ? "∞" : limits.submissions.limit}</span></div>
                <div className="w-32 h-1.5 bg-background rounded-full overflow-hidden">
                  <div className="h-full bg-success rounded-full transition-all" style={{ width: `${Math.min(100, (limits.submissions.current / limits.submissions.limit) * 100)}%`, minWidth: limits.submissions.current > 0 ? '6px' : '0' }} />
                </div>
              </div>
            </div>
          )}
          <Button className="gap-2" onClick={() => setCreateOpen(true)} disabled={limits && !limits.forms.allowed}>
            <Plus className="w-4 h-4" />
            Create Form
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search forms..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<FileText className="w-10 h-10" />}
          title="No forms found"
          description="Create your first form to start collecting submissions."
          action={
            <Button onClick={() => setCreateOpen(true)} className="gap-2" disabled={limits && !limits.forms.allowed}>
              <Plus className="w-4 h-4" /> Create Form
            </Button>
          }
        />
      ) : (
        <Card>
          <div className="grid grid-cols-[1fr_100px_100px_100px_100px_120px_40px] gap-4 px-5 py-3 border-b border-border text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">
            <span>Form</span>
            <span>Status</span>
            <span className="text-right">Views</span>
            <span className="text-right">Submissions</span>
            <span className="text-right">CVR</span>
            <span className="text-right">Created</span>
            <span></span>
          </div>
          <div className="divide-y divide-border-line">
            {filtered.map((form) => {
              const cvr = form.views > 0 ? `${((form._count?.submissions || 0) / form.views * 100).toFixed(1)}%` : "—"
              return (
                <div
                  key={form.id}
                  className={`grid grid-cols-[1fr_100px_100px_100px_100px_120px_40px] gap-4 px-5 py-3.5 items-center hover:bg-border-soft/50 transition-colors group ${busyId === form.id ? "opacity-50 pointer-events-none" : ""}`}
                >
                  <div>
                    <Link
                      href={`/forms/${form.id}/builder`}
                      className="text-[13px] font-medium text-foreground hover:text-primary transition-colors truncate block"
                    >
                      {form.name}
                    </Link>
                    <p className="text-[12px] text-muted-foreground truncate">{form.id}</p>
                  </div>
                  <div>
                    <Badge
                      variant="secondary"
                      className={form.status === "published" ? "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 border-emerald-500/20" : ""}
                    >
                      {form.status}
                    </Badge>
                  </div>
                  <div className="text-right">
                    <span className="text-[13px] text-muted-foreground flex items-center justify-end gap-1">
                      <Eye className="w-3 h-3 text-muted-foreground" />
                      {form.views || 0}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[13px] text-muted-foreground flex items-center justify-end gap-1">
                      <Inbox className="w-3 h-3 text-muted-foreground" />
                      {form._count?.submissions || 0}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[13px] text-muted-foreground flex items-center justify-end gap-1">
                      <TrendingUp className="w-3 h-3 text-muted-foreground" />
                      {cvr}
                    </span>
                  </div>
                  <div className="text-right text-[12px] text-muted-foreground truncate">
                    {new Date(form.createdAt).toLocaleDateString("en-GB")}
                  </div>
                  <div className="relative">
                    <DropdownMenu>
                      <DropdownMenuTrigger className="p-1.5 rounded-[6px] text-muted-foreground hover:text-foreground hover:bg-border-soft transition-colors opacity-0 group-hover:opacity-100">
                        <MoreHorizontal className="w-4 h-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => router.push(`/forms/${form.id}/builder`)}>
                          <ExternalLink className="w-4 h-4 mr-2" /> Open Builder
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => router.push(`/forms/${form.id}/analytics`)}>
                          <BarChart3 className="w-4 h-4 mr-2" /> View Analytics
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => window.open(`/forms/${form.id}`, '_blank')}>
                          <Eye className="w-4 h-4 mr-2" /> Preview Form
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setEmbedFor(form)}>
                          <Code className="w-4 h-4 mr-2" /> Get Embed Code
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleDuplicate(form)}
                          disabled={limits ? !limits.forms.allowed : false}
                          title={limits && !limits.forms.allowed ? "Limit reached - Upgrade to duplicate" : undefined}
                        >
                          <Copy className="w-4 h-4 mr-2" /> Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleArchiveToggle(form)}>
                          {form.status === "archived" ? (
                            <><ArchiveRestore className="w-4 h-4 mr-2" /> Restore</>
                          ) : (
                            <><Archive className="w-4 h-4 mr-2" /> Archive</>
                          )}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setDeleteTarget(form)} className="text-destructive focus:bg-destructive/10 focus:text-destructive">
                          <Trash2 className="w-4 h-4 mr-2" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      )}

      <Dialog open={createOpen} onOpenChange={(open) => !open && setCreateOpen(false)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create new form</DialogTitle>
            <DialogDescription>Give your form a name to get started.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="form-name">Form name</Label>
              <Input
                id="form-name"
                placeholder="e.g. Contact Form"
                value={newFormName}
                onChange={(e) => setNewFormName(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setCreateOpen(false)} disabled={isCreating}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={isCreating || !newFormName.trim()}>
              {isCreating ? "Creating..." : "Create & Open Builder"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <EmbedModal form={embedFor} onClose={() => setEmbedFor(null)} />

      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete "{deleteTarget?.name}"?</DialogTitle>
            <DialogDescription>This permanently deletes the form and all its submissions. Existing embeds on live sites will stop working immediately.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete Form</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
