"use client"

import { useState, useCallback, useRef } from "react"
import { useToast } from "@/hooks/use-toast"
import {
  updatePageContent, updatePageStatus, deletePage,
  updatePageSlug, updatePageTitle,
} from "@/actions/pages"
import {
  ArrowLeft, Save, Globe, Loader2, Trash2, Eye, ExternalLink,
  Monitor, Tablet, Smartphone, Code2, Palette, Zap, Copy,
  Play, RefreshCw, CheckCircle2, AlertCircle, FileCode,
  Edit2, Check, X, Link2, MousePointerClick, ChevronDown, ChevronUp,
} from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"

// ─── Types ───────────────────────────────────────────────────────────────────
type DeviceMode = "desktop" | "tablet" | "mobile"
type ActiveTab = "html" | "css" | "js"

// ─── Default starter template ─────────────────────────────────────────────────
const DEFAULT_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>My Page</title>
</head>
<body>

  <section class="hero">
    <div class="container">
      <span class="badge">✨ Welcome</span>
      <h1>Build Something <span class="highlight">Amazing</span></h1>
      <p class="subhead">Start editing the HTML, CSS, and JS tabs to create your perfect page. Changes appear instantly in the preview.</p>
      <div class="cta-group">
        <a href="#" class="btn btn-primary">Get Started →</a>
        <a href="#" class="btn btn-ghost">Learn More</a>
      </div>
    </div>
  </section>

  <section class="features">
    <div class="container">
      <h2 class="section-title">Why Choose Us</h2>
      <div class="grid">
        <div class="card">
          <div class="icon">⚡</div>
          <h3>Blazing Fast</h3>
          <p>Built for speed from the ground up with optimized performance.</p>
        </div>
        <div class="card">
          <div class="icon">🔒</div>
          <h3>Secure by Default</h3>
          <p>Enterprise-grade security protecting your data at every layer.</p>
        </div>
        <div class="card">
          <div class="icon">📈</div>
          <h3>Scales With You</h3>
          <p>From startup to enterprise — our platform grows with your needs.</p>
        </div>
      </div>
    </div>
  </section>

  <footer class="footer">
    <p>© 2024 Your Brand. All rights reserved.</p>
  </footer>

</body>
</html>`

const DEFAULT_CSS = `/* ── Reset & Base ── */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', sans-serif;
  background: #fafafa;
  color: #111827;
  line-height: 1.6;
}

.container { max-width: 1100px; margin: 0 auto; padding: 0 24px; }

/* ── Hero ── */
.hero {
  min-height: 85vh;
  display: flex;
  align-items: center;
  background: linear-gradient(135deg, #0f0f1a 0%, #1a1a3e 50%, #0f0f1a 100%);
  color: #fff;
  text-align: center;
  position: relative;
  overflow: hidden;
}

.hero::before {
  content: '';
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 25% 50%, rgba(99, 102, 241, 0.25) 0%, transparent 50%),
    radial-gradient(circle at 75% 25%, rgba(168, 85, 247, 0.2) 0%, transparent 40%);
}

.hero .container { position: relative; z-index: 1; }

.badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 16px;
  background: rgba(255,255,255,0.1);
  border: 1px solid rgba(255,255,255,0.15);
  border-radius: 999px;
  font-size: 13px;
  font-weight: 600;
  backdrop-filter: blur(8px);
  margin-bottom: 24px;
}

.hero h1 {
  font-size: clamp(36px, 6vw, 72px);
  font-weight: 900;
  letter-spacing: -0.03em;
  line-height: 1.1;
  margin-bottom: 20px;
}

.highlight {
  background: linear-gradient(135deg, #818cf8, #c084fc);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.subhead {
  font-size: 18px;
  opacity: 0.65;
  max-width: 520px;
  margin: 0 auto 40px;
}

.cta-group {
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 14px 32px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
  transition: all 0.2s;
}

.btn-primary {
  background: #fff;
  color: #111;
  box-shadow: 0 8px 32px rgba(0,0,0,0.3);
}
.btn-primary:hover { transform: translateY(-2px); box-shadow: 0 16px 40px rgba(0,0,0,0.4); }

.btn-ghost {
  background: rgba(255,255,255,0.08);
  color: #fff;
  border: 1px solid rgba(255,255,255,0.2);
}
.btn-ghost:hover { background: rgba(255,255,255,0.14); }

/* ── Features ── */
.features { padding: 100px 0; background: #f8fafc; }

.section-title {
  font-size: 36px;
  font-weight: 900;
  text-align: center;
  margin-bottom: 60px;
  color: #111827;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
}

.card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 20px;
  padding: 32px;
  transition: all 0.2s;
}
.card:hover { box-shadow: 0 16px 40px rgba(0,0,0,0.08); transform: translateY(-4px); }

.icon { font-size: 36px; margin-bottom: 16px; }
.card h3 { font-size: 18px; font-weight: 700; margin-bottom: 8px; color: #111827; }
.card p { font-size: 14px; color: #6b7280; line-height: 1.7; }

/* ── Footer ── */
.footer {
  padding: 40px 24px;
  background: #0f0f1a;
  color: rgba(255,255,255,0.4);
  text-align: center;
  font-size: 13px;
}`

const DEFAULT_JS = `// ── Your JavaScript goes here ──
document.addEventListener('DOMContentLoaded', () => {
  const cards = document.querySelectorAll('.card')
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.style.opacity = '1'
          entry.target.style.transform = 'translateY(0)'
        }, i * 100)
        observer.unobserve(entry.target)
      }
    })
  }, { threshold: 0.1 })

  cards.forEach(card => {
    card.style.opacity = '0'
    card.style.transform = 'translateY(24px)'
    card.style.transition = 'opacity 0.5s ease, transform 0.5s ease'
    observer.observe(card)
  })
})`

// ─── Build srcdoc ─────────────────────────────────────────────────────────────
function buildSrcdoc(html: string, css: string, js: string): string {
  const isFullDoc = html.trim().toLowerCase().startsWith("<!doctype") || html.trim().toLowerCase().startsWith("<html")
  if (isFullDoc) {
    const withCss = css ? html.replace("</head>", `<style>\n${css}\n</style>\n</head>`) : html
    return js ? withCss.replace("</body>", `<script>\n${js}\n</script>\n</body>`) : withCss
  }
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/><style>${css}</style></head><body>${html}<script>${js}</script></body></html>`
}

// ─── Generate form embed snippet ─────────────────────────────────────────────
function buildFormEmbed(formId: string, formName: string, host: string): string {
  return `<!-- ${formName} Form Embed -->
<div id="form-${formId}" style="max-width:600px;margin:40px auto;padding:0 16px;">
  <form-flow form="${formId}" host="${host}"></form-flow>
</div>
<script src="${host}/embed.js" async></script>`
}

// ─── Inline editable field (title / slug) ─────────────────────────────────────
function InlineEdit({
  value, onSave, prefix, validate, mono = false,
}: {
  value: string
  onSave: (v: string) => Promise<{ ok: boolean; error?: string }>
  prefix?: string
  validate?: (v: string) => string | null
  mono?: boolean
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const start = () => { setDraft(value); setErr(null); setEditing(true); setTimeout(() => inputRef.current?.select(), 10) }
  const cancel = () => { setEditing(false); setErr(null) }
  const save = async () => {
    if (draft === value) { cancel(); return }
    const localErr = validate?.(draft)
    if (localErr) { setErr(localErr); return }
    setSaving(true)
    const res = await onSave(draft)
    setSaving(false)
    if (res.ok) { setEditing(false); setErr(null) }
    else setErr(res.error || "Error")
  }
  const onKey = (e: React.KeyboardEvent) => { if (e.key === "Enter") save(); if (e.key === "Escape") cancel() }

  if (editing) {
    return (
      <div className="flex flex-col gap-1 min-w-0">
        <div className="flex items-center gap-1">
          {prefix && <span className="text-[10px] text-white/25 font-mono shrink-0">{prefix}</span>}
          <input
            ref={inputRef}
            value={draft}
            onChange={e => { setDraft(e.target.value); setErr(null) }}
            onKeyDown={onKey}
            className={cn(
              "h-6 px-2 rounded border text-[11px] bg-white/5 text-white border-white/20 outline-none focus:border-indigo-400 min-w-0",
              mono && "font-mono",
              "w-[160px]"
            )}
            autoFocus
          />
          <button onClick={save} disabled={saving} className="p-1 rounded text-emerald-400 hover:bg-emerald-400/10 transition-colors">
            {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
          </button>
          <button onClick={cancel} className="p-1 rounded text-white/30 hover:bg-white/5 transition-colors">
            <X className="w-3 h-3" />
          </button>
        </div>
        {err && <p className="text-[9px] text-red-400 pl-1">{err}</p>}
      </div>
    )
  }

  return (
    <button onClick={start} className="group flex items-center gap-1.5 min-w-0 hover:opacity-80 transition-opacity text-left">
      {prefix && <span className="text-[10px] text-white/25 font-mono shrink-0">{prefix}</span>}
      <span className={cn("text-[11px] text-white/50 truncate max-w-[150px]", mono && "font-mono")}>{value}</span>
      <Edit2 className="w-2.5 h-2.5 text-white/20 group-hover:text-white/50 transition-colors shrink-0" />
    </button>
  )
}

// ─── Tab Button ───────────────────────────────────────────────────────────────
function TabButton({ active, onClick, icon: Icon, label, color }: {
  active: boolean; onClick: () => void; icon: React.ElementType; label: string; color: string
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-1.5 px-3 py-2 text-[11px] font-bold uppercase tracking-wider transition-all border-b-2",
        active
          ? `border-current ${color} bg-muted/30`
          : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/20"
      )}
    >
      <Icon className="w-3.5 h-3.5" />
      {label}
    </button>
  )
}

// ─── Line Numbers ─────────────────────────────────────────────────────────────
function LineNumbers({ content }: { content: string }) {
  const lines = content.split("\n").length
  return (
    <div className="select-none text-right pr-3 pt-4 text-[11px] leading-[1.6] font-mono text-muted-foreground/40 border-r border-border/30 min-w-[40px] shrink-0 overflow-hidden">
      {Array.from({ length: lines }, (_, i) => (<div key={i}>{i + 1}</div>))}
    </div>
  )
}

// ─── Code Textarea ────────────────────────────────────────────────────────────
function CodeTextarea({ value, onChange, placeholder }: {
  value: string; onChange: (v: string) => void; placeholder?: string
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault()
      const el = e.currentTarget
      const start = el.selectionStart; const end = el.selectionEnd
      const newVal = el.value.substring(0, start) + "  " + el.value.substring(end)
      onChange(newVal)
      requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = start + 2 })
    }
  }
  return (
    <div className="flex flex-1 overflow-hidden">
      <LineNumbers content={value} />
      <textarea
        ref={textareaRef}
        value={value}
        onChange={e => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        spellCheck={false}
        autoCorrect="off"
        autoCapitalize="off"
        className="flex-1 resize-none bg-transparent text-[12.5px] font-mono leading-[1.6] p-4 pl-3 outline-none text-foreground w-full h-full placeholder:text-muted-foreground/30"
        style={{ tabSize: 2 }}
      />
    </div>
  )
}

// ─── Form Embed Panel ─────────────────────────────────────────────────────────
function FormEmbedPanel({
  forms, onInsert,
}: {
  forms: { id: string; name: string; status: string }[]
  onInsert: (snippet: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const host = typeof window !== "undefined" ? window.location.origin : ""

  if (forms.length === 0) return null

  return (
    <div className="border-t border-white/[0.06] shrink-0">
      {/* Accordion header */}
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-white/40 hover:text-white/70 hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-1.5">
          <MousePointerClick className="w-3 h-3" />
          Embed a Form
        </div>
        {open ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
      </button>

      {open && (
        <div className="px-2 pb-2 space-y-1.5 max-h-[280px] overflow-y-auto">
          {forms.map(form => {
            const snippet = buildFormEmbed(form.id, form.name, host)
            const isCopied = copied === form.id
            const isDraft = form.status !== "published"
            return (
              <div key={form.id} className={cn(
                "border rounded-lg p-2.5 space-y-2",
                isDraft
                  ? "bg-amber-500/[0.04] border-amber-500/20"
                  : "bg-white/[0.03] border-white/[0.06]"
              )}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-[11px] font-semibold text-white/70 truncate">{form.name}</span>
                    {isDraft && (
                      <span className="shrink-0 px-1.5 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider bg-amber-500/15 text-amber-400 border border-amber-500/25">
                        Draft
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {/* Insert into HTML */}
                    <button
                      onClick={() => onInsert(snippet)}
                      className="flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-bold bg-indigo-600/60 hover:bg-indigo-600 text-white transition-colors"
                      title="Insert embed code into HTML tab"
                    >
                      <Code2 className="w-2.5 h-2.5" />
                      Insert
                    </button>
                    {/* Copy */}
                    <button
                      onClick={async () => {
                        await navigator.clipboard.writeText(snippet)
                        setCopied(form.id)
                        setTimeout(() => setCopied(null), 1500)
                      }}
                      className="flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-bold bg-white/5 hover:bg-white/10 text-white/60 transition-colors"
                    >
                      {isCopied ? <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" /> : <Copy className="w-2.5 h-2.5" />}
                      {isCopied ? "Copied!" : "Copy"}
                    </button>
                  </div>
                </div>

                {/* Draft warning */}
                {isDraft && (
                  <div className="flex items-start gap-1.5 px-2 py-1.5 rounded-md bg-amber-500/10 border border-amber-500/20">
                    <AlertCircle className="w-2.5 h-2.5 text-amber-400 shrink-0 mt-0.5" />
                    <p className="text-[9px] text-amber-400/80 leading-relaxed">
                      This form is in <strong>Draft</strong>. It will load in preview, but publish it before going live so visitors can submit responses.
                    </p>
                  </div>
                )}

                {/* Snippet preview */}
                <pre className="text-[8.5px] font-mono text-white/20 bg-black/20 rounded p-1.5 overflow-x-auto whitespace-pre-wrap break-all leading-relaxed">
                  {`<form-flow form="${form.id}" host="${host}"></form-flow>`}
                </pre>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ─── Main Export ─────────────────────────────────────────────────────────────
export default function CodeEditorPage({
  initialPage,
  availableForms = [],
}: {
  initialPage: any
  availableForms?: { id: string; name: string; status: string }[]
}) {
  const content = initialPage.content as any

  const [page, setPage] = useState(initialPage)
  const [html, setHtml] = useState<string>(content?.html ?? DEFAULT_HTML)
  const [css, setCss] = useState<string>(content?.css ?? DEFAULT_CSS)
  const [js, setJs] = useState<string>(content?.js ?? DEFAULT_JS)
  const [activeTab, setActiveTab] = useState<ActiveTab>("html")
  const [device, setDevice] = useState<DeviceMode>("desktop")
  const [saving, setSaving] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [previewSrc, setPreviewSrc] = useState(() => buildSrcdoc(html, css, js))
  const [previewKey, setPreviewKey] = useState(0)
  const [dirty, setDirty] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const { addToast } = useToast()

  // ── Debounced preview ──
  const schedulePreview = useCallback((h: string, c: string, j: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => setPreviewSrc(buildSrcdoc(h, c, j)), 350)
  }, [])

  const updateHtml = useCallback((v: string) => { setHtml(v); setDirty(true); schedulePreview(v, css, js) }, [css, js, schedulePreview])
  const updateCss = useCallback((v: string) => { setCss(v); setDirty(true); schedulePreview(html, v, js) }, [html, js, schedulePreview])
  const updateJs = useCallback((v: string) => { setJs(v); setDirty(true); schedulePreview(html, css, v) }, [html, css, schedulePreview])

  const refreshPreview = () => { setPreviewSrc(buildSrcdoc(html, css, js)); setPreviewKey(k => k + 1) }

  // ── Insert form embed at cursor end of HTML ──
  const insertFormEmbed = (snippet: string) => {
    const newHtml = html.includes("</body>")
      ? html.replace("</body>", `\n\n${snippet}\n\n</body>`)
      : html + "\n\n" + snippet
    updateHtml(newHtml)
    setActiveTab("html")
    addToast({ type: "success", title: "Form embed inserted into HTML!" })
  }

  // ── Copy full HTML ──
  const copyFullHtml = async () => {
    try { await navigator.clipboard.writeText(buildSrcdoc(html, css, js)); addToast({ type: "success", title: "Copied!" }) }
    catch { addToast({ type: "error", title: "Copy failed" }) }
  }

  // ── Save ──
  const handleSave = async () => {
    setSaving(true)
    try {
      await updatePageContent(page.id, { mode: "code_editor", html, css, js })
      setDirty(false)
      addToast({ type: "success", title: "Saved!" })
    } catch { addToast({ type: "error", title: "Save failed" }) }
    finally { setSaving(false) }
  }

  // ── Publish ──
  const handlePublish = async () => {
    setPublishing(true)
    try {
      await updatePageContent(page.id, { mode: "code_editor", html, css, js })
      await updatePageStatus(page.id, "published")
      setPage((p: any) => ({ ...p, status: "published" }))
      setDirty(false)
      addToast({ type: "success", title: "🚀 Page is now live!" })
    } catch { addToast({ type: "error", title: "Publish failed" }) }
    finally { setPublishing(false) }
  }

  // ── Unpublish (back to draft) ──
  const handleUnpublish = async () => {
    try {
      await updatePageStatus(page.id, "draft")
      setPage((p: any) => ({ ...p, status: "draft" }))
      addToast({ type: "success", title: "Page set to draft" })
    } catch { addToast({ type: "error", title: "Failed" }) }
  }

  // ── Delete ──
  const handleDelete = async () => {
    if (!confirm("Delete this page permanently?")) return
    try { await deletePage(page.id) }
    catch { addToast({ type: "error", title: "Delete failed" }) }
  }

  // ── Slug save ──
  const handleSlugSave = async (newSlug: string) => {
    const res = await updatePageSlug(page.id, newSlug)
    if (res.ok) {
      setPage((p: any) => ({ ...p, slug: newSlug.trim().toLowerCase() }))
      addToast({ type: "success", title: "Slug updated!" })
    }
    return res
  }

  // ── Title save ──
  const handleTitleSave = async (newTitle: string) => {
    const res = await updatePageTitle(page.id, newTitle)
    if (res.ok) {
      setPage((p: any) => ({ ...p, title: newTitle.trim() }))
    }
    return res
  }

  const deviceWidth: Record<DeviceMode, string> = {
    desktop: "w-full",
    tablet: "max-w-[768px]",
    mobile: "max-w-[390px]",
  }

  const tabConfig = [
    { id: "html" as const, label: "HTML", icon: FileCode, color: "text-orange-500" },
    { id: "css" as const, label: "CSS", icon: Palette, color: "text-blue-500" },
    { id: "js" as const, label: "JS", icon: Zap, color: "text-yellow-500" },
  ]

  const currentValue = activeTab === "html" ? html : activeTab === "css" ? css : js

  return (
    <div className="fixed inset-0 flex flex-col bg-[#0d0d14] z-50 overflow-hidden">

      {/* ══ TOPBAR ══════════════════════════════════════════════════════════ */}
      <header className="h-13 shrink-0 bg-[#12121e] border-b border-white/[0.06] flex items-center justify-between px-3 z-50 gap-2">
        {/* Left — back + page info */}
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <Link
            href="/pages"
            className="p-1.5 rounded-md text-white/40 hover:text-white hover:bg-white/5 transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="h-4 w-px bg-white/10 shrink-0" />
          <Code2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />

          {/* Editable title */}
          <div className="flex flex-col gap-0.5 min-w-0">
            <InlineEdit
              value={page.title}
              onSave={handleTitleSave}
              validate={v => v.trim().length < 1 ? "Title required" : null}
            />
            {/* Editable slug */}
            <div className="flex items-center gap-1">
              <InlineEdit
                value={page.slug}
                onSave={handleSlugSave}
                prefix="/p/"
                mono
                validate={v => {
                  const t = v.trim().toLowerCase()
                  if (t.length < 3) return "Min 3 chars"
                  if (!/^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(t)) return "Only a-z, 0-9, hyphens"
                  return null
                }}
              />
              {/* Status badge */}
              <div className={cn(
                "flex items-center gap-1 px-1.5 py-0.5 rounded-full border text-[8px] font-black uppercase tracking-wider ml-1",
                page.status === "published"
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                  : "border-amber-500/30 bg-amber-500/10 text-amber-400"
              )}>
                <span className={cn("w-1 h-1 rounded-full", page.status === "published" ? "bg-emerald-400" : "bg-amber-400")} />
                {page.status}
              </div>
              {dirty && <span className="text-[8px] text-amber-400/70 font-semibold">• unsaved</span>}
            </div>
          </div>
        </div>

        {/* Center — device switcher */}
        <div className="flex items-center gap-0.5 bg-white/5 rounded-lg p-1 border border-white/[0.06] shrink-0">
          {([["desktop", Monitor], ["tablet", Tablet], ["mobile", Smartphone]] as const).map(([d, Icon]) => (
            <button
              key={d}
              onClick={() => setDevice(d)}
              className={cn("p-1.5 rounded-md transition-colors", device === d ? "bg-white/10 text-white" : "text-white/30 hover:text-white/60")}
              title={d}
            >
              <Icon className="w-3.5 h-3.5" />
            </button>
          ))}
        </div>

        {/* Right — actions */}
        <div className="flex items-center gap-1 shrink-0">
          <button onClick={copyFullHtml} className="p-1.5 rounded-md text-white/30 hover:text-white hover:bg-white/5 transition-colors" title="Copy full HTML">
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button onClick={refreshPreview} className="p-1.5 rounded-md text-white/30 hover:text-white hover:bg-white/5 transition-colors" title="Refresh preview">
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          <div className="h-4 w-px bg-white/10 mx-0.5" />

          {/* Live link */}
          {page.status === "published" && (
            <Link
              href={`/p/${page.slug}`}
              target="_blank"
              className="flex items-center gap-1 px-2 py-1 rounded-md text-white/40 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors text-[10px] font-semibold"
            >
              <Eye className="w-3.5 h-3.5" /> Live
            </Link>
          )}

          {/* Preview */}
          <Link
            href={`/p/${page.slug}?preview=1`}
            target="_blank"
            className="flex items-center gap-1 px-2 py-1 rounded-md text-white/40 hover:text-white hover:bg-white/5 transition-colors text-[10px] font-semibold"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Preview
          </Link>

          <div className="h-4 w-px bg-white/10 mx-0.5" />

          {/* Save */}
          <button
            onClick={handleSave}
            disabled={saving}
            className={cn(
              "flex items-center gap-1 px-3 py-1.5 rounded-md text-[11px] font-bold transition-all",
              dirty ? "bg-indigo-600 hover:bg-indigo-500 text-white" : "bg-white/5 hover:bg-white/10 text-white/50"
            )}
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            Save
          </button>

          {/* Publish / Unpublish */}
          {page.status === "published" ? (
            <button
              onClick={handleUnpublish}
              className="flex items-center gap-1 px-3 py-1.5 rounded-md bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-400 text-[11px] font-bold transition-all border border-emerald-500/30"
            >
              <Globe className="w-3.5 h-3.5" /> Live ✓
            </button>
          ) : (
            <button
              onClick={handlePublish}
              disabled={publishing}
              className="flex items-center gap-1 px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-[11px] font-bold transition-all"
            >
              {publishing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Globe className="w-3.5 h-3.5" />}
              Publish
            </button>
          )}

          {/* Delete */}
          <button
            onClick={handleDelete}
            className="p-1.5 rounded-md text-white/15 hover:text-red-400 hover:bg-red-500/10 transition-colors ml-0.5"
            title="Delete page"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* ══ MAIN SPLIT ══════════════════════════════════════════════════════ */}
      <div className="flex flex-1 overflow-hidden">

        {/* ── LEFT: Code Editor Panel ──────────────────────────────────────── */}
        <div className="w-[45%] min-w-[320px] max-w-[600px] shrink-0 flex flex-col border-r border-white/[0.06] bg-[#0d0d14] overflow-hidden">
          {/* Tab bar */}
          <div className="flex items-center border-b border-white/[0.06] bg-[#12121e] shrink-0">
            {tabConfig.map(tab => (
              <TabButton
                key={tab.id}
                active={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                icon={tab.icon}
                label={tab.label}
                color={tab.color}
              />
            ))}
            <div className="ml-auto flex items-center gap-1 px-2">
              <span className="text-[9px] text-white/20 font-mono">{currentValue.split("\n").length}L</span>
            </div>
          </div>

          {/* Editor body */}
          <div className="flex-1 overflow-auto bg-[#0d0d14]">
            <div className="flex h-full min-h-full">
              {activeTab === "html" && <CodeTextarea value={html} onChange={updateHtml} placeholder="<!-- Write your HTML here -->" />}
              {activeTab === "css" && <CodeTextarea value={css} onChange={updateCss} placeholder="/* Write your CSS here */" />}
              {activeTab === "js" && <CodeTextarea value={js} onChange={updateJs} placeholder="// Write your JavaScript here" />}
            </div>
          </div>

          {/* ── Form Embed Panel ── */}
          <FormEmbedPanel forms={availableForms} onInsert={insertFormEmbed} />

          {/* Status bar */}
          <div className="h-6 shrink-0 flex items-center px-3 gap-2 bg-[#12121e] border-t border-white/[0.05]">
            <span className={cn("text-[9px] font-mono uppercase tracking-wider", tabConfig.find(t => t.id === activeTab)?.color)}>
              {activeTab.toUpperCase()}
            </span>
            <span className="text-[8px] text-white/15">•</span>
            <span className="text-[9px] text-white/20 font-mono">UTF-8</span>
            <div className="ml-auto flex items-center gap-1.5">
              {dirty
                ? <AlertCircle className="w-2.5 h-2.5 text-amber-400" />
                : <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />
              }
              <span className="text-[9px] text-white/20">{dirty ? "Unsaved" : "Saved"}</span>
            </div>
          </div>
        </div>

        {/* ── RIGHT: Live Preview ──────────────────────────────────────────── */}
        <div className="flex-1 flex flex-col overflow-hidden bg-[#e8eaf0] dark:bg-muted/40">
          {/* Preview header / address bar */}
          <div className="h-9 shrink-0 flex items-center px-4 gap-3 bg-[#12121e] border-b border-white/[0.06]">
            <Play className="w-3 h-3 text-emerald-400 shrink-0" />
            <span className="text-[10px] font-bold text-white/40 uppercase tracking-wider">Live Preview</span>
            <div className="flex-1 mx-2 h-5 rounded-md bg-white/5 border border-white/[0.06] flex items-center gap-2 px-3">
              <Link2 className="w-2.5 h-2.5 text-white/20 shrink-0" />
              <span className="text-[10px] text-white/25 font-mono truncate">
                {typeof window !== "undefined" ? window.location.origin : ""}/p/{page.slug}
              </span>
            </div>
            <button onClick={refreshPreview} className="p-1 rounded text-white/30 hover:text-white/70 transition-colors">
              <RefreshCw className="w-3 h-3" />
            </button>
          </div>

          {/* iframe area */}
          <div className="flex-1 overflow-auto p-6 flex justify-center">
            <div className={cn(
              "w-full h-full transition-all duration-300 bg-white shadow-2xl rounded-xl overflow-hidden",
              deviceWidth[device]
            )}>
              <iframe
                key={previewKey}
                srcDoc={previewSrc}
                title="Live Preview"
                className="w-full h-full border-0"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
