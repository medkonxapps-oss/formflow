"use client"

import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { updateSubmission, deleteSubmission, bulkUpdateSubmissions, bulkDeleteSubmissions } from "@/actions/submissions"
import { useRouter } from "next/navigation"
import {
  Search,
  Download,
  Star,
  Archive,
  ArchiveRestore,
  Trash2,
  Mail,
  X,
  Tag,
  CheckSquare,
  Square,
  Filter,
} from "lucide-react"
import { cn } from "@/lib/utils"

function formatUnknownKey(key: string) {
  if (/^field_\d+/i.test(key)) {
    const suffix = key.replace(/^field_\d+_?/i, '')
    return suffix ? `Deleted Field (${suffix})` : `Deleted Field`
  }
  return key.replace(/_/g, ' ') || key
}

function getFieldLabel(key: string, fields: any[]) {
  if (!fields || !Array.isArray(fields)) return formatUnknownKey(key)
  let fieldDef = fields.find((f: any) => f.id === key)
  if (!fieldDef) {
    const baseId = key.replace(/_(first|last|street|city|state|zip)$/, '')
    fieldDef = fields.find((f: any) => f.id === baseId)
    if (fieldDef) {
      const suffix = key.split('_').pop()
      return `${fieldDef.label} (${suffix})`
    }
  }
  return fieldDef?.label || formatUnknownKey(key)
}

function toCsv(rows: any[]) {
  const keys = Array.from(new Set(rows.flatMap((r) => Object.keys(r.payload || {}))))
  
  const headerMap: Record<string, string> = {}
  for (const r of rows) {
    const fields = Array.isArray(r.form?.fields) ? r.form.fields : []
    for (const k of keys) {
      if (!headerMap[k] && r.payload?.[k] !== undefined) {
        headerMap[k] = getFieldLabel(k, fields)
      }
    }
  }

  const header = ["id", "form", "status", "country", "device", "browser", "source", "createdAt", ...keys.map(k => headerMap[k] || k)]
  const lines = [header.join(",")]
  for (const r of rows) {
    const line = [
      r.id,
      r.form?.name || "",
      r.status,
      r.country || "",
      r.device || "",
      r.browser || "",
      r.source || "",
      new Date(r.createdAt).toISOString(),
      ...keys.map((k) => JSON.stringify(r.payload?.[k] ?? "")),
    ]
    lines.push(line.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
  }
  return lines.join("\n")
}

function toJson(rows: any[]) {
  return JSON.stringify(
    rows.map((r) => {
      const fields = Array.isArray(r.form?.fields) ? r.form.fields : []
      const humanData: Record<string, any> = {}
      for (const [k, v] of Object.entries(r.payload || {})) {
        humanData[getFieldLabel(k, fields)] = v
      }
      return {
        id: r.id,
        form: r.form?.name,
        status: r.status,
        starred: r.starred,
        tags: r.tags,
        data: humanData,
        meta: {
          country: r.country,
          device: r.device,
          browser: r.browser,
          os: r.os,
          source: r.source,
          ip: r.ip,
          utmSource: r.utmSource,
          utmMedium: r.utmMedium,
          utmCampaign: r.utmCampaign,
        },
        createdAt: r.createdAt,
      }
    }),
    null,
    2
  )
}

export default function SubmissionsClient({ initialSubmissions }: { initialSubmissions: any[] }) {
  const [search, setSearch] = useState("")
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [tab, setTab] = useState("all")
  const [noteDraft, setNoteDraft] = useState("")
  const [tagDraft, setTagDraft] = useState("")
  const [busyId, setBusyId] = useState<string | null>(null)
  const [checkedIds, setCheckedIds] = useState<Set<string>>(new Set())
  const [filterForm, setFilterForm] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")
  const [filterTag, setFilterTag] = useState("all")
  const [filterCountry, setFilterCountry] = useState("all")
  const [filterDevice, setFilterDevice] = useState("all")
  const [showFilters, setShowFilters] = useState(false)
  const router = useRouter()
  const { addToast } = useToast()

  // Unique form names for filter dropdown
  const formOptions = useMemo(() => {
    const names = Array.from(new Set(initialSubmissions.map((s) => s.form?.name).filter(Boolean)))
    return [{ value: "all", label: "All forms" }, ...names.map((n) => ({ value: n, label: n }))]
  }, [initialSubmissions])

  const tagOptions = useMemo(() => {
    const tags = new Set<string>()
    for (const s of initialSubmissions) {
      if (s.tags && Array.isArray(s.tags)) {
        s.tags.forEach((t: string) => tags.add(t))
      }
    }
    const uniqueTags = Array.from(tags).sort()
    return [{ value: "all", label: "All tags" }, ...uniqueTags.map(t => ({ value: t, label: t }))]
  }, [initialSubmissions])

  const countryOptions = useMemo(() => {
    const countries = Array.from(new Set(initialSubmissions.map((s) => s.country).filter(Boolean)))
    return [{ value: "all", label: "All countries" }, ...countries.map((c) => {
      let label = c
      try { label = new Intl.DisplayNames(['en'], { type: 'region' }).of(c as string) || c as string } catch (e) {}
      return { value: c as string, label: label as string }
    }).sort((a, b) => a.label.localeCompare(b.label))]
  }, [initialSubmissions])

  const deviceOptions = useMemo(() => {
    const devices = Array.from(new Set(initialSubmissions.map((s) => s.device).filter(Boolean)))
    return [{ value: "all", label: "All devices" }, ...devices.map((d) => ({ value: d as string, label: d as string })).sort((a, b) => a.label.localeCompare(b.label))]
  }, [initialSubmissions])

  const statusOptions = [
    { value: "all", label: "All statuses" },
    { value: "new", label: "New" },
    { value: "read", label: "Read" },
    { value: "archived", label: "Archived" },
  ]

  const counts = useMemo(() => ({
    all: initialSubmissions.length,
    new: initialSubmissions.filter((s) => s.status === "new").length,
    starred: initialSubmissions.filter((s) => s.starred).length,
    archived: initialSubmissions.filter((s) => s.status === "archived").length,
  }), [initialSubmissions])

  const filtered = initialSubmissions.filter((s) => {
    const payloadString = JSON.stringify(s.payload || {}).toLowerCase()
    if (!payloadString.includes(search.toLowerCase())) return false
    if (filterForm !== "all" && s.form?.name !== filterForm) return false
    if (filterStatus !== "all" && s.status !== filterStatus) return false
    if (filterTag !== "all" && !(s.tags || []).includes(filterTag)) return false
    if (filterCountry !== "all" && s.country !== filterCountry) return false
    if (filterDevice !== "all" && s.device !== filterDevice) return false
    if (tab === "new") return s.status === "new"
    if (tab === "starred") return s.starred
    if (tab === "archived") return s.status === "archived"
    return true
  })

  const selected = initialSubmissions.find((s) => s.id === selectedId)
  const allChecked = filtered.length > 0 && filtered.every((s) => checkedIds.has(s.id))
  const someChecked = checkedIds.size > 0

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const toggleAll = () => {
    if (allChecked) {
      setCheckedIds(new Set())
    } else {
      setCheckedIds(new Set(filtered.map((s) => s.id)))
    }
  }

  const getDisplayInfo = (sub: any) => {
    const payload = sub.payload || {}
    const fields = Array.isArray(sub.form?.fields) ? sub.form.fields : []
    
    let name = "Unknown"
    let email = "No email"

    if (payload.name) name = payload.name
    else if (payload.fullName) name = payload.fullName
    else if (payload.firstName) name = payload.firstName
    else {
      const nameField = fields.find((f:any) => f.type === 'name')
      if (nameField) {
        const first = payload[`${nameField.id}_first`] || ""
        const last = payload[`${nameField.id}_last`] || ""
        if (first || last) name = `${first} ${last}`.trim()
      } else {
         const firstText = fields.find((f:any) => ['text', 'textarea'].includes(f.type))
         if (firstText && payload[firstText.id]) name = payload[firstText.id]
      }
    }

    if (payload.email) email = payload.email
    else if (payload.emailAddress) email = payload.emailAddress
    else {
       const emailField = fields.find((f:any) => f.type === 'email')
       if (emailField && payload[emailField.id]) email = payload[emailField.id]
    }

    return { name, email }
  }

  const openSubmission = (sub: any) => {
    setSelectedId(sub.id)
    setNoteDraft(sub.notes || "")
    setTagDraft("")
    if (sub.status === "new") {
      updateSubmission(sub.id, { status: "read" }).then(() => router.refresh())
    }
  }

  const runUpdate = async (id: string, patch: any, successMsg?: string) => {
    setBusyId(id)
    try {
      await updateSubmission(id, patch)
      if (successMsg) addToast({ type: "success", title: successMsg })
      router.refresh()
    } catch {
      addToast({ type: "error", title: "Couldn't update submission" })
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (id: string) => {
    setBusyId(id)
    try {
      await deleteSubmission(id)
      addToast({ type: "success", title: "Submission deleted" })
      setSelectedId(null)
      router.refresh()
    } catch {
      addToast({ type: "error", title: "Couldn't delete submission" })
    } finally {
      setBusyId(null)
    }
  }

  const handleBulkArchive = async () => {
    const ids = Array.from(checkedIds)
    try {
      await bulkUpdateSubmissions(ids, { status: "archived" })
      addToast({ type: "success", title: `${ids.length} submission${ids.length > 1 ? "s" : ""} archived` })
      setCheckedIds(new Set())
      router.refresh()
    } catch {
      addToast({ type: "error", title: "Bulk archive failed" })
    }
  }

  const handleBulkDelete = async () => {
    const ids = Array.from(checkedIds)
    try {
      await bulkDeleteSubmissions(ids)
      addToast({ type: "success", title: `${ids.length} submission${ids.length > 1 ? "s" : ""} deleted` })
      setCheckedIds(new Set())
      if (selectedId && ids.includes(selectedId)) setSelectedId(null)
      router.refresh()
    } catch {
      addToast({ type: "error", title: "Bulk delete failed" })
    }
  }

  const [exportFormat, setExportFormat] = useState<"csv" | "json">("csv")

  const handleExport = () => {
    const toExport = someChecked ? filtered.filter((s) => checkedIds.has(s.id)) : filtered
    const isJson = exportFormat === "json"
    const content = isJson ? toJson(toExport) : toCsv(toExport)
    const blob = new Blob([content], { type: isJson ? "application/json" : "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `submissions-${new Date().toISOString().slice(0, 10)}.${isJson ? "json" : "csv"}`
    a.click()
    URL.revokeObjectURL(url)
    addToast({ type: "success", title: `Exported ${toExport.length} submissions as ${exportFormat.toUpperCase()}` })
  }

  const addTag = () => {
    if (!selected || !tagDraft.trim()) return
    const nextTags = [...(selected.tags || []), tagDraft.trim()]
    runUpdate(selected.id, { tags: nextTags })
    setTagDraft("")
  }

  const removeTag = (tag: string) => {
    if (!selected) return
    runUpdate(selected.id, { tags: (selected.tags || []).filter((t: string) => t !== tag) })
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold text-foreground">Submissions</h1>
          <p className="text-[13px] text-muted-foreground mt-0.5">View and manage all form submissions</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-[6px] border border-border overflow-hidden">
            <button
              onClick={() => setExportFormat("csv")}
              className={`px-2.5 py-1.5 text-[12px] font-medium transition-colors ${exportFormat === "csv" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-border-soft"}`}
            >
              CSV
            </button>
            <button
              onClick={() => setExportFormat("json")}
              className={`px-2.5 py-1.5 text-[12px] font-medium transition-colors ${exportFormat === "json" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-border-soft"}`}
            >
              JSON
            </button>
          </div>
          <Button variant="secondary" className="gap-2" onClick={handleExport}>
            <Download className="w-4 h-4" />
            {someChecked ? `Export ${checkedIds.size} selected` : "Export"}
          </Button>
        </div>
      </div>

      {/* Search + Filters */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search submissions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button
          variant="secondary"
          size="sm"
          className={cn("gap-1", showFilters && "ring-2 ring-accent-strong")}
          onClick={() => setShowFilters((v) => !v)}
        >
          <Filter className="w-3.5 h-3.5" /> Filters
          {(filterForm !== "all" || filterStatus !== "all" || filterTag !== "all" || filterCountry !== "all" || filterDevice !== "all") && (
            <span className="w-4 h-4 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center">
              {[filterForm !== "all", filterStatus !== "all", filterTag !== "all", filterCountry !== "all", filterDevice !== "all"].filter(Boolean).length}
            </span>
          )}
        </Button>
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="flex items-center gap-3 p-3 bg-border-soft/40 rounded-[10px] flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-muted-foreground">Form:</span>
            <Select value={filterForm} onValueChange={(val) => { if(val) setFilterForm(val) }}>
              <SelectTrigger className="h-8 text-[13px] min-w-[150px]">
                <SelectValue placeholder="All forms" />
              </SelectTrigger>
              <SelectContent>
                {formOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-muted-foreground">Status:</span>
            <Select value={filterStatus} onValueChange={(val) => { if(val) setFilterStatus(val) }}>
              <SelectTrigger className="h-8 text-[13px] min-w-[130px]">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-muted-foreground">Tag:</span>
            <Select value={filterTag} onValueChange={(val) => { if(val) setFilterTag(val) }}>
              <SelectTrigger className="h-8 text-[13px] min-w-[130px]">
                <SelectValue placeholder="All tags" />
              </SelectTrigger>
              <SelectContent>
                {tagOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-muted-foreground">Country:</span>
            <Select value={filterCountry} onValueChange={(val) => { if(val) setFilterCountry(val) }}>
              <SelectTrigger className="h-8 text-[13px] min-w-[130px]">
                <SelectValue placeholder="All countries" />
              </SelectTrigger>
              <SelectContent>
                {countryOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-muted-foreground">Device:</span>
            <Select value={filterDevice} onValueChange={(val) => { if(val) setFilterDevice(val) }}>
              <SelectTrigger className="h-8 text-[13px] min-w-[130px]">
                <SelectValue placeholder="All devices" />
              </SelectTrigger>
              <SelectContent>
                {deviceOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {(filterForm !== "all" || filterStatus !== "all" || filterTag !== "all" || filterCountry !== "all" || filterDevice !== "all") && (
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground gap-1 text-[12px]"
              onClick={() => { setFilterForm("all"); setFilterStatus("all"); setFilterTag("all"); setFilterCountry("all"); setFilterDevice("all"); }}
            >
              <X className="w-3 h-3" /> Clear
            </Button>
          )}
        </div>
      )}

      <Tabs value={tab} onValueChange={(t) => { setTab(t); setCheckedIds(new Set()) }} className="w-full">
        <TabsList>
          <TabsTrigger value="all">All ({counts.all})</TabsTrigger>
          <TabsTrigger value="new">New ({counts.new})</TabsTrigger>
          <TabsTrigger value="starred">Starred ({counts.starred})</TabsTrigger>
          <TabsTrigger value="archived">Archived ({counts.archived})</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Bulk action bar */}
      {someChecked && (
        <div className="flex items-center gap-3 px-4 py-2.5 bg-accent-soft/50 border border-primary/20 rounded-[10px]">
          <span className="text-[13px] font-medium text-primary">{checkedIds.size} selected</span>
          <div className="flex items-center gap-2 ml-auto">
            <Button variant="secondary" size="sm" className="gap-1" onClick={handleBulkArchive}>
              <Archive className="w-3.5 h-3.5" /> Archive
            </Button>
            <Button variant="secondary" size="sm" className="gap-1 text-danger hover:text-danger" onClick={handleBulkDelete}>
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setCheckedIds(new Set())}>
              <X className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      )}

      {/* Table + Detail panel */}
      <div className="flex gap-0 border border-border rounded-[12px] overflow-hidden bg-background">
        {/* Table */}
        <div className={cn("flex-1 min-w-0", selectedId && "border-r border-border")}>
          <div className="grid grid-cols-[32px_1fr_140px_100px_100px_80px] gap-2 px-4 py-2.5 border-b border-border text-[11px] font-semibold uppercase tracking-wider text-muted-foreground bg-border-soft/30">
            <button onClick={toggleAll} className="flex items-center justify-center">
              {allChecked ? (
                <CheckSquare className="w-3.5 h-3.5 text-primary" />
              ) : (
                <Square className="w-3.5 h-3.5" />
              )}
            </button>
            <span>Contact</span>
            <span>Form</span>
            <span>Country</span>
            <span>Date</span>
            <span>Status</span>
          </div>
          <div className="divide-y divide-border-line">
            {filtered.length === 0 && (
              <div className="px-4 py-12 text-center text-[13px] text-muted-foreground">
                No submissions match your filters.
              </div>
            )}
            {filtered.map((sub) => {
              const { name, email } = getDisplayInfo(sub)
              const isChecked = checkedIds.has(sub.id)
              return (
                <div
                  key={sub.id}
                  className={cn(
                    "grid grid-cols-[32px_1fr_140px_100px_100px_80px] gap-2 px-4 py-3 items-center cursor-pointer transition-colors",
                    busyId === sub.id && "opacity-50 pointer-events-none",
                    selectedId === sub.id ? "bg-accent-soft/40" : "hover:bg-border-soft/50",
                    isChecked && "bg-accent-soft/20"
                  )}
                >
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleCheck(sub.id) }}
                    className="flex items-center justify-center"
                  >
                    {isChecked ? (
                      <CheckSquare className="w-3.5 h-3.5 text-primary" />
                    ) : (
                      <Square className="w-3.5 h-3.5 text-muted-foreground" />
                    )}
                  </button>
                  <div className="flex items-center gap-3 min-w-0" onClick={() => openSubmission(sub)}>
                    <div className="w-8 h-8 rounded-full bg-accent-soft flex items-center justify-center text-primary text-[11px] font-semibold shrink-0">
                      {name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        {sub.starred && <Star className="w-3 h-3 text-warning fill-warning" />}
                        <p className={cn("text-[13px] text-foreground truncate", sub.status === "new" ? "font-semibold" : "font-medium")}>{name}</p>
                      </div>
                      <p className="text-[12px] text-muted-foreground truncate">{email}</p>
                    </div>
                  </div>
                  <span className="text-[12px] text-muted-foreground truncate" onClick={() => openSubmission(sub)}>{sub.form?.name || "Unknown"}</span>
                  <span className="text-[12px] text-muted-foreground truncate" onClick={() => openSubmission(sub)}>
                    {sub.country ? (
                      (() => {
                        try {
                          return new Intl.DisplayNames(['en'], { type: 'region' }).of(sub.country) || sub.country
                        } catch (e) {
                          return sub.country
                        }
                      })()
                    ) : "—"}
                  </span>
                  <span className="text-[12px] text-muted-foreground truncate" onClick={() => openSubmission(sub)}>
                    <span className="block">{new Date(sub.createdAt).toLocaleDateString("en-GB")}</span>
                    <span className="block text-[11px] opacity-70">{new Date(sub.createdAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</span>
                  </span>
                  <div onClick={() => openSubmission(sub)}>
                    <Badge 
                      variant={sub.status === "archived" ? "secondary" : "default"}
                      className={sub.status === "new" ? "bg-emerald-500 hover:bg-emerald-600 text-primary-foreground" : ""}
                    >
                      {sub.status}
                    </Badge>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Detail Panel */}
        {selected && (
          <div className="w-[380px] shrink-0 overflow-y-auto max-h-[800px]">
            <div className="p-5 border-b border-border flex items-center justify-between">
              <h3 className="text-[15px] font-semibold text-foreground">Submission Details</h3>
              <button onClick={() => setSelectedId(null)} className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-border-soft transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-5">
              {/* Actions */}
              <div className="flex gap-2 flex-wrap">
                <Button
                  variant="secondary" size="sm" className="gap-1 flex-1"
                  onClick={() => {
                    const { email } = getDisplayInfo(selected)
                    if (email && email !== "No email") window.location.href = `mailto:${email}`
                  }}
                >
                  <Mail className="w-3.5 h-3.5" /> Reply
                </Button>
                <Button
                  variant="secondary" size="sm" className="gap-1"
                  onClick={() => runUpdate(selected.id, { starred: !selected.starred }, selected.starred ? "Unstarred" : "Starred")}
                >
                  <Star className={cn("w-3.5 h-3.5", selected.starred && "fill-warning text-warning")} />
                </Button>
                <Button
                  variant="secondary" size="sm" className="gap-1"
                  onClick={() => runUpdate(selected.id, { status: selected.status === "archived" ? "read" : "archived" }, selected.status === "archived" ? "Restored" : "Archived")}
                >
                  {selected.status === "archived" ? <ArchiveRestore className="w-3.5 h-3.5" /> : <Archive className="w-3.5 h-3.5" />}
                </Button>
                <Button variant="secondary" size="sm" className="gap-1" onClick={() => handleDelete(selected.id)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>

              {/* Form Data */}
              <div className="space-y-3">
                <h4 className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">Form Data</h4>
                <div className="space-y-2.5">
                  {Object.entries(selected.payload || {}).map(([key, value]) => {
                    const fields = Array.isArray(selected.form?.fields) ? selected.form.fields : []
                    const label = getFieldLabel(key, fields)
                    return (
                      <div key={key}>
                        <span className="text-[11px] text-muted-foreground uppercase tracking-wider">{label}</span>
                        <p className="text-[13px] text-foreground whitespace-pre-wrap">{String(value)}</p>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Tags */}
              <div className="space-y-2">
                <h4 className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                  <Tag className="w-3 h-3" /> Tags
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {(selected.tags || []).map((tag: string) => (
                    <Badge key={tag} variant="secondary">
                      <span className="flex items-center gap-1">
                        {tag}
                        <X className="w-2.5 h-2.5 cursor-pointer opacity-60 hover:opacity-100" onClick={() => removeTag(tag)} />
                      </span>
                    </Badge>
                  ))}
                  {(!selected.tags || selected.tags.length === 0) && (
                    <span className="text-[12px] text-muted-foreground">No tags yet</span>
                  )}
                </div>
                <div className="flex gap-1.5">
                  <Input
                    placeholder="Add a tag..."
                    value={tagDraft}
                    onChange={(e) => setTagDraft(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addTag()}
                    className="text-[12px] h-8"
                  />
                  <Button size="sm" onClick={addTag}>Add</Button>
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <h4 className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">Internal Notes</h4>
                <textarea
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  onBlur={() => {
                    if (noteDraft !== (selected.notes || "")) runUpdate(selected.id, { notes: noteDraft })
                  }}
                  placeholder="Add a note for your team..."
                  rows={3}
                  className="w-full rounded-[8px] border border-border px-3 py-2 text-[13px] outline-none focus:border-primary resize-none"
                />
              </div>

              {/* Meta */}
              <div className="space-y-2 border-t border-border pt-4">
                <h4 className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">Metadata</h4>
                <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground mt-2">
                  <div className="p-2 rounded-md bg-secondary/30 border border-border/50 col-span-2 sm:col-span-1">
                    <span className="block font-medium text-foreground">Submitted</span>
                    <span>{selected.createdAt ? new Date(selected.createdAt).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "Unknown"}</span>
                  </div>
                  <div className="p-2 rounded-md bg-secondary/30 border border-border/50 col-span-2 sm:col-span-1">
                    <span className="block font-medium text-foreground">Device / OS</span>
                    <span>{selected.device || "Unknown"} - {selected.os || "Unknown"}</span>
                  </div>
                  <div className="p-2 rounded-md bg-secondary/30 border border-border/50 col-span-2 sm:col-span-1">
                    <span className="block font-medium text-foreground">Browser</span>
                    <span>{selected.browser || "Unknown"}</span>
                  </div>
                  <div className="p-2 rounded-md bg-secondary/30 border border-border/50 col-span-2 sm:col-span-1">
                    <span className="block font-medium text-foreground">Country</span>
                    <span>
                      {selected.country ? (
                        (() => {
                          try {
                            return new Intl.DisplayNames(['en'], { type: 'region' }).of(selected.country) || selected.country
                          } catch (e) {
                            return selected.country
                          }
                        })()
                      ) : "Unknown"}
                    </span>
                  </div>
                  <div className="p-2 rounded-md bg-secondary/30 border border-border/50 col-span-2 sm:col-span-1">
                    <span className="block font-medium text-foreground">IP Address</span>
                    <span>{selected.ip || "Unknown"}</span>
                  </div>
                  <div className="p-2 rounded-md bg-secondary/30 border border-border/50 col-span-2 sm:col-span-1 overflow-hidden">
                    <span className="block font-medium text-foreground">Source URL</span>
                    <span className="block truncate" title={selected.source || "Unknown"}>{selected.source || "Unknown"}</span>
                  </div>
                </div>
                {(selected.utmSource || selected.utmMedium || selected.utmCampaign) && (
                  <div className="mt-2 pt-2 border-t border-border">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">UTM</p>
                    <div className="grid grid-cols-2 gap-y-1.5 gap-x-4 text-[12px] text-muted-foreground">
                      {[
                        ["Source", selected.utmSource],
                        ["Medium", selected.utmMedium],
                        ["Campaign", selected.utmCampaign],
                      ].filter(([, v]) => v).map(([label, val]) => (
                        <div key={label}>
                          <span className="text-muted-foreground">{label}: </span>
                          <span>{val}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
