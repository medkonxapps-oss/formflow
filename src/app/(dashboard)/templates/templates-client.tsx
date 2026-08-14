"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { useTemplate } from "@/actions/templates"
import { TEMPLATES, TEMPLATE_CATEGORIES, type Template } from "@/lib/templates"
import {
  Sparkles, Lock, ArrowRight, FileText, Loader2, X, Eye, icons, Search
} from "lucide-react"
import { cn } from "@/lib/utils"

function DynamicIcon({ name, className }: { name: string, className?: string }) {
  const Icon = (icons as any)[name] || icons.FileText
  return <Icon className={className} />
}

const FIELD_TYPE_LABEL: Record<string, string> = {
  text: "Text",
  email: "Email",
  phone: "Phone",
  textarea: "Long Text",
  number: "Number",
  date: "Date",
  dropdown: "Dropdown",
  radio: "Multiple Choice",
  multi_select: "Multi-Select",
  checkbox: "Checkbox",
  rating: "Rating",
  file: "File Upload",
  signature: "Signature",
}

function PlanBadge({ plan }: { plan: "free" | "paid" }) {
  if (plan === "free") return (
    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-success-soft text-success">FREE</span>
  )
  return (
    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-accent-soft text-primary">PRO</span>
  )
}

function TemplateCard({
  template,
  userPlan,
  onPreview,
  onUse,
  busy,
}: {
  template: Template
  userPlan: string
  onPreview: () => void
  onUse: () => void
  busy: boolean
}) {
  const isLocked = template.plan === "paid" && !["starter", "pro", "agency"].includes(userPlan)

  return (
    <div
      className={cn(
        "group relative bg-card border border-border-line rounded-xl p-5 flex flex-col gap-3",
        "hover:border-primary/30 hover:shadow-md transition-all duration-200",
        isLocked && "opacity-80"
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary">
            <DynamicIcon name={template.icon} className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-[14px] font-semibold text-foreground leading-tight">{template.name}</h3>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {template.fieldCount} fields
            </p>
          </div>
        </div>
        <PlanBadge plan={template.plan} />
      </div>

      {/* Description */}
      <p className="text-[12.5px] text-muted-foreground leading-relaxed flex-1">
        {template.description}
      </p>

      {/* Tags */}
      {template.tags && template.tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {template.tags.map(tag => (
            <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-border-soft text-muted-foreground">
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2 pt-1">
        <Button
          variant="secondary"
          size="sm"
          className="gap-1.5 flex-1"
          onClick={onPreview}
        >
          <Eye className="w-3.5 h-3.5" />
          Preview
        </Button>
        {isLocked ? (
          <Button
            size="sm"
            className="gap-1.5 flex-1"
            variant="secondary"
            onClick={() => window.open("/billing", "_self")}
          >
            <Lock className="w-3.5 h-3.5" />
            Upgrade
          </Button>
        ) : (
          <Button
            size="sm"
            className="gap-1.5 flex-1"
            onClick={onUse}
            disabled={busy}
          >
            {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ArrowRight className="w-3.5 h-3.5" />}
            {busy ? "Creating..." : "Use Template"}
          </Button>
        )}
      </div>
    </div>
  )
}

function PreviewModal({
  template,
  open,
  onClose,
  onUse,
  busy,
  userPlan,
}: {
  template: Template | null
  open: boolean
  onClose: () => void
  onUse: () => void
  busy: boolean
  userPlan: string
}) {
  if (!template) return null
  const isLocked = template.plan === "paid" && !["starter", "pro", "agency"].includes(userPlan)

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg max-h-[85vh] flex flex-col">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <span className="text-2xl">{template.icon}</span>
            <div>
              <DialogTitle>{template.name}</DialogTitle>
              <DialogDescription className="text-[12px] mt-0.5">{template.description}</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Field list */}
        <div className="flex-1 overflow-y-auto">
          <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            {template.fields.length} Fields
          </p>
          <div className="space-y-2">
            {template.fields.map((field, i) => (
              <div key={field.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/40 border border-border-line/50">
                <span className="text-[12px] font-medium text-muted-foreground w-5 shrink-0 text-center">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium text-foreground truncate">{field.label}</p>
                  {field.placeholder && (
                    <p className="text-[11px] text-muted-foreground truncate">e.g. {field.placeholder}</p>
                  )}
                  {field.options && field.options.length > 0 && (
                    <p className="text-[11px] text-muted-foreground truncate">
                      Options: {field.options.slice(0, 3).join(", ")}{field.options.length > 3 ? ` +${field.options.length - 3} more` : ""}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-border-soft text-muted-foreground font-medium">
                    {FIELD_TYPE_LABEL[field.type] || field.type}
                  </span>
                  {field.required && (
                    <span className="text-[10px] text-red-500 font-semibold">*</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <DialogFooter className="gap-2 pt-4 border-t border-border-line">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          {isLocked ? (
            <Button onClick={() => window.open("/billing", "_self")} className="gap-2">
              <Lock className="w-4 h-4" /> Upgrade to Use
            </Button>
          ) : (
            <Button onClick={onUse} disabled={busy} className="gap-2">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
              {busy ? "Creating form..." : "Use This Template"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default function TemplatesClient({ plan, limits }: { plan: string, limits?: any }) {
  const [search, setSearch] = useState("")
  const [activeCategory, setActiveCategory] = useState("all")
  const [preview, setPreview] = useState<Template | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const { addToast } = useToast()

  const filtered = TEMPLATES.filter(t => {
    const matchesCategory = activeCategory === "all" || t.category === activeCategory
    const matchesSearch = t.name.toLowerCase().includes(search.toLowerCase()) || 
                          t.description.toLowerCase().includes(search.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const handleUse = (template: Template) => {
    if (limits && !limits.allowed) {
      addToast({ type: "error", title: "Limit reached: Upgrade to create more forms from templates." })
      return
    }
    setBusyId(template.id)
    startTransition(async () => {
      try {
        await useTemplate(template.id)
        // redirect happens inside action
      } catch (e: any) {
        addToast({ type: "error", title: e?.message || "Failed to create form from template" })
        setBusyId(null)
      }
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="w-5 h-5 text-primary" />
          <h1 className="text-[22px] font-bold text-foreground">Templates</h1>
        </div>
        <p className="text-[13px] text-muted-foreground">
          Start with a professionally designed template. Customize it in the builder.
        </p>
      </div>

      {/* Plan notice for free users */}
      {plan === "free" && (
        <div className="flex items-center justify-between gap-4 px-4 py-3 rounded-xl border border-primary/20 bg-accent-soft/40">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-primary shrink-0" />
            <p className="text-[13px] text-foreground">
              <span className="font-semibold">Free plan:</span> 3 free templates available. Upgrade to unlock all {TEMPLATES.length} templates.
            </p>
          </div>
          <Button size="sm" className="shrink-0 gap-1.5" onClick={() => window.open("/billing", "_self")}>
            <Sparkles className="w-3.5 h-3.5" />
            Upgrade
          </Button>
        </div>
      )}

      {/* Category Tabs & Search */}
      <div className="flex flex-col sm:flex-row gap-4 sm:items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          {TEMPLATE_CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12.5px] font-medium transition-all",
                activeCategory === cat.id
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-border-soft text-muted-foreground hover:bg-border-line hover:text-foreground"
              )}
            >
              <DynamicIcon name={cat.emoji} className="w-3.5 h-3.5 mr-1" />
              <span>{cat.label}</span>
              {activeCategory !== cat.id && (
                <span className="text-[10px] opacity-60">
                  {cat.id === "all" ? TEMPLATES.length : TEMPLATES.filter(t => t.category === cat.id).length}
                </span>
              )}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-[280px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search templates..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9"
          />
        </div>
      </div>

      {/* Template Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
          <FileText className="w-10 h-10 mb-3 opacity-30" />
          <p className="text-[14px]">No templates in this category yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(template => (
            <TemplateCard
              key={template.id}
              template={template}
              userPlan={plan}
              onPreview={() => setPreview(template)}
              onUse={() => handleUse(template)}
              busy={busyId === template.id && isPending}
            />
          ))}
        </div>
      )}

      {/* Preview Modal */}
      <PreviewModal
        template={preview}
        open={!!preview}
        onClose={() => setPreview(null)}
        onUse={() => preview && handleUse(preview)}
        busy={!!(preview && busyId === preview.id && isPending)}
        userPlan={plan}
      />
    </div>
  )
}
