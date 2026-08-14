"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button, buttonVariants } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Sparkles, ArrowLeft, Loader2, Code2, LayoutTemplate, ChevronRight } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

type Mode = "builder" | "code_editor"

export default function NewPage() {
  const [mode, setMode] = useState<Mode | null>(null)
  const [prompt, setPrompt] = useState("")
  const [stylePreset, setStylePreset] = useState("minimal")
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { addToast } = useToast()

  const DOCTOR_TEMPLATES = [
    "A professional landing page for a Cardiologist. Needs a hero section with 'Expert Heart Care', a bio section, and a contact form.",
    "A modern link-in-bio page for a Pediatrician. Must include social media links (Instagram, YouTube), clinic directions, and an appointment booking form.",
    "A personal branding page for a Dermatologist highlighting skincare tips, patient testimonials, and a newsletter signup form.",
    "A trusted landing page for an Orthopedic Surgeon. Include a list of services (Knee, Hip, Spine) and a patient intake form.",
    "A clean, minimal bio page for a Psychiatrist. Emphasize mental health resources, tele-therapy booking, and a secure contact form.",
    "A bright and welcoming page for a Dentist. Needs a hero section showcasing a smile, services (Whitening, Implants), and a lead capture form.",
    "An informative landing page for an Endocrinologist focusing on diabetes management. Include a resource download link and a patient registration form.",
    "A professional page for an Oncologist. Must have a compassionate tone, link to a patient support group, and a simple inquiry form.",
    "A modern clinic page for a Neurologist. Include a bio, a list of treated conditions (Migraines, Neuropathy), and a consultation request form.",
    "A personal brand page for a Plastic Surgeon. Needs a gallery link, a bio highlighting credentials, and an aesthetic consultation form."
  ]

  // Create a blank code-editor page
  const handleCreateCodeEditor = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/pages/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: "A blank page for code editor mode",
          stylePreset: "minimal",
          mode: "code_editor",
        })
      })
      const data = await res.json()
      if (data.success) {
        router.push(`/pages/${data.pageId}/edit`)
      } else {
        addToast({ type: "error", title: data.error || "Failed to create page" })
        setLoading(false)
      }
    } catch {
      addToast({ type: "error", title: "An error occurred" })
      setLoading(false)
    }
  }

  const handleGenerateBuilder = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!prompt.trim()) return
    setLoading(true)
    try {
      const res = await fetch("/api/pages/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, stylePreset })
      })
      const data = await res.json()
      if (data.success) {
        router.push(`/pages/${data.pageId}/edit`)
      } else {
        addToast({ type: "error", title: data.error || "Failed to generate page" })
        setLoading(false)
      }
    } catch {
      addToast({ type: "error", title: "An error occurred while generating the page" })
      setLoading(false)
    }
  }

  // ── Step 1: Mode Selection ─────────────────────────────────────────────────
  if (!mode) {
    return (
      <div className="max-w-2xl mx-auto space-y-8 pt-10">
        <div className="flex items-center gap-4">
          <Link href="/pages" className={buttonVariants({ variant: "ghost", size: "icon", className: "rounded-full" })}>
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Create a Page</h1>
            <p className="text-muted-foreground text-sm mt-0.5">Choose how you want to build your page</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Visual Builder Card */}
          <button
            onClick={() => setMode("builder")}
            className="group relative bg-card border-2 border-border hover:border-primary/60 rounded-2xl p-6 text-left transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5"
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
              <LayoutTemplate className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-lg font-bold text-foreground mb-1">Visual Builder</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Drag & drop 19+ ready-made blocks. AI generates a first draft from your description.
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {["Hero", "Features", "Pricing", "FAQ", "Form Embed"].map(b => (
                <span key={b} className="px-2 py-0.5 bg-muted rounded-full text-[10px] font-semibold text-muted-foreground">{b}</span>
              ))}
            </div>
            <ChevronRight className="absolute top-6 right-6 w-4 h-4 text-muted-foreground/30 group-hover:text-primary transition-colors" />
          </button>

          {/* Code Editor Card */}
          <button
            onClick={() => setMode("code_editor")}
            className="group relative bg-card border-2 border-border hover:border-emerald-500/60 rounded-2xl p-6 text-left transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5"
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
              <Code2 className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-lg font-bold text-foreground mb-1">Code Editor</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Write HTML, CSS & JS directly. Live preview updates as you type. Full creative control.
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {["HTML", "CSS", "JavaScript", "Live Preview", "Publish"].map(b => (
                <span key={b} className="px-2 py-0.5 bg-muted rounded-full text-[10px] font-semibold text-muted-foreground">{b}</span>
              ))}
            </div>
            <ChevronRight className="absolute top-6 right-6 w-4 h-4 text-muted-foreground/30 group-hover:text-emerald-500 transition-colors" />
          </button>
        </div>
      </div>
    )
  }

  // ── Code Editor Mode: just create blank page + redirect ────────────────────
  if (mode === "code_editor") {
    return (
      <div className="max-w-xl mx-auto space-y-8 pt-10">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setMode(null)}
            className={buttonVariants({ variant: "ghost", size: "icon", className: "rounded-full" })}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Code2 className="w-5 h-5 text-emerald-500" />
              Code Editor
            </h1>
            <p className="text-muted-foreground text-sm mt-0.5">
              Write HTML, CSS & JavaScript with live preview
            </p>
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl p-8 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mx-auto">
            <Code2 className="w-8 h-8 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold">Ready to code?</h2>
            <p className="text-sm text-muted-foreground mt-1">
              We'll open the editor with a beautiful starter template. You can edit everything freely.
            </p>
          </div>
          <div className="bg-muted/50 rounded-xl p-4 text-left space-y-2">
            <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">What you get:</p>
            <ul className="space-y-1.5">
              {[
                "3-panel editor: HTML, CSS, JavaScript tabs",
                "Live preview that updates as you type",
                "Desktop / Tablet / Mobile device preview",
                "Save & Publish directly from the editor",
                "Beautiful starter template included",
              ].map(f => (
                <li key={f} className="flex items-center gap-2 text-sm text-foreground">
                  <span className="text-emerald-500">✓</span> {f}
                </li>
              ))}
            </ul>
          </div>
          <Button
            onClick={handleCreateCodeEditor}
            disabled={loading}
            className="w-full gap-2 bg-emerald-600 hover:bg-emerald-500 text-white"
            size="lg"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Code2 className="w-4 h-4" />}
            {loading ? "Opening editor…" : "Open Code Editor →"}
          </Button>
        </div>
      </div>
    )
  }

  // ── Visual Builder Mode: prompt form ──────────────────────────────────────
  return (
    <div className="max-w-2xl mx-auto space-y-6 pt-10">
      <div className="flex items-center gap-4">
        <button
          onClick={() => setMode(null)}
          className={buttonVariants({ variant: "ghost", size: "icon", className: "rounded-full" })}
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" /> Generate a Landing Page
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Describe what you want to build and let AI create the first draft.
          </p>
        </div>
      </div>

      <div className="bg-card border border-border p-6 rounded-xl shadow-sm">
        <form onSubmit={handleGenerateBuilder} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="prompt">What kind of page do you need?</Label>
            <textarea
              id="prompt"
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. A link-in-bio page for a fitness coach with links to Instagram and YouTube, plus a newsletter signup form."
              className="w-full flex rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              required
              disabled={loading}
            />
          </div>

          <div className="space-y-3">
            <Label className="text-muted-foreground text-xs uppercase tracking-wider">Quick Templates for Doctors</Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[200px] overflow-y-auto p-1">
              {DOCTOR_TEMPLATES.map((t, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setPrompt(t)}
                  disabled={loading}
                  className="text-left text-xs bg-muted/50 hover:bg-muted text-foreground p-3 rounded-lg border border-border/50 transition-colors line-clamp-2"
                  title={t}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <Label>Style Preset</Label>
            <div className="grid grid-cols-3 gap-3">
              {["minimal", "bold", "corporate"].map(preset => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setStylePreset(preset)}
                  disabled={loading}
                  className={`border rounded-lg p-4 text-left transition-all ${
                    stylePreset === preset
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "border-border hover:border-primary/50 bg-background"
                  }`}
                >
                  <p className="font-medium capitalize text-sm">{preset}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-border flex justify-end">
            <Button type="submit" disabled={loading || !prompt.trim()} className="gap-2">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {loading ? "Generating..." : "Generate Draft"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
