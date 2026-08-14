"use client"

import React, { useState, useRef, useEffect } from "react"
import {
  useSortable,
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { cn } from "@/lib/utils"
import {
  GripVertical, Plus, Trash2, Copy, Settings2,
  AlignLeft, Palette, Wrench, ChevronDown, ChevronRight, ChevronUp,
  Eye, EyeOff, LayoutTemplate, Link, Unlink, Minus,
  Type, Image, Square, Circle, Monitor, Tablet, Smartphone,
} from "lucide-react"

// ─── Slider Control ──────────────────────────────────────────────────────────
export function SliderControl({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  unit = "px",
  units = ["px", "%", "em", "rem", "vh", "vw"],
  onUnitChange,
  currentUnit,
}: {
  label: string
  value: number | string
  onChange: (v: string) => void
  min?: number
  max?: number
  step?: number
  unit?: string
  units?: string[]
  onUnitChange?: (u: string) => void
  currentUnit?: string
}) {
  const numVal = parseFloat(String(value)) || 0
  const activeUnit = currentUnit || unit

  return (
    <div className="mb-3">
      <div className="flex items-center justify-between mb-1">
        <label className="text-[10px] font-semibold text-[#a4afb7] uppercase tracking-wider">{label}</label>
        <div className="flex items-center gap-1">
          <input
            type="number"
            value={numVal}
            min={min}
            max={max}
            step={step}
            onChange={e => onChange(`${e.target.value}${activeUnit}`)}
            className="w-12 h-5 text-[10px] text-center bg-[#26292c] border border-[#4a5560] rounded text-white focus:border-[#71d7f7] focus:outline-none"
          />
          {units.length > 1 && onUnitChange ? (
            <select
              value={activeUnit}
              onChange={e => onUnitChange(e.target.value)}
              className="h-5 text-[9px] bg-[#26292c] border border-[#4a5560] rounded text-[#a4afb7] focus:outline-none cursor-pointer"
            >
              {units.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          ) : (
            <span className="text-[9px] text-[#69727d]">{activeUnit}</span>
          )}
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={numVal}
        onChange={e => onChange(`${e.target.value}${activeUnit}`)}
        className="w-full h-1.5 bg-[#4a5560] rounded-full appearance-none cursor-pointer accent-[#71d7f7]"
      />
    </div>
  )
}

// ─── Color Picker with Opacity ─────────────────────────────────────────────
export function ColorControl({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (v: string) => void
}) {
  return (
    <div className="mb-3">
      <label className="block text-[10px] font-semibold text-[#a4afb7] uppercase tracking-wider mb-1.5">{label}</label>
      <div className="flex items-center gap-2">
        <div className="relative">
          <input
            type="color"
            value={value || "#ffffff"}
            onChange={e => onChange(e.target.value)}
            className="w-8 h-8 rounded-lg border-2 border-[#4a5560] cursor-pointer p-0.5 bg-transparent"
          />
        </div>
        <input
          type="text"
          value={value || ""}
          onChange={e => onChange(e.target.value)}
          placeholder="#ffffff"
          className="flex-1 h-8 text-[11px] px-2 bg-[#26292c] border border-[#4a5560] rounded-lg text-white placeholder:text-[#4a5560] focus:border-[#71d7f7] focus:outline-none"
        />
      </div>
    </div>
  )
}

// ─── Typography Control ───────────────────────────────────────────────────────
export function TypographyControl({
  values,
  onChange,
}: {
  values: Record<string, string>
  onChange: (key: string, val: string) => void
}) {
  const [open, setOpen] = useState(false)
  const inputCls = "flex-1 h-6 text-[10px] px-2 bg-[#26292c] border border-[#4a5560] rounded text-white focus:border-[#71d7f7] focus:outline-none"
  const labelCls = "text-[9px] text-[#69727d] uppercase tracking-wider"

  return (
    <div className="mb-3">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between text-[10px] font-semibold text-[#a4afb7] uppercase tracking-wider mb-1 hover:text-white transition-colors"
      >
        <span className="flex items-center gap-1.5"><Type className="w-3 h-3" /> Typography</span>
        {open ? <Minus className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
      </button>
      {open && (
        <div className="space-y-2 p-2 bg-[#26292c] rounded-lg border border-[#4a5560]">
          <div>
            <p className={labelCls}>Font Family</p>
            <select
              value={values.fontFamily || ""}
              onChange={e => onChange("fontFamily", e.target.value)}
              className="w-full h-6 text-[10px] px-2 bg-[#343a40] border border-[#4a5560] rounded text-white focus:border-[#71d7f7] focus:outline-none mt-0.5"
            >
              <option value="">Default</option>
              <option value="'Inter', sans-serif">Inter</option>
              <option value="'Outfit', sans-serif">Outfit</option>
              <option value="'Poppins', sans-serif">Poppins</option>
              <option value="'Roboto', sans-serif">Roboto</option>
              <option value="'Playfair Display', serif">Playfair Display</option>
              <option value="Georgia, serif">Georgia</option>
              <option value="'Space Grotesk', sans-serif">Space Grotesk</option>
              <option value="'DM Sans', sans-serif">DM Sans</option>
              <option value="'Nunito', sans-serif">Nunito</option>
              <option value="monospace">Monospace</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <div>
              <p className={labelCls}>Size</p>
              <div className="flex gap-0.5 mt-0.5">
                <input type="number" value={parseFloat(values.fontSize || "16") || ""} onChange={e => onChange("fontSize", `${e.target.value}px`)} className={inputCls} />
                <span className="text-[9px] text-[#69727d] self-center">px</span>
              </div>
            </div>
            <div>
              <p className={labelCls}>Weight</p>
              <select value={values.fontWeight || ""} onChange={e => onChange("fontWeight", e.target.value)} className="w-full h-6 text-[10px] px-1 bg-[#343a40] border border-[#4a5560] rounded text-white focus:outline-none mt-0.5">
                <option value="">Default</option>
                <option value="300">Light</option>
                <option value="400">Regular</option>
                <option value="500">Medium</option>
                <option value="600">Semibold</option>
                <option value="700">Bold</option>
                <option value="800">Extrabold</option>
                <option value="900">Black</option>
              </select>
            </div>
            <div>
              <p className={labelCls}>Line Height</p>
              <input type="text" value={values.lineHeight || ""} onChange={e => onChange("lineHeight", e.target.value)} placeholder="1.5" className={cn(inputCls, "w-full mt-0.5")} />
            </div>
            <div>
              <p className={labelCls}>Letter Spacing</p>
              <input type="text" value={values.letterSpacing || ""} onChange={e => onChange("letterSpacing", e.target.value)} placeholder="0em" className={cn(inputCls, "w-full mt-0.5")} />
            </div>
          </div>
          <div>
            <p className={labelCls}>Transform</p>
            <div className="grid grid-cols-4 gap-0.5 mt-0.5">
              {["none", "uppercase", "lowercase", "capitalize"].map(t => (
                <button
                  key={t}
                  onClick={() => onChange("textTransform", t)}
                  className={cn(
                    "text-[8px] py-1 rounded capitalize transition-colors",
                    values.textTransform === t ? "bg-[#71d7f7] text-[#1a1d23] font-bold" : "bg-[#343a40] text-[#a4afb7] hover:bg-[#4a5560]"
                  )}
                >
                  {t === "none" ? "None" : t[0].toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className={labelCls}>Style</p>
            <div className="grid grid-cols-3 gap-0.5 mt-0.5">
              {["normal", "italic", "oblique"].map(t => (
                <button
                  key={t}
                  onClick={() => onChange("fontStyle", t)}
                  className={cn(
                    "text-[8px] py-1 rounded capitalize transition-colors",
                    values.fontStyle === t ? "bg-[#71d7f7] text-[#1a1d23] font-bold" : "bg-[#343a40] text-[#a4afb7] hover:bg-[#4a5560]"
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Visual Spacing Control (Elementor box model) ──────────────────────────
export function SpacingControl({
  values,
  onChange,
  label = "Padding",
}: {
  values: { top?: string; right?: string; bottom?: string; left?: string }
  onChange: (side: "top" | "right" | "bottom" | "left", val: string) => void
  label?: string
}) {
  const [linked, setLinked] = useState(false)
  const sides = [
    { key: "top" as const, pos: "top-0 left-1/2 -translate-x-1/2" },
    { key: "right" as const, pos: "right-1 top-1/2 -translate-y-1/2" },
    { key: "bottom" as const, pos: "bottom-0 left-1/2 -translate-x-1/2" },
    { key: "left" as const, pos: "left-1 top-1/2 -translate-y-1/2" },
  ]

  function handleChange(side: "top" | "right" | "bottom" | "left", val: string) {
    if (linked) {
      onChange("top", val); onChange("right", val); onChange("bottom", val); onChange("left", val)
    } else {
      onChange(side, val)
    }
  }

  return (
    <div className="mb-3">
      <div className="flex items-center justify-between mb-1.5">
        <p className="text-[10px] font-semibold text-[#a4afb7] uppercase tracking-wider">{label}</p>
        <button
          onClick={() => setLinked(!linked)}
          title={linked ? "Unlink sides" : "Link all sides"}
          className={cn("p-1 rounded transition-colors", linked ? "text-[#71d7f7] bg-[#71d7f7]/10" : "text-[#69727d] hover:text-[#a4afb7]")}
        >
          {linked ? <Link className="w-3 h-3" /> : <Unlink className="w-3 h-3" />}
        </button>
      </div>
      <div className="relative w-full h-28 bg-[#343a40] rounded-lg border border-[#4a5560]">
        <div className="absolute inset-6 border-2 border-dashed border-[#71d7f7]/30 rounded bg-[#495157]/50 flex items-center justify-center">
          <span className="text-[9px] text-[#69727d] font-medium">{label}</span>
        </div>
        {sides.map(({ key, pos }) => (
          <input
            key={key}
            type="text"
            value={values[key] || ""}
            onChange={e => handleChange(key, e.target.value)}
            placeholder="–"
            className={cn(
              "absolute w-10 h-5 text-[10px] text-center bg-[#26292c] border border-[#4a5560] rounded text-white placeholder:text-[#4a5560] focus:border-[#71d7f7] focus:outline-none",
              pos
            )}
          />
        ))}
      </div>
      <div className="grid grid-cols-4 gap-0.5 mt-1">
        {(["top", "right", "bottom", "left"] as const).map(s => (
          <div key={s} className="text-center">
            <span className="text-[8px] text-[#69727d] uppercase tracking-wider">{s[0]}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Box Shadow Control ───────────────────────────────────────────────────────
export function BoxShadowControl({
  value,
  onChange,
}: {
  value: string
  onChange: (v: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [shadow, setShadow] = useState({
    h: "0", v: "4", blur: "16", spread: "0", color: "rgba(0,0,0,0.15)", inset: false
  })

  function update(key: string, val: string | boolean) {
    const next = { ...shadow, [key]: val }
    setShadow(next)
    const insetStr = next.inset ? "inset " : ""
    onChange(`${insetStr}${next.h}px ${next.v}px ${next.blur}px ${next.spread}px ${next.color}`)
  }

  return (
    <div className="mb-3">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between text-[10px] font-semibold text-[#a4afb7] uppercase tracking-wider mb-1 hover:text-white transition-colors"
      >
        <span className="flex items-center gap-1.5"><Square className="w-3 h-3" /> Box Shadow</span>
        {open ? <Minus className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
      </button>
      {open && (
        <div className="space-y-2 p-2 bg-[#26292c] rounded-lg border border-[#4a5560]">
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { k: "h", label: "Horizontal" },
              { k: "v", label: "Vertical" },
              { k: "blur", label: "Blur" },
              { k: "spread", label: "Spread" },
            ].map(({ k, label }) => (
              <div key={k}>
                <p className="text-[9px] text-[#69727d] uppercase">{label}</p>
                <input
                  type="number"
                  value={shadow[k as keyof typeof shadow] as string}
                  onChange={e => update(k, e.target.value)}
                  className="w-full h-6 text-[10px] px-2 bg-[#343a40] border border-[#4a5560] rounded text-white focus:border-[#71d7f7] focus:outline-none mt-0.5"
                />
              </div>
            ))}
          </div>
          <div>
            <p className="text-[9px] text-[#69727d] uppercase">Color</p>
            <input
              type="text"
              value={shadow.color}
              onChange={e => update("color", e.target.value)}
              className="w-full h-6 text-[10px] px-2 bg-[#343a40] border border-[#4a5560] rounded text-white focus:border-[#71d7f7] focus:outline-none mt-0.5"
            />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={shadow.inset} onChange={e => update("inset", e.target.checked)} className="accent-[#71d7f7]" />
            <span className="text-[10px] text-[#a4afb7]">Inset</span>
          </label>
        </div>
      )}
    </div>
  )
}

// ─── Border Control ───────────────────────────────────────────────────────────
export function BorderControl({
  values,
  onChange,
}: {
  values: Record<string, string>
  onChange: (k: string, v: string) => void
}) {
  const [open, setOpen] = useState(false)
  return (
    <div className="mb-3">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between text-[10px] font-semibold text-[#a4afb7] uppercase tracking-wider mb-1 hover:text-white transition-colors"
      >
        <span className="flex items-center gap-1.5"><Circle className="w-3 h-3" /> Border</span>
        {open ? <Minus className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
      </button>
      {open && (
        <div className="space-y-2 p-2 bg-[#26292c] rounded-lg border border-[#4a5560]">
          <div className="grid grid-cols-2 gap-1.5">
            <div>
              <p className="text-[9px] text-[#69727d] uppercase">Style</p>
              <select value={values.borderStyle || "none"} onChange={e => onChange("borderStyle", e.target.value)} className="w-full h-6 text-[10px] px-1 bg-[#343a40] border border-[#4a5560] rounded text-white focus:outline-none mt-0.5">
                {["none", "solid", "dashed", "dotted", "double", "groove"].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <p className="text-[9px] text-[#69727d] uppercase">Width</p>
              <input type="number" value={parseFloat(values.borderWidth || "1") || ""} onChange={e => onChange("borderWidth", `${e.target.value}px`)} className="w-full h-6 text-[10px] px-2 bg-[#343a40] border border-[#4a5560] rounded text-white focus:border-[#71d7f7] focus:outline-none mt-0.5" />
            </div>
          </div>
          <div>
            <p className="text-[9px] text-[#69727d] uppercase">Color</p>
            <div className="flex gap-1.5 mt-0.5">
              <input type="color" value={values.borderColor || "#e5e7eb"} onChange={e => onChange("borderColor", e.target.value)} className="w-7 h-6 rounded border border-[#4a5560] cursor-pointer p-0.5 bg-transparent" />
              <input type="text" value={values.borderColor || ""} onChange={e => onChange("borderColor", e.target.value)} placeholder="#e5e7eb" className="flex-1 h-6 text-[10px] px-2 bg-[#343a40] border border-[#4a5560] rounded text-white focus:border-[#71d7f7] focus:outline-none" />
            </div>
          </div>
          <div>
            <p className="text-[9px] text-[#69727d] uppercase">Radius</p>
            <input type="text" value={values.borderRadius || ""} onChange={e => onChange("borderRadius", e.target.value)} placeholder="8px" className="w-full h-6 text-[10px] px-2 bg-[#343a40] border border-[#4a5560] rounded text-white focus:border-[#71d7f7] focus:outline-none mt-0.5" />
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Background Control ───────────────────────────────────────────────────────
export function BackgroundControl({
  values,
  onChange,
  onReset,
}: {
  values: Record<string, string>
  onChange: (k: string, v: string) => void
  onReset?: () => void
}) {
  const [tab, setTab] = useState<"color" | "gradient" | "image" | "video" | "none">(() => {
    const t = (values as any).bgType
    if (t === "color" || t === "gradient" || t === "image" || t === "video" || t === "none") return t
    if (values.bgVideo) return "video"
    if (values.bgImage) return "image"
    if (values.bgGradientFrom) return "gradient"
    if (values.bgColor) return "color"
    return "color"
  })

  useEffect(() => {
    const t = (values as any).bgType
    if (t === "color" || t === "gradient" || t === "image" || t === "video" || t === "none") setTab(t)
  }, [(values as any).bgType])

  function selectTab(t: "color" | "gradient" | "image" | "video" | "none") {
    setTab(t)
    if (t === "none") { onReset?.(); return }
    onChange("bgType", t)
  }

  return (
    <div className="mb-3">
      <div className="flex items-center justify-between mb-1.5">
        <label className="block text-[10px] font-semibold text-[#a4afb7] uppercase tracking-wider">Background</label>
        {onReset && (
          <button
            onClick={() => selectTab("none")}
            title="Clear background / reset to transparent"
            className="text-[9px] px-1.5 py-0.5 rounded border border-[#4a5560] text-[#69727d] hover:text-[#a4afb7] hover:border-[#71d7f7]/50 transition-colors"
          >
            Reset
          </button>
        )}
      </div>
      <div className="flex bg-[#26292c] rounded-md border border-[#4a5560] overflow-hidden mb-2">
        {(["color", "gradient", "image", "video", "none"] as const).map(t => (
          <button key={t} onClick={() => selectTab(t)} className={cn("flex-1 text-[9px] py-1.5 capitalize transition-colors font-medium", tab === t ? "bg-[#71d7f7] text-[#1a1d23]" : "text-[#69727d] hover:text-[#a4afb7]")}>
            {t}
          </button>
        ))}
      </div>
      {tab === "none" && (
        <p className="text-[9px] text-[#69727d] leading-relaxed">Transparent — no background applied to this element.</p>
      )}
      {tab === "color" && (
        <div className="flex gap-1.5">
          <input type="color" value={values.bgColor || "#ffffff"} onChange={e => onChange("bgColor", e.target.value)} className="w-8 h-8 rounded-lg border-2 border-[#4a5560] cursor-pointer p-0.5 bg-transparent" />
          <input type="text" value={values.bgColor || ""} onChange={e => onChange("bgColor", e.target.value)} placeholder="#ffffff" className="flex-1 h-8 text-[11px] px-2 bg-[#26292c] border border-[#4a5560] rounded-lg text-white placeholder:text-[#4a5560] focus:border-[#71d7f7] focus:outline-none" />
        </div>
      )}
      {tab === "gradient" && (
        <div className="space-y-2">
          <div className="flex gap-1.5">
            <input type="color" value={values.bgGradientFrom || "#667eea"} onChange={e => onChange("bgGradientFrom", e.target.value)} className="w-8 h-7 rounded border border-[#4a5560] cursor-pointer p-0.5 bg-transparent" />
            <span className="text-[9px] text-[#69727d] self-center">→</span>
            <input type="color" value={values.bgGradientTo || "#764ba2"} onChange={e => onChange("bgGradientTo", e.target.value)} className="w-8 h-7 rounded border border-[#4a5560] cursor-pointer p-0.5 bg-transparent" />
          </div>
          <select value={values.bgGradientDir || "to right"} onChange={e => onChange("bgGradientDir", e.target.value)} className="w-full h-6 text-[10px] px-2 bg-[#343a40] border border-[#4a5560] rounded text-white focus:outline-none">
            {["to right", "to left", "to bottom", "to top", "to bottom right", "to bottom left", "135deg", "45deg"].map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
      )}
      {tab === "image" && (
        <div className="space-y-1.5">
          <input type="text" value={values.bgImage || ""} onChange={e => onChange("bgImage", e.target.value)} placeholder="https://…" className="w-full h-6 text-[10px] px-2 bg-[#343a40] border border-[#4a5560] rounded text-white focus:border-[#71d7f7] focus:outline-none" />
          <div className="grid grid-cols-2 gap-1">
            <select value={values.bgSize || "cover"} onChange={e => onChange("bgSize", e.target.value)} className="h-6 text-[10px] px-1 bg-[#343a40] border border-[#4a5560] rounded text-white focus:outline-none">
              {["cover", "contain", "auto", "100% 100%"].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select value={values.bgRepeat || "no-repeat"} onChange={e => onChange("bgRepeat", e.target.value)} className="h-6 text-[10px] px-1 bg-[#343a40] border border-[#4a5560] rounded text-white focus:outline-none">
              {["no-repeat", "repeat", "repeat-x", "repeat-y"].map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <select value={values.bgPosition || "center"} onChange={e => onChange("bgPosition", e.target.value)} className="w-full h-6 text-[10px] px-1 bg-[#343a40] border border-[#4a5560] rounded text-white focus:outline-none">
            {["center", "top", "bottom", "left", "right", "top left", "top right", "bottom left", "bottom right"].map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
      )}
      {tab === "video" && (
        <div className="space-y-1.5">
          <input type="text" value={values.bgVideo || ""} onChange={e => onChange("bgVideo", e.target.value)} placeholder="https://…/video.mp4" className="w-full h-6 text-[10px] px-2 bg-[#343a40] border border-[#4a5560] rounded text-white placeholder:text-[#4a5560] focus:border-[#71d7f7] focus:outline-none" />
          <input type="text" value={values.bgVideoPoster || ""} onChange={e => onChange("bgVideoPoster", e.target.value)} placeholder="Poster image URL (optional)" className="w-full h-6 text-[10px] px-2 bg-[#343a40] border border-[#4a5560] rounded text-white placeholder:text-[#4a5560] focus:border-[#71d7f7] focus:outline-none" />
          <p className="text-[9px] text-[#69727d] leading-relaxed">Use a direct MP4/WebM file URL, or a YouTube/Vimeo page link — video auto-plays muted.</p>
        </div>
      )}
    </div>
  )
}

// ─── Responsive Toggle ────────────────────────────────────────────────────────
export function ResponsiveToggle({
  label,
  hideDesktop,
  hideTablet,
  hideMobile,
  onChange,
}: {
  label?: string
  hideDesktop: boolean
  hideTablet: boolean
  hideMobile: boolean
  onChange: (key: string, val: boolean) => void
}) {
  return (
    <div className="mb-3">
      {label && <p className="text-[10px] font-semibold text-[#a4afb7] uppercase tracking-wider mb-1.5">{label}</p>}
      <div className="flex gap-1">
        {[
          { key: "hideDesktop", icon: Monitor, label: "Desktop", active: hideDesktop },
          { key: "hideTablet", icon: Tablet, label: "Tablet", active: hideTablet },
          { key: "hideMobile", icon: Smartphone, label: "Mobile", active: hideMobile },
        ].map(({ key, icon: Icon, label: lbl, active }) => (
          <button
            key={key}
            onClick={() => onChange(key, !active)}
            title={`${active ? "Show" : "Hide"} on ${lbl}`}
            className={cn(
              "flex-1 flex flex-col items-center gap-0.5 py-1.5 rounded-md border text-[8px] transition-colors",
              active
                ? "border-red-500/50 bg-red-500/10 text-red-400"
                : "border-[#4a5560] bg-[#343a40] text-[#69727d] hover:text-[#a4afb7]"
            )}
          >
            <Icon className="w-3 h-3" />
            {active ? "Hidden" : "Shown"}
          </button>
        ))}
      </div>
    </div>
  )
}

// ─── Elementor Tab Bar ───────────────────────────────────────────────────────
export type PanelTab = "content" | "style" | "advanced"

export function ElementorPanelTabs({
  active,
  onChange,
}: {
  active: PanelTab
  onChange: (tab: PanelTab) => void
}) {
  const tabs: { id: PanelTab; label: string; icon: typeof AlignLeft }[] = [
    { id: "content", label: "Content", icon: AlignLeft },
    { id: "style", label: "Style", icon: Palette },
    { id: "advanced", label: "Advanced", icon: Wrench },
  ]

  return (
    <div className="flex border-b border-[#4a5560] shrink-0 bg-[#2d3139]">
      {tabs.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => onChange(id)}
          className={cn(
            "flex-1 flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-bold uppercase tracking-wider transition-all",
            active === id
              ? "text-[#71d7f7] border-b-2 border-[#71d7f7] bg-[#343a40]"
              : "text-[#69727d] hover:text-[#a4afb7] hover:bg-[#3a3f47]"
          )}
        >
          <Icon className="w-3.5 h-3.5" />
          {label}
        </button>
      ))}
    </div>
  )
}

// ─── Section Insert Bar (between blocks) ───────────────────────────────────
export function SectionInsertBar({ onInsert }: { onInsert: () => void }) {
  return (
    <div className="group/insert relative h-3 flex items-center justify-center my-0.5">
      <div className="absolute inset-x-4 h-px bg-transparent group-hover/insert:bg-[#71d7f7]/40 transition-colors" />
      <button
        onClick={(e) => { e.stopPropagation(); onInsert() }}
        className="relative z-10 w-6 h-6 rounded-full bg-[#71d7f7] text-[#1a1d23] flex items-center justify-center opacity-0 group-hover/insert:opacity-100 hover:scale-110 transition-all shadow-lg shadow-[#71d7f7]/30"
        title="Add section here"
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}

// ─── Sortable Layer Item ─────────────────────────────────────────────────────
function SortableLayerItem({
  section,
  index,
  isSelected,
  onSelect,
  onToggleVisibility,
  label,
  icon: Icon,
}: {
  section: any
  index: number
  isSelected: boolean
  onSelect: () => void
  onToggleVisibility: () => void
  label: string
  icon: typeof LayoutTemplate
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `layer::${section.id}`,
    data: { fromLayers: true, sectionId: section.id, index },
  })

  const hidden = section.hideDesktop && section.hideMobile

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 }}
      className={cn(
        "flex items-center gap-1 px-1.5 py-1.5 rounded-md text-[11px] font-medium transition-all group/layer cursor-pointer",
        isSelected ? "bg-[#71d7f7]/10 text-[#71d7f7] border border-[#71d7f7]/30" : "text-[#c5cdd5] hover:bg-[#3a3f47] border border-transparent"
      )}
    >
      <button {...attributes} {...listeners} className="p-0.5 cursor-grab text-[#4a5560] hover:text-[#71d7f7] shrink-0 transition-colors">
        <GripVertical className="w-3 h-3" />
      </button>
      <button onClick={onSelect} className="flex items-center gap-1.5 flex-1 min-w-0 text-left">
        <Icon className="w-3 h-3 shrink-0 opacity-70" />
        <span className={cn("truncate text-[10px]", hidden && "opacity-40 line-through")}>{label}</span>
      </button>
      <button
        onClick={(e) => { e.stopPropagation(); onToggleVisibility() }}
        className="p-0.5 opacity-0 group-hover/layer:opacity-100 text-[#4a5560] hover:text-[#71d7f7] shrink-0 transition-colors"
        title={hidden ? "Show" : "Hide"}
      >
        {hidden ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
      </button>
    </div>
  )
}

// ─── Layers Panel ────────────────────────────────────────────────────────────
export function LayersPanel({
  sections,
  selectedId,
  onSelect,
  onToggleVisibility,
  getBlockMeta,
}: {
  sections: any[]
  selectedId: string | null
  onSelect: (id: string) => void
  onToggleVisibility: (id: string) => void
  getBlockMeta: (type: string) => { label: string; icon: typeof LayoutTemplate } | undefined
}) {
  return (
    <div className="flex-1 overflow-y-auto p-2">
      <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#4a5560] px-1 mb-2">Structure</p>
      {sections.length === 0 && (
        <p className="text-xs text-[#4a5560] text-center py-8">No elements yet</p>
      )}
      <SortableContext items={sections.map((s) => `layer::${s.id}`)} strategy={verticalListSortingStrategy}>
        <div className="space-y-0.5">
          {sections.map((s, i) => {
            const meta = getBlockMeta(s.type)
            const Icon = meta?.icon || LayoutTemplate
            return (
              <SortableLayerItem
                key={s.id}
                section={s}
                index={i}
                isSelected={selectedId === s.id}
                onSelect={() => onSelect(s.id)}
                onToggleVisibility={() => onToggleVisibility(s.id)}
                label={s.label || meta?.label || s.type}
                icon={Icon}
              />
            )
          })}
        </div>
      </SortableContext>
    </div>
  )
}

// ─── Floating Element Toolbar (Elementor-style) ────────────────────────────
export function ElementToolbar({
  label,
  onDuplicate,
  onDelete,
  dragHandleProps,
}: {
  label: string
  onDuplicate: () => void
  onDelete: () => void
  dragHandleProps?: Record<string, unknown>
}) {
  return (
    <div className="absolute -top-9 left-1/2 -translate-x-1/2 z-40 flex items-center bg-[#71d7f7] rounded-md shadow-xl overflow-hidden shadow-[#71d7f7]/30">
      <div {...dragHandleProps} className="px-2 py-1.5 cursor-grab border-r border-[#5bc5e5]/50 hover:bg-[#5bc5e5] transition-colors" title="Drag">
        <GripVertical className="w-3.5 h-3.5 text-[#1a1d23]" />
      </div>
      <span className="px-2.5 py-1.5 text-[10px] font-black text-[#1a1d23] uppercase tracking-wider border-r border-[#5bc5e5]/50 whitespace-nowrap">
        {label}
      </span>
      <button onClick={(e) => { e.stopPropagation(); onDuplicate() }} className="p-1.5 hover:bg-[#5bc5e5] text-[#1a1d23] transition-colors" title="Duplicate">
        <Copy className="w-3.5 h-3.5" />
      </button>
      <button onClick={(e) => { e.stopPropagation(); onDelete() }} className="p-1.5 hover:bg-red-500 text-[#1a1d23] hover:text-white transition-colors" title="Delete">
        <Trash2 className="w-3.5 h-3.5" />
      </button>
      <div className="p-1.5 border-l border-[#5bc5e5]/50 text-[#1a1d23]">
        <Settings2 className="w-3.5 h-3.5" />
      </div>
    </div>
  )
}

// ─── Collapsible Panel Section ────────────────────────────────────────────────
export function PanelSection({
  title,
  defaultOpen = true,
  children,
}: {
  title: string
  defaultOpen?: boolean
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-[#4a5560]/40">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-2.5 text-[10px] font-bold text-[#c5cdd5] uppercase tracking-[0.12em] hover:bg-[#3a3f47] transition-colors"
      >
        {title}
        {open ? <ChevronDown className="w-3.5 h-3.5 text-[#69727d]" /> : <ChevronRight className="w-3.5 h-3.5 text-[#69727d]" />}
      </button>
      {open && <div className="px-4 pb-3 pt-1">{children}</div>}
    </div>
  )
}

// ─── Collapsible Category (widget panel) ─────────────────────────────────────
export function WidgetCategory({
  title,
  defaultOpen = true,
  children,
}: {
  title: string
  defaultOpen?: boolean
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-[#3a3f47]">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-3 py-2 text-[10px] font-bold text-[#c5cdd5] uppercase tracking-[0.12em] hover:bg-[#3a3f47]/50 transition-colors"
      >
        {title}
        {open ? <ChevronDown className="w-3.5 h-3.5 text-[#4a5560]" /> : <ChevronRight className="w-3.5 h-3.5 text-[#4a5560]" />}
      </button>
      {open && <div className="px-2 pb-2.5 pt-1 grid grid-cols-2 gap-1.5">{children}</div>}
    </div>
  )
}

// ─── Widget Tile (Elementor-style grid widget) ───────────────────────────────
export function WidgetTile({
  block,
  dragRef,
  dragProps,
  isDragging,
  onClick,
}: {
  block: { type: string; label: string; icon: typeof LayoutTemplate; color: string }
  dragRef: (node: HTMLElement | null) => void
  dragProps: Record<string, unknown>
  isDragging: boolean
  onClick?: () => void
}) {
  const Icon = block.icon
  return (
    <div
      ref={dragRef}
      {...dragProps}
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1.5 p-2.5 rounded-lg bg-[#2d3139] border border-[#3a3f47] cursor-grab active:cursor-grabbing hover:border-[#71d7f7]/40 hover:bg-[#3a3f47] transition-all select-none text-center group",
        isDragging && "opacity-40 scale-95"
      )}
    >
      <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center transition-transform group-hover:scale-110", block.color)}>
        <Icon className="w-4 h-4 text-white" />
      </div>
      <span className="text-[9px] font-medium text-[#8a9ab0] leading-tight group-hover:text-[#c5cdd5] transition-colors">{block.label}</span>
    </div>
  )
}

// ─── Inline Editable (Elementor-style click-to-edit) ─────────────────────────
export function InlineEditable({
  value,
  onChange,
  tag: Tag = "span",
  className,
  placeholder = "Click to edit…",
  multiline = false,
}: {
  value: string
  onChange: (v: string) => void
  tag?: React.ElementType
  className?: string
  placeholder?: string
  multiline?: boolean
}) {
  const [focused, setFocused] = useState(false)
  const display = value || placeholder
  const isEmpty = !value

  const Component = Tag as React.ElementType
  return (
    <Component
      contentEditable
      suppressContentEditableWarning
      onFocus={() => setFocused(true)}
      onBlur={(e: React.FocusEvent<HTMLElement>) => {
        setFocused(false)
        const text = e.currentTarget.textContent || ""
        if (text !== value) onChange(text)
        if (!text && placeholder) e.currentTarget.textContent = placeholder
      }}
      onKeyDown={(e: React.KeyboardEvent<HTMLElement>) => {
        if (!multiline && e.key === "Enter") {
          e.preventDefault()
          ;(e.target as HTMLElement).blur()
        }
        e.stopPropagation()
      }}
      onClick={(e: React.MouseEvent) => e.stopPropagation()}
      onMouseDown={(e: React.MouseEvent) => e.stopPropagation()}
      className={cn(
        "outline-none transition-all cursor-text rounded-sm",
        focused && "ring-2 ring-[#71d7f7] ring-offset-1 bg-white/5",
        isEmpty && !focused && "opacity-50 italic",
        className
      )}
      data-placeholder={placeholder}
    >
      {display}
    </Component>
  )
}

// ─── Text Align Control ────────────────────────────────────────────────────────
export function TextAlignControl({
  value,
  onChange,
}: {
  value: string
  onChange: (v: string) => void
}) {
  const options = [
    { value: "left", label: "L" },
    { value: "center", label: "C" },
    { value: "right", label: "R" },
    { value: "justify", label: "J" },
  ]
  return (
    <div className="mb-3">
      <label className="block text-[10px] font-semibold text-[#a4afb7] uppercase tracking-wider mb-1.5">Alignment</label>
      <div className="grid grid-cols-4 gap-1">
        {options.map(o => (
          <button
            key={o.value}
            onClick={() => onChange(o.value)}
            className={cn(
              "py-1.5 rounded text-[10px] font-bold transition-colors",
              value === o.value ? "bg-[#71d7f7] text-[#1a1d23]" : "bg-[#343a40] text-[#69727d] hover:bg-[#4a5560]"
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

// ─── CSS Class / ID Control ───────────────────────────────────────────────────
export function CssIdentifiersControl({
  cssId,
  cssClass,
  onChange,
}: {
  cssId: string
  cssClass: string
  onChange: (k: string, v: string) => void
}) {
  return (
    <div className="space-y-2">
      <div>
        <label className="block text-[10px] font-semibold text-[#a4afb7] uppercase tracking-wider mb-1">CSS ID</label>
        <input
          type="text"
          value={cssId || ""}
          onChange={e => onChange("cssId", e.target.value)}
          placeholder="my-element"
          className="w-full h-7 text-[11px] px-2.5 bg-[#26292c] border border-[#4a5560] rounded-lg text-white placeholder:text-[#4a5560] focus:border-[#71d7f7] focus:outline-none"
        />
      </div>
      <div>
        <label className="block text-[10px] font-semibold text-[#a4afb7] uppercase tracking-wider mb-1">CSS Classes</label>
        <input
          type="text"
          value={cssClass || ""}
          onChange={e => onChange("cssClass", e.target.value)}
          placeholder="class-one class-two"
          className="w-full h-7 text-[11px] px-2.5 bg-[#26292c] border border-[#4a5560] rounded-lg text-white placeholder:text-[#4a5560] focus:border-[#71d7f7] focus:outline-none"
        />
      </div>
    </div>
  )
}

// ─── Repeater Control (for Arrays like FAQ, Features, Testimonials) ─────────
export interface RepeaterField {
  name: string
  label: string
  type: "text" | "textarea" | "image" | "color" | "icon"
}

export function RepeaterControl({
  label,
  items = [],
  fields,
  onChange,
  defaultItem = {}
}: {
  label: string
  items: any[]
  fields: RepeaterField[]
  onChange: (items: any[]) => void
  defaultItem?: any
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const handleAdd = () => {
    const newItem = { id: `item_${Math.random().toString(36).substr(2, 9)}`, ...defaultItem }
    onChange([...items, newItem])
    setOpenIndex(items.length)
  }

  const handleUpdate = (index: number, key: string, value: any) => {
    const newItems = [...items]
    newItems[index] = { ...newItems[index], [key]: value }
    onChange(newItems)
  }

  const handleRemove = (index: number) => {
    const newItems = items.filter((_, i) => i !== index)
    onChange(newItems)
    if (openIndex === index) setOpenIndex(null)
  }

  return (
    <div className="space-y-2 mb-4">
      <div className="flex items-center justify-between">
        <label className="block text-[10px] font-semibold text-[#a4afb7] uppercase tracking-wider">{label}</label>
        <button 
          onClick={handleAdd}
          className="flex items-center gap-1 text-[10px] font-bold text-[#71d7f7] hover:text-[#5bc5e5] uppercase"
        >
          <Plus className="w-3 h-3" /> Add Item
        </button>
      </div>

      <div className="space-y-1">
        {items.map((item, index) => {
          const isOpen = openIndex === index
          return (
            <div key={item.id || index} className="bg-[#1a1d23] border border-[#3a3f47] rounded-lg overflow-hidden">
              <div 
                className="flex items-center justify-between p-2 cursor-pointer hover:bg-[#2d3139]"
                onClick={() => setOpenIndex(isOpen ? null : index)}
              >
                <div className="flex items-center gap-2">
                  <GripVertical className="w-3.5 h-3.5 text-[#4a5560]" />
                  <span className="text-[11px] font-bold text-white truncate max-w-[120px]">
                    {item.title || item.name || item.label || `Item ${index + 1}`}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={(e) => { e.stopPropagation(); handleRemove(index); }} className="text-[#69727d] hover:text-red-400">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  {isOpen ? <ChevronUp className="w-4 h-4 text-[#69727d]" /> : <ChevronDown className="w-4 h-4 text-[#69727d]" />}
                </div>
              </div>

              {isOpen && (
                <div className="p-3 border-t border-[#3a3f47] space-y-3 bg-[#26292c]">
                  {fields.map(field => (
                    <div key={field.name}>
                      <label className="block text-[10px] font-semibold text-[#a4afb7] uppercase tracking-wider mb-1">{field.label}</label>
                      {field.type === "textarea" ? (
                        <textarea
                          value={item[field.name] || ""}
                          onChange={e => handleUpdate(index, field.name, e.target.value)}
                          className="w-full h-16 text-[11px] p-2 bg-[#1a1d23] border border-[#4a5560] rounded-lg text-white focus:border-[#71d7f7] focus:outline-none resize-none"
                        />
                      ) : (
                        <input
                          type={field.type === "color" ? "color" : "text"}
                          value={item[field.name] || ""}
                          onChange={e => handleUpdate(index, field.name, e.target.value)}
                          className={`w-full h-7 text-[11px] px-2.5 bg-[#1a1d23] border border-[#4a5560] rounded-lg text-white focus:border-[#71d7f7] focus:outline-none ${field.type === "color" ? "p-0" : ""}`}
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}
        {items.length === 0 && (
          <div className="p-4 text-center border border-dashed border-[#3a3f47] rounded-lg">
            <span className="text-[10px] text-[#69727d]">No items found.</span>
          </div>
        )}
      </div>
    </div>
  )
}
