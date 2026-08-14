"use client"

import React, { useState, useCallback, useRef, useEffect } from "react"
import {
  DndContext, closestCenter, PointerSensor, KeyboardSensor,
  useSensor, useSensors, DragEndEvent, DragStartEvent, DragOverlay,
  useDraggable, useDroppable, UniqueIdentifier, DragOverEvent
} from "@dnd-kit/core"
import {
  arrayMove, SortableContext, sortableKeyboardCoordinates,
  verticalListSortingStrategy, useSortable
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import {
  ArrowLeft, Save, Eye, EyeOff, Monitor, Tablet, Smartphone, Globe,
  GripVertical, Copy, Trash2, Plus, Search, Layers, Settings,
  LayoutTemplate, FileText, Image, Type, Square, AlignLeft,
  Minus, Video, BarChart2, MessageSquare, Users, Clock, Megaphone,
  Mail, Phone, Grid, Navigation, ZapIcon, Quote, List, BarChart,
  ArrowRight, Undo2, Redo2, MousePointer, PanelLeftOpen, PanelRightOpen,
  Footprints, ChevronDown, ChevronRight, ChevronUp, Columns, Layout,
  AlignCenter, AlignRight, AlignJustify, Maximize2, Circle, X,
  Link, Unlink, Palette, Wrench, ToggleLeft, Star, Hash,
  Move, CornerDownRight, Sliders, Code2, RefreshCw, Check,
} from "lucide-react"
import { updatePageContent, updatePageStatus, updatePageSlug, updatePageTitle } from "@/actions/pages"
import { SectionWrapper, WidgetRenderer } from "../../../../../../page-builder-blocks"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"
import { SliderControl, ColorControl, TypographyControl, SpacingControl, BoxShadowControl, BorderControl, BackgroundControl, ResponsiveToggle, ElementorPanelTabs } from "@/components/page-builder/elementor-components"

// ─── Types ─────────────────────────────────────────────────────────────────
interface Widget { id: string; type: string;[key: string]: any }
interface Column {
  id: string
  width: number
  widgets: Widget[]
  // Container style props
  bgColor?: string
  paddingTop?: string
  paddingBottom?: string
  paddingLeft?: string
  paddingRight?: string
  borderRadius?: string
  borderWidth?: string
  borderColor?: string
}
interface Section {
  id: string
  type: "section"
  columns: Column[]
  label?: string
  layoutType?: "flex" | "grid"
  gridCols?: number
  gridGap?: number
  // style props
  bgColor?: string
  bgType?: "none" | "color" | "gradient" | "image" | "video"
  bgImage?: string
  bgSize?: string
  bgRepeat?: string
  bgPosition?: string
  bgGradientFrom?: string
  bgGradientTo?: string
  bgGradientDir?: string
  bgVideo?: string
  bgVideoPoster?: string
  paddingTop?: string
  paddingBottom?: string
  paddingLeft?: string
  paddingRight?: string
  marginTop?: string
  marginBottom?: string
  marginLeft?: string
  marginRight?: string
  borderRadius?: string
  borderWidth?: string
  borderStyle?: string
  borderColor?: string
  boxShadow?: string
  minHeight?: string
  maxWidth?: string
  contentWidth?: "full" | "boxed"
  reverseColumns?: boolean
  verticalAlign?: "start" | "center" | "end"
  hideDesktop?: boolean
  hideTablet?: boolean
  hideMobile?: boolean
  animation?: string
  cssId?: string
  cssClass?: string
  zIndex?: number
  opacity?: number
}
interface Theme { primaryColor?: string; fontFamily?: string; backgroundColor?: string; textColor?: string; buttonRadius?: string }
interface AvailableForm { id: string; name: string; status: string }
interface Props { initialPage: any; availableForms: AvailableForm[] }

type PanelTab = "content" | "style" | "advanced"
type PanelMode = "widgets" | "layers"
type Selection = { sectionId: string; columnId?: string; widgetId?: string } | null

// ─── Widget catalog ─────────────────────────────────────────────────────────
const WIDGET_CATALOG = [
  {
    category: "Basic",
    widgets: [
      { type: "w_heading", label: "Heading", icon: Type, color: "bg-gradient-to-br from-violet-500 to-purple-600" },
      { type: "w_text", label: "Text", icon: AlignLeft, color: "bg-gradient-to-br from-blue-500 to-indigo-600" },
      { type: "w_image", label: "Image", icon: Image, color: "bg-gradient-to-br from-emerald-500 to-teal-600" },
      { type: "w_button", label: "Button", icon: MousePointer, color: "bg-gradient-to-br from-orange-500 to-amber-600" },
      { type: "w_divider", label: "Divider", icon: Minus, color: "bg-gradient-to-br from-slate-500 to-gray-600" },
      { type: "w_spacer", label: "Spacer", icon: Square, color: "bg-gradient-to-br from-slate-400 to-slate-500" },
      { type: "w_video", label: "Video", icon: Video, color: "bg-gradient-to-br from-red-500 to-rose-600" },
    ]
  },
  {
    category: "Content",
    widgets: [
      { type: "w_hero", label: "Hero", icon: ZapIcon, color: "bg-gradient-to-br from-fuchsia-500 to-pink-600" },
      { type: "w_features", label: "Feature Grid", icon: Grid, color: "bg-gradient-to-br from-indigo-500 to-violet-600" },
      { type: "w_testimonials", label: "Testimonials", icon: Quote, color: "bg-gradient-to-br from-pink-500 to-rose-600" },
      { type: "w_stats", label: "Stats", icon: BarChart2, color: "bg-gradient-to-br from-cyan-500 to-blue-600" },
      { type: "w_team", label: "Team", icon: Users, color: "bg-gradient-to-br from-amber-500 to-yellow-600" },
      { type: "w_pricing", label: "Pricing", icon: BarChart, color: "bg-gradient-to-br from-emerald-500 to-green-600" },
      { type: "w_faq", label: "FAQ", icon: MessageSquare, color: "bg-gradient-to-br from-teal-500 to-cyan-600" },
      { type: "w_cta", label: "CTA Banner", icon: Megaphone, color: "bg-gradient-to-br from-fuchsia-500 to-violet-600" },
    ]
  },
  {
    category: "Media",
    widgets: [
      { type: "w_gallery", label: "Gallery", icon: LayoutTemplate, color: "bg-gradient-to-br from-yellow-500 to-orange-600" },
      { type: "w_image_split", label: "Image + Text", icon: Columns, color: "bg-gradient-to-br from-teal-500 to-green-600" },
      { type: "w_video_hero", label: "Video Hero", icon: Video, color: "bg-gradient-to-br from-red-500 to-orange-600" },
    ]
  },
  {
    category: "Marketing",
    widgets: [
      { type: "w_navbar", label: "Navbar", icon: Navigation, color: "bg-gradient-to-br from-sky-500 to-cyan-600" },
      { type: "w_footer", label: "Footer", icon: Footprints, color: "bg-gradient-to-br from-neutral-500 to-stone-600" },
      { type: "w_newsletter", label: "Newsletter", icon: Mail, color: "bg-gradient-to-br from-violet-500 to-purple-600" },
      { type: "w_contact", label: "Contact", icon: Phone, color: "bg-gradient-to-br from-sky-500 to-blue-600" },
      { type: "w_form_embed", label: "Form Embed", icon: FileText, color: "bg-gradient-to-br from-orange-500 to-red-600" },
      { type: "w_countdown", label: "Countdown", icon: Clock, color: "bg-gradient-to-br from-amber-500 to-orange-600" },
      { type: "w_marquee", label: "Marquee", icon: ArrowRight, color: "bg-gradient-to-br from-pink-500 to-fuchsia-600" },
      { type: "w_logo_wall", label: "Logo Wall", icon: Grid, color: "bg-gradient-to-br from-lime-500 to-green-600" },
      { type: "w_timeline", label: "Timeline", icon: List, color: "bg-gradient-to-br from-violet-500 to-indigo-600" },
    ]
  }
]

function getWidgetMeta(type: string) {
  return WIDGET_CATALOG.flatMap(c => c.widgets).find(w => w.type === type)
}

// ─── Section presets (column layouts) ─────────────────────────────────────
const SECTION_PRESETS = [
  { label: "1 Column", cols: [100], icon: "□" },
  { label: "2 Equal", cols: [50, 50], icon: "□□" },
  { label: "3 Equal", cols: [33, 33, 34], icon: "□□□" },
  { label: "4 Equal", cols: [25, 25, 25, 25], icon: "□□□□" },
  { label: "30/70", cols: [30, 70], icon: "▪□" },
  { label: "70/30", cols: [70, 30], icon: "□▪" },
  { label: "25/50/25", cols: [25, 50, 25], icon: "▪□▪" },
]

// ─── Widget defaults ────────────────────────────────────────────────────────
function defaultWidget(type: string): Omit<Widget, "id"> {
  const map: Record<string, Omit<Widget, "id">> = {
    w_heading: { type, text: "Your Heading Here", tag: "h2", align: "left" },
    w_text: { type, content: "Your text goes here. Click to edit this paragraph and customize it.", align: "left", fontSize: "16px", lineHeight: "1.7" },
    w_image: { type, src: "https://placehold.co/800x400", alt: "Image", width: "100%", align: "center", borderRadius: "" },
    w_button: { type, label: "Click Me", href: "#", variant: "primary", align: "left", size: "md" },
    w_divider: { type, style: "solid", color: "#e5e7eb", height: "1" },
    w_spacer: { type, height: 40 },
    w_video: { type, videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ", width: "100%", align: "center" },
    w_hero: { type, headline: "Build Something Amazing", subhead: "Start creating beautiful pages with FormFlow's visual editor.", ctaLabel: "Get Started", ctaHref: "#", bgColor: "#1e293b", textColor: "#ffffff", align: "center" },
    w_navbar: { type, logo: "Brand", links: ["Home", "Features", "Pricing"], ctaLabel: "Sign Up", ctaHref: "#", bgColor: "#ffffff", textColor: "#1e293b" },
    w_footer: { type, text: "© 2024 Your Company. All rights reserved.", links: ["Privacy", "Terms", "Contact"], bgColor: "#1e293b", textColor: "#94a3b8" },
    w_features: { type, heading: "Our Features", items: [{ title: "Fast", body: "Lightning fast performance", icon: "⚡" }, { title: "Secure", body: "Enterprise security", icon: "🔒" }, { title: "Scalable", body: "Grows with you", icon: "📈" }] },
    w_testimonials: { type, heading: "Customer Reviews", items: [{ quote: "Amazing product!", author: "Jane Doe", role: "CEO, Acme" }, { quote: "Highly recommend.", author: "John Smith", role: "CTO, Beta" }] },
    w_stats: { type, items: [{ value: "10k+", label: "Users" }, { value: "99.9%", label: "Uptime" }, { value: "500+", label: "Integrations" }], bgColor: "#1e293b", textColor: "#fff" },
    w_team: { type, heading: "Our Team", items: [{ name: "Alice Martin", role: "Founder", bio: "Product visionary." }, { name: "Bob Chen", role: "Engineer", bio: "Clean code lover." }] },
    w_pricing: { type, heading: "Simple Pricing", plans: [{ name: "Starter", price: "$9", period: "/mo", features: ["5 projects", "Email support"], ctaLabel: "Start", highlighted: false }, { name: "Pro", price: "$29", period: "/mo", features: ["Unlimited projects", "Priority support"], ctaLabel: "Start", highlighted: true }] },
    w_faq: { type, heading: "FAQ", items: [{ question: "How does it work?", answer: "Sign up and follow onboarding." }, { question: "What's the pricing?", answer: "Plans start at $9/mo." }] },
    w_cta: { type, headline: "Ready to Start?", subhead: "Join thousands of teams.", ctaLabel: "Get Started", ctaHref: "#", bgColor: "#4f46e5", textColor: "#fff" },
    w_gallery: { type, heading: "Gallery", columns: 3 },
    w_image_split: { type, heading: "Why Choose Us", body: "We deliver exceptional results.", imageUrl: "https://placehold.co/600x400", imageSide: "left" },
    w_video_hero: { type, heading: "See It In Action", videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ", bgColor: "#1e293b", textColor: "#fff" },
    w_newsletter: { type, heading: "Stay Updated", subhead: "Get the latest in your inbox.", ctaLabel: "Subscribe", bgColor: "#4f46e5" },
    w_contact: { type, heading: "Contact Us", email: "hello@company.com", phone: "+1 555 000-0000", address: "123 Main St" },
    w_form_embed: { type, heading: "Get In Touch", formId: "" },
    w_countdown: { type, heading: "Launching Soon", targetDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
    w_marquee: { type, text: "NEW FEATURE AVAILABLE • ", speed: 30, bgColor: "#0f0f1a", textColor: "#fff" },
    w_logo_wall: { type, heading: "Trusted By", logos: [{ name: "Acme" }, { name: "Globex" }, { name: "Umbrella" }] },
    w_timeline: { type, heading: "Our Journey", items: [{ step: "01", title: "Founded", body: "Started with a vision." }, { step: "02", title: "Launched", body: "First product live." }] },
  }
  return map[type] ?? { type }
}

function genId() { return `el_${Date.now()}_${Math.random().toString(36).slice(2, 6)}` }

function defaultSection(colWidths = [100]): Section {
  return {
    id: genId(),
    type: "section",
    contentWidth: "boxed",
    verticalAlign: "center",
    columns: colWidths.map(w => ({ id: genId(), width: w, widgets: [] })),
  }
}

// ─── Widget renderer ────────────────────────────────────────────────────────

// ─── Widget drop zone ────────────────────────────────────────────────────────
function ColumnDropZone({ columnId, isEmpty }: { columnId: string; isEmpty: boolean }) {
  const { isOver, setNodeRef } = useDroppable({ id: `col::${columnId}`, data: { columnId } })
  if (!isEmpty) return null
  return (
    <div ref={setNodeRef} className={cn(
      "min-h-[80px] rounded-xl border-2 border-dashed flex items-center justify-center text-xs transition-all",
      isOver ? "border-[#6c63ff] bg-[#6c63ff]/10 text-[#6c63ff]" : "border-[#3a3d47] text-[#6b7280]"
    )}>
      <Plus className="w-4 h-4 mr-1.5" />
      {isOver ? "Drop here!" : "Drop widget"}
    </div>
  )
}

// ─── Sortable widget in canvas ────────────────────────────────────────────
function SortableWidget({
  widget, isSelected, onSelect, onDuplicate, onDelete, device
}: {
  widget: Widget
  isSelected: boolean
  onSelect: () => void
  onDuplicate: () => void
  onDelete: () => void
  device: "desktop" | "tablet" | "mobile"
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: widget.id, data: { fromCanvas: true, widgetId: widget.id }
  })
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.25 : 1 }
  const meta = getWidgetMeta(widget.type)
  const Icon = meta?.icon || LayoutTemplate
  const label = widget.label || meta?.label || widget.type

  const isHidden = (device === "desktop" && widget.hideDesktop) || (device === "tablet" && widget.hideTablet) || (device === "mobile" && widget.hideMobile)

  if (isHidden) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        onClick={e => { e.stopPropagation(); onSelect() }}
        className={cn(
          "relative border border-dashed rounded-md px-2 py-1 flex items-center gap-1 cursor-pointer transition-all",
          isSelected ? "border-[#6c63ff] bg-[#6c63ff]/10" : "border-[#3a3d47] hover:border-[#6c63ff]/50"
        )}
      >
        <EyeOff size={11} className="text-[#6b7280]" />
        <span className="text-[9px] text-[#6b7280] truncate">{label} — hidden on {device}</span>
        <span {...attributes} {...listeners} className="ml-auto cursor-grab text-[#6b7280]"><GripVertical size={11} /></span>
      </div>
    )
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={e => { e.stopPropagation(); onSelect() }}
      className={cn(
        "relative group/widget cursor-pointer transition-all",
        isSelected
          ? "ring-2 ring-[#6c63ff] ring-offset-2 ring-offset-[#15171c] rounded-md z-10"
          : "hover:ring-1 hover:ring-[#6c63ff]/50 ring-offset-2 ring-offset-[#15171c] rounded-md"
      )}
    >
      {/* Hover badge */}
      {!isSelected && (
        <div className="absolute top-0 left-0 z-20 opacity-0 group-hover/widget:opacity-100 transition-opacity pointer-events-none">
          <div className={cn("flex items-center gap-1 px-2 py-0.5 text-white text-[9px] font-bold rounded-br-md", meta?.color || "bg-[#6c63ff]")}>
            <Icon className="w-2.5 h-2.5" />
            {label}
          </div>
        </div>
      )}

      {/* Selected toolbar */}
      {isSelected && (
        <div
          className="absolute -top-9 left-0 z-50 flex items-center bg-[#6c63ff] text-white rounded-t-md shadow-lg overflow-hidden"
          onClick={e => e.stopPropagation()}
        >
          <span {...attributes} {...listeners} className="px-2 py-1.5 cursor-grab border-r border-white/20 hover:bg-white/10">
            <GripVertical size={11} />
          </span>
          <span className={cn("flex items-center gap-1 px-2 py-1.5 text-[9px] font-black uppercase tracking-wider border-r border-white/20", meta?.color)}>
            <Icon className="w-3 h-3" />
            {label}
          </span>
          <button onClick={onDuplicate} className="px-2 py-1.5 hover:bg-white/15 border-r border-white/20" title="Duplicate"><Copy size={11} /></button>
          <button onClick={onDelete} className="px-2 py-1.5 hover:bg-red-500 transition-colors" title="Delete"><Trash2 size={11} /></button>
        </div>
      )}
      {isSelected && <div className="absolute -bottom-px left-0 right-0 h-0.5 bg-[#6c63ff] z-10 pointer-events-none" />}

      <div className="p-3">
        <WidgetRenderer widget={widget} />
      </div>
    </div>
  )
}

// ─── Section canvas ────────────────────────────────────────────────────────
function SectionCanvas({
  section, selection, onSelectSection, onSelectWidget,
  onAddColumn, onDuplicateSection, onDeleteSection, onDuplicateWidget, onDeleteWidget,
  onDropWidgetToColumn, device,
}: {
  section: Section
  selection: Selection
  onSelectSection: () => void
  onSelectWidget: (sectionId: string, columnId: string, widgetId: string) => void
  onAddColumn: () => void
  onDuplicateSection: () => void
  onDeleteSection: () => void
  onDuplicateWidget: (colId: string, widgetId: string) => void
  onDeleteWidget: (colId: string, widgetId: string) => void
  onDropWidgetToColumn: (colId: string, widgetType: string) => void
  device: "desktop" | "tablet" | "mobile"
}) {
  const isSecSelected = selection?.sectionId === section.id && !selection?.widgetId

  const innerStyle: React.CSSProperties = {
    width: "100%",
    margin: "0 auto",
    maxWidth: section.contentWidth === "full" ? "100%" : (section.maxWidth || "1200px"),
  }

  const secHidden = (device === "desktop" && section.hideDesktop) || (device === "tablet" && section.hideTablet) || (device === "mobile" && section.hideMobile)

  if (secHidden) {
    return (
      <div
        onClick={e => { e.stopPropagation(); onSelectSection() }}
        className={cn(
          "relative border border-dashed rounded-md px-3 py-2 flex items-center gap-2 cursor-pointer transition-all",
          isSecSelected ? "border-[#6c63ff] bg-[#6c63ff]/10" : "border-[#3a3d47] hover:border-[#6c63ff]/50"
        )}
      >
        <EyeOff size={12} className="text-[#6b7280]" />
        <span className="text-[9px] text-[#6b7280]">{section.label || "Section"} — hidden on {device}</span>
      </div>
    )
  }

  return (
    <div
      className={cn(
        "relative group/section transition-all",
        isSecSelected ? "ring-2 ring-[#6c63ff] ring-offset-2 ring-offset-[#15171c]" : "hover:ring-1 hover:ring-[#6c63ff]/40 ring-offset-2 ring-offset-[#15171c]",
        section.cssClass
      )}
      onClick={e => { e.stopPropagation(); onSelectSection() }}
    >
      {/* Section label badge */}
      <div className="absolute top-0 left-0 z-20 opacity-0 group-hover/section:opacity-100 transition-opacity pointer-events-none">
        <div className="flex items-center gap-1 px-2 py-0.5 bg-[#6c63ff] text-white text-[9px] font-bold rounded-br-md">
          <Layout className="w-2.5 h-2.5" />
          {section.label || "Section"}
        </div>
      </div>

      {/* Section toolbar (when selected) */}
      {isSecSelected && (
        <div
          className="absolute -top-9 left-0 z-50 flex items-center bg-[#2a2d35] text-white rounded-t-md border border-[#3a3d47] overflow-hidden text-[9px] font-black uppercase tracking-wider"
          onClick={e => e.stopPropagation()}
        >
          <div className="flex items-center gap-1 px-2 py-1.5 border-r border-[#3a3d47]">
            <Layout size={11} /> {section.label || "Section"}
          </div>
          <button onClick={onAddColumn} className="px-2 py-1.5 hover:bg-[#3a3d47] border-r border-[#3a3d47] flex items-center gap-1" title="Add column">
            <Plus size={11} /> Col
          </button>
          <button onClick={onDuplicateSection} className="px-2 py-1.5 hover:bg-[#3a3d47] border-r border-[#3a3d47]" title="Duplicate"><Copy size={11} /></button>
          <button onClick={onDeleteSection} className="px-2 py-1.5 hover:bg-red-500 transition-colors" title="Delete"><Trash2 size={11} /></button>
        </div>
      )}
      {isSecSelected && <div className="absolute -bottom-px left-0 right-0 h-0.5 bg-[#6c63ff] z-10 pointer-events-none" />}

      {/* Section body — same renderer as the public page for 1:1 output */}
      <SectionWrapper section={section} disableEffects>
        <div style={innerStyle}>
        <div className={cn(
          section.layoutType === "grid" ? "grid" : "flex",
          section.layoutType !== "grid" && "gap-4",
          section.reverseColumns && (section.layoutType === "grid" ? "dir-rtl" : "flex-row-reverse")
        )}
          style={{
            alignItems: section.layoutType !== "grid" ? (section.verticalAlign || "center") : undefined,
            gridTemplateColumns: section.layoutType === "grid" ? `repeat(${section.gridCols || section.columns.length}, minmax(0, 1fr))` : undefined,
            gap: section.layoutType === "grid" ? `${section.gridGap ?? 16}px` : undefined,
          }}>
          {section.columns.map(col => {
            const widgetIds = col.widgets.map(w => w.id)
            const colStyle: React.CSSProperties = {
              backgroundColor: col.bgColor || undefined,
              paddingTop: col.paddingTop || undefined,
              paddingBottom: col.paddingBottom || undefined,
              paddingLeft: col.paddingLeft || undefined,
              paddingRight: col.paddingRight || undefined,
              borderRadius: col.borderRadius || undefined,
              borderWidth: col.borderWidth || undefined,
              borderColor: col.borderColor || undefined,
              borderStyle: col.borderWidth ? "solid" : undefined,
            }
            if (section.layoutType !== "grid") {
              colStyle.width = `${col.width}%`
              colStyle.flex = `0 0 ${col.width}%`
            }
            return (
              <div
                key={col.id}
                className={cn("relative group/col min-w-0 flex flex-col", section.layoutType === "grid" && "w-full")}
                style={colStyle}
                onClick={e => { e.stopPropagation(); onSelectWidget(section.id, col.id, "") }}
              >
                {/* Column border indicator */}
                <div className={cn(
                  "flex-1 rounded-md border-2 border-dashed transition-all min-h-[60px] p-1 flex flex-col",
                  selection?.columnId === col.id && !selection?.widgetId ? "border-[#6c63ff]/60 bg-[#6c63ff]/10" : "border-transparent group-hover/col:border-[#3a3d47]/80"
                )}>
                  <SortableContext items={widgetIds} strategy={verticalListSortingStrategy}>
                    {col.widgets.length === 0 ? (
                      <ColumnDropZone columnId={col.id} isEmpty={true} />
                    ) : (
                      <div>
                        {col.widgets.map(widget => (
                          <SortableWidget
                            key={widget.id}
                            widget={widget}
                            device={device}
                            isSelected={selection?.widgetId === widget.id}
                            onSelect={() => onSelectWidget(section.id, col.id, widget.id)}
                            onDuplicate={() => onDuplicateWidget(col.id, widget.id)}
                            onDelete={() => onDeleteWidget(col.id, widget.id)}
                          />
                        ))}
                        {/* Drop zone at end of column */}
                        <ColumnDropZone columnId={`${col.id}__end`} isEmpty={false} />
                      </div>
                    )}
                  </SortableContext>
                </div>

                {/* Column width label */}
                <div className="absolute -top-5 left-0 text-[9px] text-[#6b7280] opacity-0 group-hover/section:opacity-100 transition-opacity">{col.width}%</div>
              </div>
            )
          })}
        </div>
        </div>
      </SectionWrapper>
    </div>
  )
}

// ─── UI controls ──────────────────────────────────────────────────────────
function Label({ children }: { children: React.ReactNode }) {
  return <label className="block text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider mb-1.5">{children}</label>
}
function Row({ children, gap = 2 }: { children: React.ReactNode; gap?: number }) {
  return <div className={cn("flex gap-2 mb-3.5", gap === 1 && "gap-1", gap === 3 && "gap-3")}>{children}</div>
}
function FieldGroup({ children }: { children: React.ReactNode }) {
  return <div className="mb-3.5">{children}</div>
}
function Input({ value, onChange, type = "text", placeholder }: { value: string | number; onChange: (v: string) => void; type?: string; placeholder?: string }) {
  return (
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className="flex h-8 w-full rounded-lg bg-[#2a2d35] border border-[#3a3d47] px-2.5 py-1 text-[12px] text-[#e2e8f0] placeholder:text-[#4b5563] transition-colors focus:outline-none focus:border-[#6c63ff]/60 disabled:cursor-not-allowed disabled:opacity-50"
    />
  )
}
function Select({ value, onChange, opts }: { value: string; onChange: (v: string) => void; opts: (string | { value: string; label: string })[] }) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className="flex h-8 w-full rounded-lg bg-[#2a2d35] border border-[#3a3d47] px-2.5 py-1 text-[12px] text-[#e2e8f0] transition-colors focus:outline-none focus:border-[#6c63ff]/60 disabled:cursor-not-allowed disabled:opacity-50 appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%239ca3af%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:8px_8px] bg-[position:right_8px_center] bg-no-repeat pr-6"
    >
      {opts.map(o => typeof o === "string"
        ? <option key={o} value={o}>{o}</option>
        : <option key={o.value} value={o.value}>{o.label}</option>
      )}
    </select>
  )
}
function ColorPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex gap-2 items-center">
      <input type="color" value={value || "#ffffff"} onChange={e => onChange(e.target.value)}
        className="w-8 h-8 rounded-lg border border-[#3a3d47] cursor-pointer bg-[#2a2d35] shrink-0 transition-colors focus:outline-none focus:border-[#6c63ff]/60 overflow-hidden [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:border-none" />
      <Input value={value || ""} onChange={onChange} placeholder="#ffffff" />
    </div>
  )
}
function Slider({ label, value, onChange, min = 0, max = 100, step = 1, unit = "" }: { label: string; value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; unit?: string }) {
  return (
    <FieldGroup>
      <div className="flex items-center justify-between mb-1.5">
        <Label>{label}</Label>
        <span className="text-[10px] text-[#9ca3af] font-mono">{value}{unit}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        className="w-full h-1.5 rounded-full bg-[#3a3d47] appearance-none cursor-pointer accent-[#6c63ff]" />
    </FieldGroup>
  )
}

function PanelAccordion({ title, icon: Icon, children, defaultOpen = true }: { title: string; icon?: typeof Settings; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-[#3a3d47]">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 text-[10px] font-bold text-[#e2e8f0] uppercase tracking-[0.1em] hover:bg-[#2a2d35] transition-colors focus-visible:outline-none focus-visible:bg-[#2a2d35]"
      >
        <span className="flex items-center gap-2">
          {Icon && <Icon className="w-3.5 h-3.5 text-[#6c63ff]" />}
          {title}
        </span>
        {open ? <ChevronDown className="w-3.5 h-3.5 text-[#9ca3af] transition-transform" /> : <ChevronRight className="w-3.5 h-3.5 text-[#9ca3af] transition-transform" />}
      </button>
      {open && <div className="px-4 pb-5 pt-1.5 animate-in slide-in-from-top-1 fade-in-0 duration-200">{children}</div>}
    </div>
  )
}

function SpacingBox({ label, values, onChange }: {
  label: string
  values: { top?: string; right?: string; bottom?: string; left?: string }
  onChange: (side: "top" | "right" | "bottom" | "left", val: string) => void
}) {
  const [linked, setLinked] = useState(false)
  const sides = [
    { key: "top" as const, label: "T", pos: "top-0 left-1/2 -translate-x-1/2" },
    { key: "right" as const, label: "R", pos: "right-0.5 top-1/2 -translate-y-1/2" },
    { key: "bottom" as const, label: "B", pos: "bottom-0 left-1/2 -translate-x-1/2" },
    { key: "left" as const, label: "L", pos: "left-0.5 top-1/2 -translate-y-1/2" },
  ]
  function change(side: "top" | "right" | "bottom" | "left", v: string) {
    if (linked) { onChange("top", v); onChange("right", v); onChange("bottom", v); onChange("left", v) }
    else onChange(side, v)
  }
  return (
    <FieldGroup>
      <div className="flex items-center justify-between mb-1">
        <Label>{label}</Label>
        <button onClick={() => setLinked(!linked)} className={cn("p-1 rounded text-[10px] transition-colors", linked ? "text-[#6c63ff] bg-[#6c63ff]/15" : "text-[#9ca3af] hover:text-[#e2e8f0]")}>
          {linked ? <Link className="w-3 h-3" /> : <Unlink className="w-3 h-3" />}
        </button>
      </div>
      <div className="relative w-full h-24 bg-[#2a2d35] rounded-lg border border-[#3a3d47]">
        <div className="absolute inset-5 border-2 border-dashed border-[#6c63ff]/40 rounded flex items-center justify-center text-[9px] text-[#9ca3af]">{label}</div>
        {sides.map(({ key, pos }) => (
          <input key={key} type="text" value={values[key] || ""} onChange={e => change(key, e.target.value)} placeholder="–"
            className={cn("absolute w-9 h-5 text-[9px] text-center bg-[#1e2128] border border-[#3a3d47] rounded text-[#e2e8f0] focus:border-[#6c63ff] focus:outline-none", pos)} />
        ))}
      </div>
    </FieldGroup>
  )
}

// ─── Content panel for widgets ─────────────────────────────────────────────
// ─── Content panel field helpers (module-level so inputs keep focus on re-render) ─
function F({ widget, onChange, k, lbl, type = "text", placeholder = "" }: { widget: Widget; onChange: (w: Widget) => void; k: string; lbl: string; type?: string; placeholder?: string }) {
  const cur = widget ?? ({} as Widget)
  return (
    <FieldGroup>
      <Label>{lbl}</Label>
      <Input type={type} value={cur[k] ?? ""} onChange={v => onChange({ ...cur, [k]: v })} placeholder={placeholder} />
    </FieldGroup>
  )
}
function TA({ widget, onChange, k, lbl, rows = 4 }: { widget: Widget; onChange: (w: Widget) => void; k: string; lbl: string; rows?: number }) {
  const cur = widget ?? ({} as Widget)
  return (
    <FieldGroup>
      <Label>{lbl}</Label>
      <textarea rows={rows} value={typeof cur[k] === "string" ? cur[k] : JSON.stringify(cur[k] ?? [], null, 2)}
        onChange={e => { const v = e.target.value; try { onChange({ ...cur, [k]: JSON.parse(v) }) } catch { onChange({ ...cur, [k]: v }) } }}
        className="w-full text-[12px] px-2.5 py-2 rounded-lg border border-[#3a3d47] bg-[#2a2d35] text-[#e2e8f0] focus:border-[#6c63ff] focus:outline-none resize-none leading-relaxed font-mono" />
    </FieldGroup>
  )
}
function Sel({ widget, onChange, k, lbl, opts }: { widget: Widget; onChange: (w: Widget) => void; k: string; lbl: string; opts: string[] }) {
  const cur = widget ?? ({} as Widget)
  return (
    <FieldGroup><Label>{lbl}</Label><Select value={cur[k] ?? ""} onChange={v => onChange({ ...cur, [k]: v })} opts={opts} /></FieldGroup>
  )
}

function WidgetContentPanel({ widget, onChange, availableForms }: {
  widget: Widget; onChange: (updated: Widget) => void; availableForms: AvailableForm[]
}) {
  const set = (k: string, v: any) => onChange({ ...widget, [k]: v })
  const s = widget

  return (
    <div>
      {s.type === "w_heading" && (<PanelAccordion title="Heading"><F widget={s} onChange={onChange} k="text" lbl="Text" /><Sel widget={s} onChange={onChange} k="tag" lbl="HTML Tag" opts={["h1", "h2", "h3", "h4", "h5", "h6"]} /><Sel widget={s} onChange={onChange} k="align" lbl="Alignment" opts={["left", "center", "right"]} /></PanelAccordion>)}
      {s.type === "w_text" && (<PanelAccordion title="Text Editor"><TA widget={s} onChange={onChange} k="content" lbl="Content" rows={5} /><Sel widget={s} onChange={onChange} k="align" lbl="Alignment" opts={["left", "center", "right", "justify"]} /></PanelAccordion>)}
      {s.type === "w_image" && (<PanelAccordion title="Image"><F widget={s} onChange={onChange} k="src" lbl="Image URL" /><F widget={s} onChange={onChange} k="alt" lbl="Alt Text" /><F widget={s} onChange={onChange} k="width" lbl="Width" placeholder="100%" /><Sel widget={s} onChange={onChange} k="align" lbl="Alignment" opts={["left", "center", "right"]} /></PanelAccordion>)}
      {s.type === "w_button" && (<PanelAccordion title="Button"><F widget={s} onChange={onChange} k="label" lbl="Label" /><F widget={s} onChange={onChange} k="href" lbl="Link URL" placeholder="#" /><Sel widget={s} onChange={onChange} k="variant" lbl="Style" opts={["primary", "secondary", "outline", "ghost"]} /><Sel widget={s} onChange={onChange} k="size" lbl="Size" opts={["sm", "md", "lg"]} /><Sel widget={s} onChange={onChange} k="align" lbl="Alignment" opts={["left", "center", "right"]} /></PanelAccordion>)}
      {s.type === "w_divider" && (<PanelAccordion title="Divider"><Sel widget={s} onChange={onChange} k="style" lbl="Style" opts={["solid", "dashed", "dotted", "double"]} /><F widget={s} onChange={onChange} k="height" lbl="Height (px)" type="number" /></PanelAccordion>)}
      {s.type === "w_spacer" && (<PanelAccordion title="Spacer"><FieldGroup><Label>Height (px)</Label><input type="number" value={s.height || 40} onChange={e => set("height", parseInt(e.target.value))} className="w-full h-8 text-[12px] px-2.5 rounded-lg border border-[#3a3d47] bg-[#2a2d35] text-[#e2e8f0] focus:border-[#6c63ff] focus:outline-none" /></FieldGroup></PanelAccordion>)}
      {s.type === "w_video" && (<PanelAccordion title="Video"><F widget={s} onChange={onChange} k="videoUrl" lbl="Video URL (YouTube / Vimeo / direct file)" /><F widget={s} onChange={onChange} k="width" lbl="Width" placeholder="100%" /><Sel widget={s} onChange={onChange} k="align" lbl="Alignment" opts={["left", "center", "right"]} /></PanelAccordion>)}
      {s.type === "w_hero" && (<PanelAccordion title="Hero"><F widget={s} onChange={onChange} k="headline" lbl="Headline" /><F widget={s} onChange={onChange} k="subhead" lbl="Subhead" /><F widget={s} onChange={onChange} k="ctaLabel" lbl="CTA Label" /><F widget={s} onChange={onChange} k="ctaHref" lbl="CTA URL" placeholder="#" /></PanelAccordion>)}
      {s.type === "w_navbar" && (<PanelAccordion title="Navbar"><F widget={s} onChange={onChange} k="logo" lbl="Logo Name" /><F widget={s} onChange={onChange} k="ctaLabel" lbl="Button Label" /><F widget={s} onChange={onChange} k="ctaHref" lbl="Button URL" placeholder="#" /><TA widget={s} onChange={onChange} k="links" lbl="Nav Links (JSON array)" rows={3} /></PanelAccordion>)}
      {s.type === "w_footer" && (<PanelAccordion title="Footer"><F widget={s} onChange={onChange} k="text" lbl="Copyright Text" /><TA widget={s} onChange={onChange} k="links" lbl="Links (JSON array)" rows={3} /></PanelAccordion>)}
      {["w_features", "w_testimonials", "w_stats", "w_team", "w_faq", "w_timeline"].includes(s.type) && (<PanelAccordion title="Content"><F widget={s} onChange={onChange} k="heading" lbl="Section Heading" /><TA widget={s} onChange={onChange} k="items" lbl="Items (JSON array)" rows={8} /></PanelAccordion>)}
      {s.type === "w_pricing" && (<PanelAccordion title="Pricing"><F widget={s} onChange={onChange} k="heading" lbl="Heading" /><TA widget={s} onChange={onChange} k="plans" lbl="Plans (JSON array)" rows={10} /></PanelAccordion>)}
      {s.type === "w_cta" && (<PanelAccordion title="CTA"><F widget={s} onChange={onChange} k="headline" lbl="Headline" /><F widget={s} onChange={onChange} k="subhead" lbl="Subhead" /><F widget={s} onChange={onChange} k="ctaLabel" lbl="Button Label" /><F widget={s} onChange={onChange} k="ctaHref" lbl="Button URL" placeholder="#" /></PanelAccordion>)}
      {s.type === "w_gallery" && (<PanelAccordion title="Gallery"><F widget={s} onChange={onChange} k="heading" lbl="Heading" /><Sel widget={s} onChange={onChange} k="columns" lbl="Columns" opts={["2", "3", "4", "5", "6"]} /></PanelAccordion>)}
      {s.type === "w_image_split" && (<PanelAccordion title="Image + Text"><F widget={s} onChange={onChange} k="heading" lbl="Heading" /><TA widget={s} onChange={onChange} k="body" lbl="Body Text" rows={3} /><F widget={s} onChange={onChange} k="imageUrl" lbl="Image URL" /><Sel widget={s} onChange={onChange} k="imageSide" lbl="Image Side" opts={["left", "right"]} /></PanelAccordion>)}
      {s.type === "w_video_hero" && (<PanelAccordion title="Video Hero"><F widget={s} onChange={onChange} k="heading" lbl="Heading" /><F widget={s} onChange={onChange} k="videoUrl" lbl="Video Embed URL" /></PanelAccordion>)}
      {s.type === "w_newsletter" && (<PanelAccordion title="Newsletter"><F widget={s} onChange={onChange} k="heading" lbl="Heading" /><F widget={s} onChange={onChange} k="subhead" lbl="Subhead" /><F widget={s} onChange={onChange} k="ctaLabel" lbl="Button Label" /></PanelAccordion>)}
      {s.type === "w_contact" && (<PanelAccordion title="Contact"><F widget={s} onChange={onChange} k="heading" lbl="Heading" /><F widget={s} onChange={onChange} k="address" lbl="Address" /><F widget={s} onChange={onChange} k="email" lbl="Email" /><F widget={s} onChange={onChange} k="phone" lbl="Phone" /></PanelAccordion>)}
      {s.type === "w_form_embed" && (<PanelAccordion title="Form">
        <F widget={s} onChange={onChange} k="heading" lbl="Heading" />
        <FieldGroup><Label>Select Form</Label>
          <select value={s.formId || ""} onChange={e => set("formId", e.target.value)}
            className="w-full h-8 text-[12px] px-2 rounded-lg border border-[#3a3d47] bg-[#2a2d35] text-[#e2e8f0] focus:border-[#6c63ff] focus:outline-none">
            <option value="">— Choose —</option>
            {availableForms.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
        </FieldGroup>
      </PanelAccordion>)}
      {s.type === "w_countdown" && (<PanelAccordion title="Countdown"><F widget={s} onChange={onChange} k="heading" lbl="Heading" /><F widget={s} onChange={onChange} k="targetDate" lbl="Target Date" type="date" /></PanelAccordion>)}
      {s.type === "w_marquee" && (<PanelAccordion title="Marquee"><F widget={s} onChange={onChange} k="text" lbl="Text" /><F widget={s} onChange={onChange} k="speed" lbl="Speed (s)" type="number" /></PanelAccordion>)}
      {s.type === "w_logo_wall" && (<PanelAccordion title="Logos"><F widget={s} onChange={onChange} k="heading" lbl="Heading" /><TA widget={s} onChange={onChange} k="logos" lbl="Logos (JSON array)" rows={4} /></PanelAccordion>)}

      {/* Label override */}
      <PanelAccordion title="Label" defaultOpen={false}>
        <F widget={s} onChange={onChange} k="label" lbl="Custom Element Label" />
      </PanelAccordion>
    </div>
  )
}

// ─── Style panel for widgets ───────────────────────────────────────────────
function WidgetStylePanel({ widget, onChange }: { widget: Widget; onChange: (updated: Widget) => void }) {
  const set = (k: string, v: any) => {
    const patch: any = { [k]: v }
    if (k === "bgColor") patch.bgType = "color"
    else if (k === "bgGradientFrom" || k === "bgGradientTo" || k === "bgGradientDir") patch.bgType = "gradient"
    else if (k === "bgImage" || k === "bgSize" || k === "bgRepeat" || k === "bgPosition") patch.bgType = "image"
    else if (k === "bgVideo" || k === "bgVideoPoster") patch.bgType = "video"
    onChange({ ...widget, ...patch })
  }
  const s = widget

  const resetBackground = () => onChange({
    ...widget,
    bgType: "none",
    bgColor: undefined,
    bgGradientFrom: undefined,
    bgGradientTo: undefined,
    bgGradientDir: undefined,
    bgImage: undefined,
    bgSize: undefined,
    bgRepeat: undefined,
    bgPosition: undefined,
    bgVideo: undefined,
    bgVideoPoster: undefined,
  })

  return (
    <div>
      {/* Typography */}
      {["w_heading", "w_text", "w_button"].includes(s.type) && (
        <PanelAccordion title="Typography" icon={Type}>
          <TypographyControl values={s} onChange={set} />
          {s.type === "w_button" ? (
            <>
              <ColorControl label="Button Background" value={s.customBg || ""} onChange={v => set("customBg", v)} />
              <ColorControl label="Button Text Color" value={s.customColor || ""} onChange={v => set("customColor", v)} />
            </>
          ) : (
            <ColorControl label="Text Color" value={s.color || ""} onChange={v => set("color", v)} />
          )}
        </PanelAccordion>
      )}

      {/* Background */}
      <PanelAccordion title="Background" icon={Palette}>
        <BackgroundControl values={s} onChange={set} onReset={resetBackground} />
      </PanelAccordion>
    </div>
  )
}

// ─── Advanced panel ────────────────────────────────────────────────────────
function WidgetAdvancedPanel({ widget, onChange }: { widget: Widget; onChange: (updated: Widget) => void }) {
  const set = (k: string, v: any) => onChange({ ...widget, [k]: v })
  const s = widget
  return (
    <div>
      <PanelAccordion title="Spacing" icon={Sliders}>
        <SpacingControl label="Padding" values={{ top: s.paddingTop, right: s.paddingRight, bottom: s.paddingBottom, left: s.paddingLeft }} onChange={(side, val) => set(`padding${side.charAt(0).toUpperCase() + side.slice(1)}`, val)} />
        <SpacingControl label="Margin" values={{ top: s.marginTop, right: s.marginRight, bottom: s.marginBottom, left: s.marginLeft }} onChange={(side, val) => set(`margin${side.charAt(0).toUpperCase() + side.slice(1)}`, val)} />
      </PanelAccordion>
      <PanelAccordion title="Border" icon={Square} defaultOpen={false}>
        <BorderControl values={s} onChange={set} />
      </PanelAccordion>
      <PanelAccordion title="Box Shadow" defaultOpen={false}>
        <BoxShadowControl value={s.boxShadow || ""} onChange={v => set("boxShadow", v)} />
      </PanelAccordion>
      <PanelAccordion title="Opacity & Motion" defaultOpen={false}>
        <Slider label="Opacity" value={s.opacity ?? 100} onChange={v => set("opacity", v)} max={100} unit="%" />
        <FieldGroup><Label>Entrance Animation</Label><Select value={s.animation || "none"} onChange={v => set("animation", v)} opts={["none", "fade-in", "slide-up", "slide-down", "zoom-in"]} /></FieldGroup>
      </PanelAccordion>
      <PanelAccordion title="Responsive" icon={Monitor} defaultOpen={false}>
        <ResponsiveToggle hideDesktop={!!s.hideDesktop} hideTablet={!!s.hideTablet} hideMobile={!!s.hideMobile} onChange={(k, v) => set(k, v)} />
      </PanelAccordion>
      <PanelAccordion title="Attributes" icon={Code2} defaultOpen={false}>
        <FieldGroup><Label>CSS ID</Label><Input value={s.cssId || ""} onChange={v => set("cssId", v)} placeholder="my-element" /></FieldGroup>
        <FieldGroup><Label>CSS Classes</Label><Input value={s.cssClass || ""} onChange={v => set("cssClass", v)} placeholder="class-a class-b" /></FieldGroup>
      </PanelAccordion>
      <PanelAccordion title="Custom CSS" icon={Code2} defaultOpen={false}>
        <FieldGroup>
          <textarea rows={5} value={s.customCss || ""} onChange={e => set("customCss", e.target.value)} placeholder="property: value;"
            className="w-full text-[11px] px-2.5 py-2 rounded-lg border border-[#3a3d47] bg-[#2a2d35] text-[#6c63ff] focus:outline-none resize-none font-mono" />
        </FieldGroup>
      </PanelAccordion>
    </div>
  )
}

// ─── Section style panel ──────────────────────────────────────────────────
function SectionStylePanel({ section, onChange }: { section: Section; onChange: (updated: Section) => void }) {
  const set = (k: keyof Section, v: any) => {
    const patch: any = { [k]: v }
    if (k === "bgColor") patch.bgType = "color"
    else if (k === "bgGradientFrom" || k === "bgGradientTo" || k === "bgGradientDir") patch.bgType = "gradient"
    else if (k === "bgImage" || k === "bgSize" || k === "bgRepeat" || k === "bgPosition") patch.bgType = "image"
    else if (k === "bgVideo" || k === "bgVideoPoster") patch.bgType = "video"
    onChange({ ...section, ...patch } as Section)
  }

  const resetBackground = () => onChange({
    ...section,
    bgType: "none",
    bgColor: undefined,
    bgGradientFrom: undefined,
    bgGradientTo: undefined,
    bgGradientDir: undefined,
    bgImage: undefined,
    bgSize: undefined,
    bgRepeat: undefined,
    bgPosition: undefined,
    bgVideo: undefined,
    bgVideoPoster: undefined,
  } as Section)

  return (
    <div>
      {/* Layout */}
      <PanelAccordion title="Layout" icon={Layout}>
        <FieldGroup>
          <Label>Layout Engine</Label>
          <div className="flex bg-[#2a2d35] p-1 rounded-lg gap-1 border border-[#3a3d47]">
            <button onClick={() => set("layoutType", "flex")} className={cn("flex-1 py-1.5 text-[10px] font-bold rounded-md transition-all", (!section.layoutType || section.layoutType === "flex") ? "bg-[#6c63ff] text-white shadow-sm" : "text-[#9ca3af] hover:text-[#e2e8f0]")}>Flexbox</button>
            <button onClick={() => set("layoutType", "grid")} className={cn("flex-1 py-1.5 text-[10px] font-bold rounded-md transition-all", section.layoutType === "grid" ? "bg-[#6c63ff] text-white shadow-sm" : "text-[#9ca3af] hover:text-[#e2e8f0]")}>CSS Grid</button>
          </div>
        </FieldGroup>

        {section.layoutType === "grid" && (
          <Row>
            <div className="flex-1">
              <FieldGroup>
                <Label>Columns</Label>
                <Select value={section.gridCols?.toString() || section.columns.length.toString()} onChange={v => {
                  const numCols = parseInt(v)
                  let newCols = [...section.columns]
                  if (numCols > newCols.length) {
                    for (let i = newCols.length; i < numCols; i++) newCols.push({ id: genId(), width: 100/numCols, widgets: [] })
                  } else if (numCols < newCols.length) {
                    const orphanedWidgets = newCols.slice(numCols).flatMap(c => c.widgets);
                    newCols = newCols.slice(0, numCols);
                    if (newCols.length > 0) newCols[newCols.length - 1].widgets = [...newCols[newCols.length - 1].widgets, ...orphanedWidgets];
                  }
                  onChange({ ...section, gridCols: numCols, columns: newCols } as Section)
                }} opts={[1, 2, 3, 4, 5, 6].map(String)} />
              </FieldGroup>
            </div>
            <div className="flex-1">
              <FieldGroup>
                <Label>Gap (px)</Label>
                <Input type="number" value={section.gridGap ?? 16} onChange={v => set("gridGap", parseInt(v))} />
              </FieldGroup>
            </div>
          </Row>
        )}

        <FieldGroup><Label>Content Width</Label>
          <Select value={section.contentWidth || "boxed"} onChange={v => set("contentWidth", v as any)} opts={[{ value: "boxed", label: "Boxed (max-width)" }, { value: "full", label: "Full Width" }]} />
        </FieldGroup>
        {section.contentWidth === "boxed" && (
          <FieldGroup><Label>Max Width</Label><Input value={section.maxWidth || "1200px"} onChange={v => set("maxWidth", v)} placeholder="1200px" /></FieldGroup>
        )}
        {section.layoutType !== "grid" && (
          <FieldGroup><Label>Vertical Align</Label>
            <Select value={section.verticalAlign || "center"} onChange={v => set("verticalAlign", v as any)} opts={[{ value: "start", label: "Top" }, { value: "center", label: "Middle" }, { value: "end", label: "Bottom" }]} />
          </FieldGroup>
        )}
        <FieldGroup><Label>Min Height</Label><Input value={section.minHeight || ""} onChange={v => set("minHeight", v)} placeholder="auto" /></FieldGroup>
        <FieldGroup>
          <div className="flex items-center justify-between">
            <Label>Reverse Items</Label>
            <button onClick={() => set("reverseColumns", !section.reverseColumns)} className={cn("w-10 h-5 rounded-full transition-colors relative", section.reverseColumns ? "bg-[#6c63ff]" : "bg-[#3a3d47]")}>
              <div className={cn("w-4 h-4 rounded-full bg-white shadow absolute top-0.5 transition-transform", section.reverseColumns ? "translate-x-5" : "translate-x-0.5")} />
            </button>
          </div>
        </FieldGroup>
      </PanelAccordion>

      {/* Background */}
      <PanelAccordion title="Background" icon={Palette}>
        <BackgroundControl values={section as any} onChange={set as any} onReset={resetBackground} />
      </PanelAccordion>
    </div>
  )
}

// ─── Section advanced ─────────────────────────────────────────────────────
function SectionAdvancedPanel({ section, onChange }: { section: Section; onChange: (updated: Section) => void }) {
  const set = (k: keyof Section, v: any) => onChange({ ...section, [k]: v } as Section)
  return (
    <div>
      <PanelAccordion title="Spacing" icon={Sliders}>
        <SpacingControl label="Padding" values={{ top: section.paddingTop, right: section.paddingRight, bottom: section.paddingBottom, left: section.paddingLeft }} onChange={(side, val) => set(`padding${side.charAt(0).toUpperCase() + side.slice(1)}` as keyof Section, val)} />
        <SpacingControl label="Margin" values={{ top: section.marginTop, right: section.marginRight, bottom: section.marginBottom, left: section.marginLeft }} onChange={(side, val) => set(`margin${side.charAt(0).toUpperCase() + side.slice(1)}` as keyof Section, val)} />
      </PanelAccordion>
      <PanelAccordion title="Border & Radius" icon={Square} defaultOpen={false}>
        <BorderControl values={section as any} onChange={set as any} />
      </PanelAccordion>
      <PanelAccordion title="Box Shadow" defaultOpen={false}>
        <BoxShadowControl value={section.boxShadow || ""} onChange={v => set("boxShadow", v)} />
      </PanelAccordion>
      <PanelAccordion title="Responsive" icon={Monitor} defaultOpen={false}>
        <ResponsiveToggle hideDesktop={!!section.hideDesktop} hideTablet={!!section.hideTablet} hideMobile={!!section.hideMobile} onChange={(k, v) => set(k as keyof Section, v)} />
      </PanelAccordion>
      <PanelAccordion title="Motion Effects" icon={ZapIcon} defaultOpen={false}>
        <Slider label="Opacity" value={section.opacity ?? 100} onChange={v => set("opacity", v)} max={100} unit="%" />
        <FieldGroup><Label>Entrance Animation</Label><Select value={(section as any).animation || "none"} onChange={v => set("animation" as keyof Section, v)} opts={["none", "fade-in", "slide-up", "slide-down", "zoom-in"]} /></FieldGroup>
      </PanelAccordion>
      <PanelAccordion title="Attributes" icon={Code2} defaultOpen={false}>
        <FieldGroup><Label>CSS ID</Label><Input value={section.cssId || ""} onChange={v => set("cssId", v)} placeholder="my-section" /></FieldGroup>
        <FieldGroup><Label>CSS Classes</Label><Input value={section.cssClass || ""} onChange={v => set("cssClass", v)} placeholder="class-a class-b" /></FieldGroup>
        <FieldGroup><Label>Z-Index</Label><Input type="number" value={section.zIndex || ""} onChange={v => set("zIndex", v ? parseInt(v) : undefined as any)} placeholder="auto" /></FieldGroup>
      </PanelAccordion>
      <PanelAccordion title="Section Label" defaultOpen={false}>
        <FieldGroup><Label>Label</Label><Input value={section.label || ""} onChange={v => set("label", v)} placeholder="e.g. Hero Section" /></FieldGroup>
      </PanelAccordion>
    </div>
  )
}

// ─── Theme / Page settings ─────────────────────────────────────────────────
function PageSettingsPanel({ theme, onThemeChange }: { theme: Theme; onThemeChange: (t: Theme) => void }) {
  const set = (k: keyof Theme, v: string) => onThemeChange({ ...theme, [k]: v })
  return (
    <div>
      <PanelAccordion title="Global Colors">
        <FieldGroup><Label>Primary Color</Label><ColorPicker value={theme.primaryColor || "#4f46e5"} onChange={v => set("primaryColor", v)} /></FieldGroup>
        <FieldGroup><Label>Background</Label><ColorPicker value={theme.backgroundColor || "#ffffff"} onChange={v => set("backgroundColor", v)} /></FieldGroup>
        <FieldGroup><Label>Text Color</Label><ColorPicker value={theme.textColor || "#111827"} onChange={v => set("textColor", v)} /></FieldGroup>
      </PanelAccordion>
      <PanelAccordion title="Typography">
        <FieldGroup><Label>Font Family</Label>
          <Select value={theme.fontFamily || ""} onChange={v => set("fontFamily", v)} opts={[
            { value: "", label: "Default" }, { value: "'Inter', sans-serif", label: "Inter" },
            { value: "'Outfit', sans-serif", label: "Outfit" }, { value: "'Poppins', sans-serif", label: "Poppins" },
            { value: "'Roboto', sans-serif", label: "Roboto" }, { value: "Georgia, serif", label: "Georgia" },
            { value: "'Space Grotesk', sans-serif", label: "Space Grotesk" },
          ]} />
        </FieldGroup>
      </PanelAccordion>
      <PanelAccordion title="Buttons">
        <FieldGroup><Label>Border Radius</Label>
          <Select value={theme.buttonRadius || "8px"} onChange={v => set("buttonRadius", v)} opts={["0px", "4px", "8px", "12px", "16px", "24px", "9999px"]} />
        </FieldGroup>
      </PanelAccordion>
    </div>
  )
}
function DraggablePaletteItem({ w, onClick }: { w: any, onClick: () => void }) {
  const Icon = w.icon
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: `palette:${w.type}`, data: { fromPalette: true, widgetType: w.type } })

  return (
    <div ref={setNodeRef} {...attributes} {...listeners} onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center gap-2 py-3 px-2 w-full rounded-lg bg-[#2a2d35] border border-[#3a3d47] cursor-grab active:cursor-grabbing hover:border-[#6c63ff]/60 hover:bg-[#32353f] transition-all select-none text-center group min-w-0",
        isDragging && "opacity-40"
      )}>
      <div className={cn("w-9 h-9 rounded-lg bg-gradient-to-br flex items-center justify-center transition-transform group-hover:scale-110 shadow shrink-0", w.color)}>
        <Icon className="w-[18px] h-[18px] text-white" />
      </div>
      <span className="text-[11.5px] font-semibold text-[#c9d1e0] leading-tight group-hover:text-white transition-colors truncate w-full">{w.label}</span>
    </div>
  )
}

// ─── Main component ────────────────────────────────────────────────────────
export default function PageEditor({ initialPage, availableForms }: Props) {
  const { addToast } = useToast()
  const [hydrated, setHydrated] = useState(false)
  useEffect(() => { setHydrated(true) }, [])
  const [pageTitle, setPageTitle] = useState(initialPage?.title || "Untitled Page")
  const [pageSlug] = useState(initialPage?.slug || "")
  const [pageStatus, setPageStatus] = useState<"draft" | "published" | "archived">(initialPage?.status || "draft")
  const [sections, setSections] = useState<Section[]>(() => {
    // Migrate old flat sections to new structure if needed
    const raw = initialPage?.content?.sections || []
    if (raw.length > 0 && raw[0]?.type !== "section") {
      // Convert old widgets to sections
      return raw.map((w: any) => ({
        id: genId(), type: "section" as const, contentWidth: "boxed" as const, verticalAlign: "center" as const,
        columns: [{ id: genId(), width: 100, widgets: [{ id: genId(), ...w }] }]
      }))
    }
    return raw
  })
  const [theme, setTheme] = useState<Theme>(() => initialPage?.content?.theme || {})
  const [selection, setSelection] = useState<Selection>(null)
  const [panelTab, setPanelTab] = useState<PanelTab>("content")
  const [panelMode, setPanelMode] = useState<PanelMode>("widgets")
  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">("desktop")
  const [search, setSearch] = useState("")
  const [saving, setSaving] = useState(false)
  const [editingTitle, setEditingTitle] = useState(false)
  const [leftOpen, setLeftOpen] = useState(true)
  const [rightOpen, setRightOpen] = useState(true)
  const [showSectionPicker, setShowSectionPicker] = useState(false)
  const [insertAfterIdx, setInsertAfterIdx] = useState<number | null>(null)
  const [history, setHistory] = useState<Section[][]>([initialPage?.content?.sections || []])
  const [histIdx, setHistIdx] = useState(0)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Derive selected objects
  const selectedSection = selection ? sections.find(s => s.id === selection.sectionId) ?? null : null
  const selectedColumn = selectedSection && selection?.columnId ? selectedSection.columns.find(c => c.id === selection.columnId) ?? null : null
  const selectedWidget = selectedColumn && selection?.widgetId ? selectedColumn.widgets.find(w => w.id === selection.widgetId) ?? null : null

  const scheduleAutoSave = useCallback((secs: Section[], thm: Theme) => {
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(async () => {
      try { await updatePageContent(initialPage.id, { sections: secs, theme: thm }) }
      catch { /* silent */ }
    }, 2000)
  }, [initialPage.id])

  function pushHistory(secs: Section[]) {
    const next = [...history.slice(0, histIdx + 1), JSON.parse(JSON.stringify(secs))]
    setHistory(next); setHistIdx(next.length - 1)
  }

  function updateSections(secs: Section[], push = true) {
    setSections(secs)
    scheduleAutoSave(secs, theme)
    if (push) pushHistory(secs)
  }

  function undo() {
    if (histIdx > 0) { const prev = history[histIdx - 1]; setHistIdx(histIdx - 1); setSections(prev); scheduleAutoSave(prev, theme) }
  }
  function redo() {
    if (histIdx < history.length - 1) { const next = history[histIdx + 1]; setHistIdx(histIdx + 1); setSections(next); scheduleAutoSave(next, theme) }
  }

  // Section ops
  function addSection(colWidths = [100], afterIdx?: number) {
    const sec = defaultSection(colWidths)
    const next = afterIdx !== undefined
      ? [...sections.slice(0, afterIdx + 1), sec, ...sections.slice(afterIdx + 1)]
      : [...sections, sec]
    updateSections(next)
    setSelection({ sectionId: sec.id })
    setShowSectionPicker(false)
  }

  function updateSection(updated: Section) {
    updateSections(sections.map(s => s.id === updated.id ? updated : s), false)
  }

  function deleteSection(id: string) {
    updateSections(sections.filter(s => s.id !== id))
    if (selection?.sectionId === id) setSelection(null)
  }

  function duplicateSection(id: string) {
    const idx = sections.findIndex(s => s.id === id)
    if (idx === -1) return
    const copy: Section = JSON.parse(JSON.stringify(sections[idx]))
    copy.id = genId(); copy.columns = copy.columns.map(c => ({ ...c, id: genId(), widgets: c.widgets.map(w => ({ ...w, id: genId() })) }))
    updateSections([...sections.slice(0, idx + 1), copy, ...sections.slice(idx + 1)])
  }

  function addColumnToSection(sectionId: string) {
    updateSections(sections.map(s => s.id === sectionId ? {
      ...s,
      columns: [...s.columns, { id: genId(), width: Math.floor(100 / (s.columns.length + 1)), widgets: [] }].map((c, _, arr) => ({ ...c, width: Math.floor(100 / arr.length) }))
    } : s))
  }

  // Widget ops
  function addWidgetToColumn(sectionId: string, columnId: string, widgetType: string) {
    const widget: Widget = { id: genId(), type: widgetType, ...defaultWidget(widgetType) }
    updateSections(sections.map(s => s.id === sectionId ? {
      ...s, columns: s.columns.map(c => c.id === columnId ? { ...c, widgets: [...c.widgets, widget] } : c)
    } : s))
    setSelection({ sectionId, columnId, widgetId: widget.id })
    setPanelTab("content")
    setRightOpen(true)
  }

  function updateWidget(sectionId: string, columnId: string, updated: Widget) {
    setSections(prev => {
      const next = prev.map(s => s.id === sectionId ? {
        ...s, columns: s.columns.map(c => c.id === columnId ? { ...c, widgets: c.widgets.map(w => w.id === updated.id ? updated : w) } : c)
      } : s)
      scheduleAutoSave(next, theme)
      return next
    })
  }

  function deleteWidget(sectionId: string, columnId: string, widgetId: string) {
    const next = sections.map(s => s.id === sectionId ? {
      ...s, columns: s.columns.map(c => c.id === columnId ? { ...c, widgets: c.widgets.filter(w => w.id !== widgetId) } : c)
    } : s)
    updateSections(next)
    if (selection?.widgetId === widgetId) setSelection({ sectionId })
  }

  function duplicateWidget(sectionId: string, columnId: string, widgetId: string) {
    const next = sections.map(s => s.id === sectionId ? {
      ...s, columns: s.columns.map(c => {
        if (c.id !== columnId) return c
        const idx = c.widgets.findIndex(w => w.id === widgetId)
        if (idx === -1) return c
        const copy = { ...c.widgets[idx], id: genId() }
        return { ...c, widgets: [...c.widgets.slice(0, idx + 1), copy, ...c.widgets.slice(idx + 1)] }
      })
    } : s)
    updateSections(next)
  }

  // DnD
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )
  const [activeDragId, setActiveDragId] = useState<UniqueIdentifier | null>(null)
  const [activeDragType, setActiveDragType] = useState<string | null>(null)

  function handleDragStart(e: DragStartEvent) {
    setActiveDragId(e.active.id)
    const data = e.active.data.current
    if (data?.fromPalette) setActiveDragType(data.widgetType)
    else setActiveDragType(null)
  }

  function handleDragEnd(e: DragEndEvent) {
    setActiveDragId(null); setActiveDragType(null)
    const { active, over } = e
    if (!over) return
    const activeData = active.data.current
    const overId = over.id as string

    if (activeData?.fromPalette) {
      // Drop palette item to column
      if (overId.startsWith("col::")) {
        const colId = overId.replace("col::", "").replace("__end", "")
        const sec = sections.find(s => s.columns.some(c => c.id === colId))
        if (sec) addWidgetToColumn(sec.id, colId, activeData.widgetType)
      }
      return
    }

    // Reorder or move widgets between columns
    if (activeData?.fromCanvas && activeData.widgetId) {
      let sourceCol: any = null
      let destCol: any = null
      let sourceSec: any = null
      let destSec: any = null

      // Find source
      for (const s of sections) {
        for (const c of s.columns) {
          if (c.widgets.some(w => w.id === active.id)) {
            sourceSec = s; sourceCol = c; break
          }
        }
      }

      // Find dest
      if (overId.startsWith("col::")) {
        const cId = overId.replace("col::", "").replace("__end", "")
        destSec = sections.find(s => s.columns.some(c => c.id === cId))
        destCol = destSec?.columns.find((c: any) => c.id === cId)
      } else {
        for (const s of sections) {
          for (const c of s.columns) {
            if (c.widgets.some(w => w.id === over.id)) {
              destSec = s; destCol = c; break
            }
          }
        }
      }

      if (sourceCol && destCol) {
        if (sourceCol.id === destCol.id) {
          const oldIdx = sourceCol.widgets.findIndex((w: any) => w.id === active.id)
          const newIdx = destCol.widgets.findIndex((w: any) => w.id === over.id)
          if (oldIdx !== -1 && newIdx !== -1 && oldIdx !== newIdx) {
            updateSections(sections.map(s => s.id === sourceSec.id ? {
              ...s, columns: s.columns.map(c => c.id === sourceCol.id ? { ...c, widgets: arrayMove(c.widgets, oldIdx, newIdx) } : c)
            } : s))
          }
        } else {
          const widgetToMove = sourceCol.widgets.find((w: any) => w.id === active.id)
          let newDestWidgets = [...destCol.widgets]
          
          if (overId.startsWith("col::")) {
            newDestWidgets.push(widgetToMove)
          } else {
            const newIdx = destCol.widgets.findIndex((w: any) => w.id === over.id)
            if (newIdx !== -1) {
              // Add to the spot
              // We'll insert it before the hovered element, assuming it's closestCenter
              // In a more robust implementation we'd check active.rect vs over.rect
              newDestWidgets.splice(newIdx, 0, widgetToMove)
            } else {
              newDestWidgets.push(widgetToMove)
            }
          }

          updateSections(sections.map(s => {
            let newCols = s.columns.map(c => {
              if (c.id === sourceCol.id) return { ...c, widgets: c.widgets.filter((w: any) => w.id !== active.id) }
              if (c.id === destCol.id) return { ...c, widgets: newDestWidgets }
              return c
            })
            return { ...s, columns: newCols }
          }))
        }
      }
      return
    }
  }

  async function handleSave() {
    setSaving(true)
    try {
      await updatePageContent(initialPage.id, { sections, theme })
      addToast({ type: "success", title: "💾 Saved!" })
    } catch { addToast({ type: "error", title: "Save failed" }) }
    finally { setSaving(false) }
  }

  async function togglePublish() {
    const next = pageStatus === "published" ? "draft" : "published"
    try {
      await updatePageStatus(initialPage.id, next)
      setPageStatus(next)
      addToast({ type: "success", title: next === "published" ? "🌐 Published!" : "Moved to Draft" })
    } catch { addToast({ type: "error", title: "Failed" }) }
  }

  async function commitTitle() {
    setEditingTitle(false)
    const res = await updatePageTitle(initialPage.id, pageTitle)
    if (!res.ok) { setPageTitle(initialPage.title) }
  }

  const canvasWidths = { desktop: "100%", tablet: "768px", mobile: "390px" }
  const filteredCatalog = WIDGET_CATALOG.map(cat => ({
    ...cat, widgets: cat.widgets.filter(w => w.label.toLowerCase().includes(search.toLowerCase()) || w.type.includes(search.toLowerCase()))
  })).filter(c => c.widgets.length > 0)
  const activeMeta = activeDragType ? getWidgetMeta(activeDragType) : null

  // Render the interactive editor only after mount — dnd-kit generates
  // counter-based aria ids (aria-describedby / live region) that differ between
  // the server render and client hydration, causing hydration mismatch errors.
  if (!hydrated) {
    return (
      <div className="flex flex-col w-screen h-screen items-center justify-center bg-[#1e2128] text-[#e2e8f0]">
        <div className="text-sm text-[#6b7280] animate-pulse">Loading editor…</div>
      </div>
    )
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="flex flex-col w-screen h-screen overflow-hidden bg-[#1e2128] text-[#e2e8f0]" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>

        {/* ── TOP BAR ────────────────────────────────────────────────────── */}
        <header className="flex items-center h-14 px-4 gap-2 border-b border-[#3a3d47] bg-[#1e2128] shrink-0 z-50">
          {/* Logo + back */}
          <a href="/pages" className="flex items-center gap-1.5 shrink-0">
            <div className="w-7 h-7 rounded-[8px] bg-gradient-to-br from-[#6c63ff] to-[#4f46e5] flex items-center justify-center shadow-lg shadow-[#6c63ff]/30">
              <span className="text-white text-[12px] font-bold">F</span>
            </div>
          </a>
          <a href="/pages" className="flex items-center gap-1 text-[#9ca3af] hover:text-[#e2e8f0] transition-colors text-xs font-medium px-2 py-1.5 rounded-md hover:bg-[#2a2d35]">
            <ArrowLeft size={13} /> Pages
          </a>

          <div className="w-px h-5 bg-[#3a3d47]" />

          {/* Title */}
          {editingTitle ? (
            <input autoFocus value={pageTitle} onChange={e => setPageTitle(e.target.value)}
              onBlur={commitTitle}
              onKeyDown={e => { if (e.key === "Enter") commitTitle(); if (e.key === "Escape") { setEditingTitle(false); setPageTitle(initialPage.title) } }}
              className="text-sm font-semibold border-b-2 border-[#6c63ff] outline-none px-1 bg-transparent w-44 text-[#e2e8f0]" />
          ) : (
            <span onClick={() => setEditingTitle(true)} className="text-sm font-semibold text-[#e2e8f0] cursor-pointer hover:text-[#6c63ff] transition-colors" title="Click to rename">
              {pageTitle}
            </span>
          )}
          <span className={cn("text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0 border",
            pageStatus === "published" ? "bg-[#10b981]/15 text-[#34d399] border-[#10b981]/30" : "bg-[#2a2d35] text-[#9ca3af] border-[#3a3d47]"
          )}>
            {pageStatus === "published" ? "● Live" : "Draft"}
          </span>

          <div className="flex-1" />

          {/* Undo/Redo */}
          <div className="flex gap-0.5">
            <button onClick={undo} disabled={histIdx === 0} className="p-1.5 text-[#9ca3af] hover:text-[#e2e8f0] disabled:opacity-30 rounded-md hover:bg-[#2a2d35] transition-colors"><Undo2 size={14} /></button>
            <button onClick={redo} disabled={histIdx >= history.length - 1} className="p-1.5 text-[#9ca3af] hover:text-[#e2e8f0] disabled:opacity-30 rounded-md hover:bg-[#2a2d35] transition-colors"><Redo2 size={14} /></button>
          </div>
          <div className="w-px h-5 bg-[#3a3d47]" />

          {/* Device */}
          <div className="flex items-center bg-[#2a2d35] rounded-lg p-0.5 gap-0.5">
            {([{ id: "desktop" as const, Icon: Monitor }, { id: "tablet" as const, Icon: Tablet }, { id: "mobile" as const, Icon: Smartphone }]).map(({ id, Icon }) => (
              <button key={id} onClick={() => setDevice(id)} className={cn("p-1.5 rounded-[6px] transition-all", device === id ? "bg-[#1e2128] text-[#6c63ff] shadow-sm" : "text-[#9ca3af] hover:text-[#e2e8f0]")} title={id}>
                <Icon size={13} />
              </button>
            ))}
          </div>
          <div className="w-px h-5 bg-[#3a3d47]" />

          <a href={`/p/${pageSlug}?preview=1`} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium text-[#9ca3af] hover:text-[#e2e8f0] border border-[#3a3d47] rounded-lg transition-all hover:bg-[#2a2d35]">
            <Eye size={13} /> Preview
          </a>
          <button onClick={handleSave} disabled={saving} className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold text-[#e2e8f0] bg-[#2a2d35] border border-[#3a3d47] rounded-lg hover:bg-[#3a3d47] transition-all disabled:opacity-60">
            <Save size={13} /> {saving ? "Saving…" : "Save"}
          </button>
          <button onClick={togglePublish} className={cn("flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold rounded-lg transition-all",
            pageStatus === "published" ? "bg-[#f59e0b]/15 text-[#fbbf24] hover:bg-[#f59e0b]/25 border border-[#f59e0b]/30" : "bg-[#6c63ff] text-white hover:bg-[#6c63ff]/90 shadow-sm"
          )}>
            <Globe size={13} /> {pageStatus === "published" ? "Unpublish" : "Publish"}
          </button>
          <div className="w-px h-5 bg-[#3a3d47]" />
          <button onClick={() => setLeftOpen(p => !p)} className={cn("p-1.5 rounded-md transition-colors", leftOpen ? "text-[#6c63ff]" : "text-[#9ca3af] hover:text-[#e2e8f0]")}><PanelLeftOpen size={15} /></button>
          <button onClick={() => setRightOpen(p => !p)} className={cn("p-1.5 rounded-md transition-colors", rightOpen ? "text-[#6c63ff]" : "text-[#9ca3af] hover:text-[#e2e8f0]")}><PanelRightOpen size={15} /></button>
        </header>

        {/* ── THREE-PANEL LAYOUT ─────────────────────────────────────────── */}
        <div className="flex flex-1 overflow-hidden">

          {/* ── LEFT PANEL ─────────────────────────────────────────────── */}
          {leftOpen && (
            <aside className="w-[270px] bg-[#1e2128] border-r border-[#3a3d47] flex flex-col shrink-0 overflow-hidden">
              {/* Mode tabs */}
              <div className="flex border-b border-[#3a3d47] shrink-0">
                {([{ id: "widgets" as const, icon: Grid, label: "Widgets" }, { id: "layers" as const, icon: Layers, label: "Layers" }]).map(({ id, icon: Icon, label }) => (
                  <button key={id} onClick={() => setPanelMode(id)} className={cn("flex-1 flex items-center justify-center gap-1.5 py-3 text-[11px] font-semibold uppercase tracking-widest transition-colors",
                    panelMode === id ? "text-[#6c63ff] border-b-2 border-[#6c63ff]" : "text-[#6b7280] hover:text-[#9ca3af]"
                  )}>
                    <Icon className="w-3.5 h-3.5" />{label}
                  </button>
                ))}
              </div>

              {panelMode === "widgets" && (
                <>
                  <div className="p-2.5 border-b border-[#3a3d47]">
                    <div className="flex items-center gap-2 h-9 px-3 bg-[#2a2d35] rounded-lg border border-[#3a3d47] focus-within:border-[#6c63ff]/60 transition-colors">
                      <Search size={12} className="text-[#6b7280] shrink-0" />
                      <input type="text" placeholder="Search widgets…" value={search} onChange={e => setSearch(e.target.value)}
                        className="flex-1 text-[12px] bg-transparent outline-none text-[#e2e8f0] placeholder-[#6b7280]" />
                      {search && <button onClick={() => setSearch("")} className="text-[#6b7280] hover:text-[#e2e8f0]"><X size={10} /></button>}
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto">
                    {filteredCatalog.map(cat => (
                      <div key={cat.category} className="border-b border-[#3a3d47]">
                        <div className="px-3 pt-2.5 pb-1 text-[10px] font-bold text-[#6b7280] uppercase tracking-[0.18em]">{cat.category}</div>
                        <div className="grid grid-cols-2 gap-2 p-2">
                          {cat.widgets.map(w => (
                            <DraggablePaletteItem
                              key={w.type}
                              w={w}
                              onClick={() => {
                                if (selection?.sectionId) {
                                  const sec = sections.find(s => s.id === selection.sectionId);
                                  if (sec) {
                                    addWidgetToColumn(sec.id, sec.columns[0].id, w.type);
                                    return;
                                  }
                                }
                                const sec = defaultSection();
                                const widget: Widget = { id: genId(), type: w.type, ...defaultWidget(w.type) };
                                sec.columns[0].widgets.push(widget);
                                updateSections([...sections, sec]);
                                setSelection({ sectionId: sec.id, columnId: sec.columns[0].id, widgetId: widget.id });
                                setPanelTab("content");
                                setRightOpen(true);
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                    {filteredCatalog.length === 0 && (
                      <div className="text-center py-12 text-[#9ca3af]"><Search className="w-8 h-8 mx-auto mb-2 opacity-30" /><p className="text-xs">No widgets found</p></div>
                    )}
                  </div>
                </>
              )}

              {panelMode === "layers" && (
                <div className="flex-1 overflow-y-auto p-2">
                  <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#9ca3af] px-1.5 mb-2">Page Structure</p>
                  {sections.length === 0 && (
                    <div className="text-center py-10 text-[#9ca3af]"><Layers className="w-8 h-8 mx-auto mb-2 opacity-30" /><p className="text-xs">No sections yet</p></div>
                  )}
                  {sections.map((s, i) => (
                    <div key={s.id} className="mb-1">
                      <div
                        onClick={() => { setSelection({ sectionId: s.id }); setRightOpen(true); setPanelMode("widgets") }}
                        className={cn("flex items-center gap-2 px-2 py-1.5 rounded-md text-[10px] font-semibold cursor-pointer transition-all",
                          selection?.sectionId === s.id && !selection?.widgetId ? "bg-[#6c63ff]/20 text-white border border-[#6c63ff]/40" : "text-[#e2e8f0] hover:bg-[#2a2d35]"
                        )}
                      >
                        <Layout className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                        <span className="flex-1 truncate">{s.label || `Section ${i + 1}`}</span>
                        <span className="text-[8px] text-[#9ca3af]">{s.columns.length} col{s.columns.length !== 1 ? "s" : ""}</span>
                      </div>
                      {/* Columns & widgets */}
                      <div className="ml-4 space-y-0.5 mt-0.5">
                        {s.columns.map((col, ci) => (
                          <div key={col.id}>
                            <div className="text-[9px] text-[#9ca3af] px-2 py-0.5">Column {ci + 1} ({col.width}%)</div>
                            {col.widgets.map(w => {
                              const meta = getWidgetMeta(w.type)
                              const Icon = meta?.icon || LayoutTemplate
                              return (
                                <div key={w.id}
                                  onClick={(e) => { e.stopPropagation(); setSelection({ sectionId: s.id, columnId: col.id, widgetId: w.id }); setRightOpen(true); setPanelTab("content"); setPanelMode("widgets") }}
                                  className={cn("flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] cursor-pointer transition-all ml-2",
                                    selection?.widgetId === w.id ? "bg-[#6c63ff]/20 text-white border border-[#6c63ff]/40" : "text-[#9ca3af] hover:bg-[#2a2d35]"
                                  )}>
                                  <Icon className="w-3 h-3 shrink-0" />
                                  <span className="truncate">{w.label || meta?.label || w.type}</span>
                                </div>
                              )
                            })}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Footer */}
              <div className="px-3 py-2 border-t border-[#3a3d47] flex items-center justify-between">
                <span className="text-[9px] text-[#9ca3af]">{sections.length} section{sections.length !== 1 ? "s" : ""}</span>
                <button onClick={() => { setSelection(null); setRightOpen(true) }} className="text-[9px] text-[#6c63ff] hover:underline">Page Settings</button>
              </div>
            </aside>
          )}

          {/* ── CANVAS ─────────────────────────────────────────────────── */}
          <main
            className="flex-1 overflow-y-auto flex flex-col items-center bg-[#15171c] py-6 gap-0 page-editor-canvas"
            onClick={() => setSelection(null)}
          >
            <div
              className="shadow-2xl overflow-visible transition-all duration-300 min-h-[80vh] relative"
              style={{
                width: canvasWidths[device], maxWidth: "100%",
                borderRadius: device !== "desktop" ? "20px" : "4px",
                boxShadow: "0 8px 64px rgba(0,0,0,0.15), 0 0 0 1px rgba(0,0,0,0.05)",
                backgroundColor: theme.backgroundColor || "#ffffff",
                color: theme.textColor || "#111827",
                fontFamily: theme.fontFamily || undefined,
                "--ff-primary": theme.primaryColor || "#4f46e5",
                "--ff-bg": theme.backgroundColor || "#ffffff",
                "--ff-text": theme.textColor || "#111827",
                "--ff-btn-radius": theme.buttonRadius || "8px",
              } as React.CSSProperties}
              onClick={e => e.stopPropagation()}
            >
              {sections.length === 0 ? (
                <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-12">
                  <div className="bg-[#1e2128] border border-[#3a3d47] rounded-2xl px-10 py-12 flex flex-col items-center shadow-xl">
                  <div className="w-20 h-20 rounded-3xl bg-[#2a2d35] border border-[#3a3d47] flex items-center justify-center mb-5">
                    <Columns className="w-10 h-10 text-[#6c63ff]/70" />
                  </div>
                  <h3 className="text-lg font-bold text-[#e2e8f0] mb-2">Start Building Your Page</h3>
                  <p className="text-sm text-[#6b7280] mb-6 max-w-xs">Add sections to create your layout, then drag widgets into columns.</p>
                  <button
                    onClick={() => { setShowSectionPicker(true); setInsertAfterIdx(null) }}
                    className="flex items-center gap-2 px-6 py-3 bg-[#6c63ff] text-white rounded-xl font-semibold text-sm hover:bg-[#6c63ff]/90 transition-colors shadow-lg shadow-[#6c63ff]/25"
                  >
                    <Plus size={16} /> Add First Section
                  </button>
                  </div>
                </div>
              ) : (
                sections.map((section, idx) => (
                  <div key={section.id}>
                    {/* Insert section bar */}
                    <div className="group/addbar h-4 flex items-center justify-center relative hover:z-10">
                      <div className="absolute inset-x-0 h-0.5 bg-transparent group-hover/addbar:bg-[#6c63ff]/40 transition-colors" />
                      <button
                        onClick={(e) => { e.stopPropagation(); setInsertAfterIdx(idx - 1); setShowSectionPicker(true) }}
                        className="relative z-10 w-6 h-6 rounded-full bg-[#6c63ff] text-white flex items-center justify-center opacity-0 group-hover/addbar:opacity-100 hover:scale-110 transition-all shadow-lg shadow-[#6c63ff]/30"
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <SectionCanvas
                      section={section}
                      selection={selection}
                      device={device}
                      onSelectSection={() => { setSelection({ sectionId: section.id }); setRightOpen(true); setPanelTab("content") }}
                      onSelectWidget={(sId, cId, wId) => { setSelection({ sectionId: sId, columnId: cId, widgetId: wId }); setRightOpen(true); setPanelTab("content") }}
                      onAddColumn={() => addColumnToSection(section.id)}
                      onDuplicateSection={() => duplicateSection(section.id)}
                      onDeleteSection={() => deleteSection(section.id)}
                      onDuplicateWidget={(cId, wId) => duplicateWidget(section.id, cId, wId)}
                      onDeleteWidget={(cId, wId) => deleteWidget(section.id, cId, wId)}
                      onDropWidgetToColumn={(cId, wType) => addWidgetToColumn(section.id, cId, wType)}
                    />
                  </div>
                ))
              )}

              {/* Add section button at bottom */}
              {sections.length > 0 && (
                <div className="flex justify-center py-4 group/addbar relative">
                  <div className="absolute inset-x-0 top-0 h-0.5 bg-transparent group-hover/addbar:bg-[#6c63ff]/40 transition-colors" />
                  <button
                    onClick={() => { setInsertAfterIdx(sections.length - 1); setShowSectionPicker(true) }}
                    className="flex items-center gap-2 px-5 py-2.5 bg-transparent border-2 border-dashed border-[#3a3d47] text-[#9ca3af] rounded-xl text-sm font-medium hover:border-[#6c63ff]/60 hover:text-[#6c63ff] hover:bg-[#6c63ff]/10 transition-all"
                  >
                    <Plus size={16} /> Add Section
                  </button>
                </div>
              )}
            </div>

            {/* Device label */}
            <div className="mt-3 text-[10px] text-[#9ca3af] font-mono">
              {device === "desktop" ? "Desktop" : device === "tablet" ? "Tablet · 768px" : "Mobile · 390px"}
            </div>
          </main>

          {/* ── RIGHT PANEL ────────────────────────────────────────────── */}
          {rightOpen && (
            <aside className="w-[280px] bg-[#1e2128] border-l border-[#3a3d47] flex flex-col shrink-0 overflow-hidden">
              {selectedWidget && selectedSection && selectedColumn ? (
                <>
                  {/* Widget header */}
                  <div className="px-3 py-2.5 border-b border-[#3a3d47] bg-[#2a2d35] shrink-0">
                    <div className="flex items-center gap-2">
                      {(() => {
                        const meta = getWidgetMeta(selectedWidget.type); const Icon = meta?.icon || LayoutTemplate; return (
                          <>
                            <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center shrink-0", meta?.color || "bg-[#6c63ff]")}><Icon className="w-3.5 h-3.5 text-white" /></div>
                            <div className="flex-1 min-w-0">
                              <p className="text-[11px] font-bold text-[#e2e8f0] truncate">{selectedWidget.label || meta?.label || selectedWidget.type}</p>
                              <p className="text-[9px] text-[#9ca3af]">{selectedWidget.type}</p>
                            </div>
                          </>
                        )
                      })()}
                      <div className="flex gap-0.5">
                        <button onClick={() => duplicateWidget(selectedSection.id, selectedColumn.id, selectedWidget.id)} className="p-1 text-[#9ca3af] hover:text-[#6c63ff] transition-colors rounded-md hover:bg-[#1e2128]" title="Duplicate"><Copy size={12} /></button>
                        <button onClick={() => deleteWidget(selectedSection.id, selectedColumn.id, selectedWidget.id)} className="p-1 text-[#9ca3af] hover:text-red-400 transition-colors rounded-md hover:bg-red-500/15" title="Delete"><Trash2 size={12} /></button>
                      </div>
                    </div>
                  </div>

                  {/* Content/Style/Advanced tabs */}
                  <div className="flex border-b border-[#3a3d47] shrink-0">
                    {([{ id: "content" as PanelTab, label: "Content", icon: AlignLeft }, { id: "style" as PanelTab, label: "Style", icon: Palette }, { id: "advanced" as PanelTab, label: "Advanced", icon: Wrench }]).map(({ id, label, icon: Icon }) => (
                      <button key={id} onClick={() => setPanelTab(id)} className={cn("flex-1 flex flex-col items-center gap-0.5 py-2 text-[9px] font-bold uppercase tracking-wider transition-colors",
                        panelTab === id ? "text-[#6c63ff] border-b-2 border-[#6c63ff]" : "text-[#9ca3af] hover:text-[#e2e8f0] hover:bg-[#2a2d35]"
                      )}>
                        <Icon className="w-3.5 h-3.5" />{label}
                      </button>
                    ))}
                  </div>

                  <div className="flex-1 overflow-y-auto">
                    {panelTab === "content" && (
                      <WidgetContentPanel widget={selectedWidget} onChange={w => updateWidget(selectedSection.id, selectedColumn.id, w)} availableForms={availableForms} />
                    )}
                    {panelTab === "style" && (
                      <WidgetStylePanel widget={selectedWidget} onChange={w => updateWidget(selectedSection.id, selectedColumn.id, w)} />
                    )}
                    {panelTab === "advanced" && (
                      <WidgetAdvancedPanel widget={selectedWidget} onChange={w => updateWidget(selectedSection.id, selectedColumn.id, w)} />
                    )}
                  </div>
                </>
              ) : selectedSection && selectedColumn ? (
                <>
                  {/* Column header */}
                  <div className="px-3 py-2.5 border-b border-[#3a3d47] bg-[#2a2d35] shrink-0">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center shrink-0"><Columns className="w-3.5 h-3.5 text-white" /></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-bold text-[#e2e8f0]">Column</p>
                        <p className="text-[9px] text-[#9ca3af]">{selectedColumn.width}% width</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto pb-20">
                    <PanelAccordion title="Background" icon={Palette}>
                      <FieldGroup><Label>Color</Label><ColorPicker value={selectedColumn.bgColor || ""} onChange={v => {
                        const updated = { ...selectedSection, columns: selectedSection.columns.map(c => c.id === selectedColumn.id ? { ...c, bgColor: v } : c) }
                        updateSection(updated)
                      }} /></FieldGroup>
                    </PanelAccordion>

                    <PanelAccordion title="Spacing" icon={Sliders}>
                      <SpacingBox label="Padding" values={{ top: selectedColumn.paddingTop, right: selectedColumn.paddingRight, bottom: selectedColumn.paddingBottom, left: selectedColumn.paddingLeft }}
                        onChange={(side, val) => {
                          const key = `padding${side.charAt(0).toUpperCase() + side.slice(1)}` as keyof typeof selectedColumn
                          const updated = { ...selectedSection, columns: selectedSection.columns.map(c => c.id === selectedColumn.id ? { ...c, [key]: val } : c) }
                          updateSection(updated)
                        }} />
                    </PanelAccordion>

                    <PanelAccordion title="Border & Radius" icon={Square} defaultOpen={false}>
                      <FieldGroup><Label>Border Radius</Label><Input value={selectedColumn.borderRadius || ""} onChange={v => {
                        const updated = { ...selectedSection, columns: selectedSection.columns.map(c => c.id === selectedColumn.id ? { ...c, borderRadius: v } : c) }
                        updateSection(updated)
                      }} placeholder="e.g. 8px" /></FieldGroup>
                      <Row>
                        <div className="flex-1"><Label>Width</Label><Input value={selectedColumn.borderWidth || ""} onChange={v => {
                          const updated = { ...selectedSection, columns: selectedSection.columns.map(c => c.id === selectedColumn.id ? { ...c, borderWidth: v } : c) }
                          updateSection(updated)
                        }} placeholder="1px" /></div>
                        <div className="flex-1"><Label>Color</Label><ColorPicker value={selectedColumn.borderColor || ""} onChange={v => {
                          const updated = { ...selectedSection, columns: selectedSection.columns.map(c => c.id === selectedColumn.id ? { ...c, borderColor: v } : c) }
                          updateSection(updated)
                        }} /></div>
                      </Row>
                    </PanelAccordion>
                  </div>
                </>
              ) : selectedSection ? (
                <>
                  {/* Section header */}
                  <div className="px-3 py-2.5 border-b border-[#3a3d47] bg-[#2a2d35] shrink-0">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-slate-500 to-gray-600 flex items-center justify-center shrink-0"><Layout className="w-3.5 h-3.5 text-white" /></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-bold text-[#e2e8f0]">{selectedSection.label || "Section"}</p>
                        <p className="text-[9px] text-[#9ca3af]">{selectedSection.columns.length} column{selectedSection.columns.length !== 1 ? "s" : ""}</p>
                      </div>
                      <div className="flex gap-0.5">
                        <button onClick={() => duplicateSection(selectedSection.id)} className="p-1 text-[#9ca3af] hover:text-[#6c63ff] transition-colors rounded-md hover:bg-[#1e2128]"><Copy size={12} /></button>
                        <button onClick={() => deleteSection(selectedSection.id)} className="p-1 text-[#9ca3af] hover:text-red-400 transition-colors rounded-md hover:bg-red-500/15"><Trash2 size={12} /></button>
                      </div>
                    </div>

                    {/* Column width editor */}
                    <div className="mt-2">
                      <p className="text-[9px] font-bold text-[#9ca3af] uppercase tracking-wider mb-1.5">Columns ({selectedSection.columns.length})</p>
                      <div className="flex gap-1 items-center">
                        {selectedSection.columns.map((col, i) => (
                          <div key={col.id} className="flex-1 flex flex-col items-center gap-0.5">
                            <input type="number" value={col.width} min={10} max={90}
                              onChange={e => {
                                const v = parseInt(e.target.value) || 0
                                const updated = { ...selectedSection, columns: selectedSection.columns.map((c, ci) => ci === i ? { ...c, width: v } : c) }
                                updateSection(updated)
                              }}
                              className="w-full h-6 text-[10px] text-center bg-[#2a2d35] border border-[#3a3d47] rounded-[6px] text-[#e2e8f0] focus:border-[#6c63ff] focus:outline-none" />
                            <span className="text-[8px] text-[#9ca3af]">%</span>
                          </div>
                        ))}
                        <button onClick={() => addColumnToSection(selectedSection.id)} className="p-1 text-[#9ca3af] hover:text-[#6c63ff] transition-colors rounded-md hover:bg-[#1e2128] border border-dashed border-[#3a3d47]" title="Add column"><Plus size={11} /></button>
                      </div>
                      {/* Preset column layouts */}
                      <div className="flex gap-1 mt-2 flex-wrap">
                        {SECTION_PRESETS.map(p => (
                          <button key={p.label} onClick={() => {
                            const newCols = p.cols.map((w, i) => {
                              const existing = selectedSection.columns[i];
                              return {
                                ...(existing || { id: genId(), widgets: [] }),
                                width: w
                              };
                            });
                            
                            // If shrinking column count, migrate orphaned widgets to the last column
                            if (selectedSection.columns.length > p.cols.length && newCols.length > 0) {
                              const orphanedWidgets = selectedSection.columns.slice(p.cols.length).flatMap(c => c.widgets);
                              newCols[newCols.length - 1].widgets = [...newCols[newCols.length - 1].widgets, ...orphanedWidgets];
                            }
                            
                            const updated: Section = { ...selectedSection, columns: newCols }
                            updateSection(updated)
                          }}
                            className="px-2 py-1 text-[9px] bg-[#2a2d35] border border-[#3a3d47] rounded hover:border-[#6c63ff]/60 hover:text-[#6c63ff] transition-colors font-mono" title={p.label}>
                            {p.icon}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex border-b border-[#3a3d47] shrink-0">
                    {([{ id: "content" as PanelTab, label: "Layout", icon: Layout }, { id: "style" as PanelTab, label: "Style", icon: Palette }, { id: "advanced" as PanelTab, label: "Advanced", icon: Wrench }]).map(({ id, label, icon: Icon }) => (
                      <button key={id} onClick={() => setPanelTab(id)} className={cn("flex-1 flex flex-col items-center gap-0.5 py-2 text-[9px] font-bold uppercase tracking-wider transition-colors",
                        panelTab === id ? "text-[#6c63ff] border-b-2 border-[#6c63ff]" : "text-[#9ca3af] hover:text-[#e2e8f0] hover:bg-[#2a2d35]"
                      )}>
                        <Icon className="w-3.5 h-3.5" />{label}
                      </button>
                    ))}
                  </div>
                  <div className="flex-1 overflow-y-auto">
                    {panelTab === "content" && <SectionStylePanel section={selectedSection} onChange={updateSection} />}
                    {panelTab === "style" && <SectionStylePanel section={selectedSection} onChange={updateSection} />}
                    {panelTab === "advanced" && <SectionAdvancedPanel section={selectedSection} onChange={updateSection} />}
                  </div>
                </>
              ) : (
                <>
                  {/* Page settings */}
                  <div className="px-3 py-2.5 border-b border-[#3a3d47] bg-[#2a2d35] shrink-0">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center"><Settings className="w-3.5 h-3.5 text-white" /></div>
                      <div>
                        <p className="text-[11px] font-bold text-[#e2e8f0]">Page Settings</p>
                        <p className="text-[9px] text-[#9ca3af]">Global theme</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto"><PageSettingsPanel theme={theme} onThemeChange={t => { setTheme(t); scheduleAutoSave(sections, t) }} /></div>
                </>
              )}
            </aside>
          )}
        </div>
      </div>

      {/* ── SECTION PICKER MODAL ────────────────────────────────────────── */}
      {showSectionPicker && (
        <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={() => setShowSectionPicker(false)}>
          <div className="bg-[#1e2128] rounded-2xl shadow-2xl border border-[#3a3d47] w-[480px] overflow-hidden animate-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#3a3d47] bg-[#2a2d35]/40">
              <div>
                <h3 className="text-sm font-bold text-[#e2e8f0]">Choose Section Layout</h3>
                <p className="text-[11px] text-[#9ca3af] mt-0.5">Select how many columns this section will have</p>
              </div>
              <button onClick={() => setShowSectionPicker(false)} className="p-1.5 text-[#9ca3af] hover:text-[#e2e8f0] rounded-md hover:bg-[#2a2d35] transition-colors"><X size={16} /></button>
            </div>
            <div className="p-5 grid grid-cols-4 gap-3">
              {SECTION_PRESETS.map(p => (
                <button key={p.label} onClick={() => addSection(p.cols, insertAfterIdx ?? undefined)}
                  className="flex flex-col items-center gap-2 p-3 rounded-xl border-2 border-[#3a3d47] hover:border-[#6c63ff] hover:bg-[#6c63ff]/10 transition-all group">
                  <div className="flex gap-0.5 items-end h-8 w-full justify-center">
                    {p.cols.map((w, i) => (
                      <div key={i} className="bg-[#2a2d35] group-hover:bg-[#6c63ff]/40 rounded-[2px] transition-colors" style={{ width: `${w / 5}px`, height: "100%" }} />
                    ))}
                  </div>
                  <span className="text-[9px] font-medium text-[#9ca3af] group-hover:text-[#6c63ff] transition-colors">{p.label}</span>
                </button>
              ))}
            </div>
            <div className="px-5 pb-5 text-center">
              <p className="text-[11px] text-[#9ca3af] bg-[#2a2d35]/50 py-1.5 px-3 rounded-md inline-block">You can adjust column widths after adding the section</p>
            </div>
          </div>
        </div>
      )}

      {/* DragOverlay */}
      <DragOverlay>
        {activeDragType && activeMeta && (
          <div className={cn("flex items-center gap-2 px-3 py-2 rounded-xl shadow-2xl text-white text-xs font-bold", activeMeta.color || "bg-[#6c63ff]")}>
            <activeMeta.icon className="w-4 h-4" />
            {activeMeta.label}
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}
