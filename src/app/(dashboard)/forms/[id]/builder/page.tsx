"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { getFormSchema, saveFormSchema, publishForm, unpublishForm } from "@/actions/forms"
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
  pointerWithin,
  useDraggable,
  useDroppable,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import {
  Type, AlignLeft, Mail, Phone, ChevronDown, Circle, CheckSquare, Hash,
  Calendar, Clock, Link2, Upload, EyeOff, Minus, Heading, Pilcrow,
  GripVertical, Trash2, Eye, Save, ArrowLeft, Rocket, Loader2, Code,
  Copy, Check, ExternalLink, MousePointerClick, LayoutTemplate, Layers,
  Star, Sliders, PenLine, Palette, Lock, Grid3X3, MapPin, User,
  Image, Video, Space, FileCode, Calculator, Search, Globe, Flag,
  Plus, ChevronLeft, ChevronRight, Settings, Zap, Paintbrush,
  GitBranch, AlignJustify, CheckCircle2, ToggleLeft, List, BarChart3, CreditCard,
  Undo2, Redo2, Smartphone, Monitor, Tablet,
} from "lucide-react"
import { cn } from "@/lib/utils"

// ─── Country & State data ─────────────────────────────────────────────────────

const COUNTRIES = [
  "Afghanistan","Albania","Algeria","Andorra","Angola","Argentina","Armenia","Australia",
  "Austria","Azerbaijan","Bahamas","Bahrain","Bangladesh","Belarus","Belgium","Belize",
  "Benin","Bhutan","Bolivia","Bosnia and Herzegovina","Botswana","Brazil","Brunei",
  "Bulgaria","Burkina Faso","Burundi","Cambodia","Cameroon","Canada","Chile","China",
  "Colombia","Congo","Costa Rica","Croatia","Cuba","Cyprus","Czech Republic","Denmark",
  "Ecuador","Egypt","El Salvador","Estonia","Ethiopia","Finland","France","Georgia",
  "Germany","Ghana","Greece","Guatemala","Honduras","Hungary","Iceland","India",
  "Indonesia","Iran","Iraq","Ireland","Israel","Italy","Jamaica","Japan","Jordan",
  "Kazakhstan","Kenya","Kosovo","Kuwait","Kyrgyzstan","Latvia","Lebanon","Libya",
  "Lithuania","Luxembourg","Madagascar","Malaysia","Mali","Malta","Mexico","Moldova",
  "Mongolia","Montenegro","Morocco","Mozambique","Myanmar","Nepal","Netherlands",
  "New Zealand","Nicaragua","Nigeria","North Korea","Norway","Oman","Pakistan",
  "Palestine","Panama","Paraguay","Peru","Philippines","Poland","Portugal","Qatar",
  "Romania","Russia","Rwanda","Saudi Arabia","Senegal","Serbia","Singapore","Slovakia",
  "Slovenia","Somalia","South Africa","South Korea","Spain","Sri Lanka","Sudan",
  "Sweden","Switzerland","Syria","Taiwan","Tajikistan","Tanzania","Thailand","Tunisia",
  "Turkey","Turkmenistan","Uganda","Ukraine","United Arab Emirates","United Kingdom",
  "United States","Uruguay","Uzbekistan","Venezuela","Vietnam","Yemen","Zambia","Zimbabwe",
]

const US_STATES = [
  "Alabama","Alaska","Arizona","Arkansas","California","Colorado","Connecticut",
  "Delaware","Florida","Georgia","Hawaii","Idaho","Illinois","Indiana","Iowa",
  "Kansas","Kentucky","Louisiana","Maine","Maryland","Massachusetts","Michigan",
  "Minnesota","Mississippi","Missouri","Montana","Nebraska","Nevada","New Hampshire",
  "New Jersey","New Mexico","New York","North Carolina","North Dakota","Ohio",
  "Oklahoma","Oregon","Pennsylvania","Rhode Island","South Carolina","South Dakota",
  "Tennessee","Texas","Utah","Vermont","Virginia","Washington","West Virginia",
  "Wisconsin","Wyoming",
]

// ─── Field type definitions ───────────────────────────────────────────────────

const FIELD_TYPES = [
  // Basic
  { type: "text",         label: "Text",           icon: Type,          category: "basic",     color: "text-blue-500",    bg: "bg-blue-50" },
  { type: "textarea",     label: "Textarea",       icon: AlignLeft,     category: "basic",     color: "text-purple-500",  bg: "bg-purple-50" },
  { type: "email",        label: "Email",          icon: Mail,          category: "basic",     color: "text-red-500",     bg: "bg-red-50" },
  { type: "phone",        label: "Phone",          icon: Phone,         category: "basic",     color: "text-green-500",   bg: "bg-green-50" },
  { type: "dropdown",     label: "Dropdown",       icon: ChevronDown,   category: "basic",     color: "text-orange-500",  bg: "bg-orange-50" },
  { type: "radio",        label: "Radio",          icon: Circle,        category: "basic",     color: "text-pink-500",    bg: "bg-pink-50" },
  { type: "checkbox",     label: "Checkbox",       icon: CheckSquare,   category: "basic",     color: "text-teal-500",    bg: "bg-teal-50" },
  { type: "name",         label: "Full Name",      icon: User,          category: "basic",     color: "text-sky-500",     bg: "bg-sky-50" },
  // Advanced Input
  { type: "number",       label: "Number",         icon: Hash,          category: "advanced",  color: "text-indigo-500",  bg: "bg-indigo-50" },
  { type: "date",         label: "Date",           icon: Calendar,      category: "advanced",  color: "text-blue-600",    bg: "bg-blue-50" },
  { type: "time",         label: "Time",           icon: Clock,         category: "advanced",  color: "text-violet-500",  bg: "bg-violet-50" },
  { type: "url",          label: "URL",            icon: Link2,         category: "advanced",  color: "text-cyan-500",    bg: "bg-cyan-50" },
  { type: "file",         label: "File Upload",    icon: Upload,        category: "advanced",  color: "text-amber-500",   bg: "bg-amber-50" },
  { type: "hidden",       label: "Hidden",         icon: EyeOff,        category: "advanced",  color: "text-gray-500",    bg: "bg-gray-100" },
  { type: "rating",       label: "Star Rating",    icon: Star,          category: "advanced",  color: "text-yellow-500",  bg: "bg-yellow-50" },
  { type: "slider",       label: "Slider",         icon: Sliders,       category: "advanced",  color: "text-emerald-500", bg: "bg-emerald-50" },
  { type: "signature",    label: "Signature",      icon: PenLine,       category: "advanced",  color: "text-slate-600",   bg: "bg-slate-100" },
  { type: "color",        label: "Color Picker",   icon: Palette,       category: "advanced",  color: "text-fuchsia-500", bg: "bg-fuchsia-50" },
  { type: "address",      label: "Address",        icon: MapPin,        category: "advanced",  color: "text-orange-600",  bg: "bg-orange-50" },
  // Selection
  { type: "multi_select", label: "Multi Select",   icon: CheckCircle2,  category: "selection", color: "text-teal-600",    bg: "bg-teal-50" },
  { type: "image_choice", label: "Image Choice",   icon: Image,         category: "selection", color: "text-blue-500",    bg: "bg-blue-50" },
  { type: "button_group", label: "Button Group",   icon: ToggleLeft,    category: "selection", color: "text-indigo-500",  bg: "bg-indigo-50" },
  { type: "country",      label: "Country",        icon: Globe,         category: "selection", color: "text-green-600",   bg: "bg-green-50" },
  { type: "state",        label: "State / Province", icon: Flag,        category: "selection", color: "text-cyan-600",    bg: "bg-cyan-50" },
  // Layout
  { type: "divider",      label: "Divider",        icon: Minus,         category: "layout",    color: "text-slate-400",   bg: "bg-slate-50" },
  { type: "heading",      label: "Heading",        icon: Heading,       category: "layout",    color: "text-slate-600",   bg: "bg-slate-50" },
  { type: "paragraph",    label: "Paragraph",      icon: Pilcrow,       category: "layout",    color: "text-slate-500",   bg: "bg-slate-50" },
  { type: "image",        label: "Image Embed",    icon: Image,         category: "layout",    color: "text-violet-500",  bg: "bg-violet-50" },
  { type: "video",        label: "Video Embed",    icon: Video,         category: "layout",    color: "text-red-500",     bg: "bg-red-50" },
  { type: "spacer",       label: "Spacer",         icon: Space,         category: "layout",    color: "text-gray-400",    bg: "bg-gray-50" },
  { type: "html",         label: "HTML Block",     icon: FileCode,      category: "layout",    color: "text-orange-500",  bg: "bg-orange-50" },
  // Smart
  { type: "calculated",   label: "Calculated",     icon: Calculator,    category: "smart",     color: "text-emerald-600", bg: "bg-emerald-50" },
  { type: "payment",      label: "Payment",        icon: CreditCard,    category: "smart",     color: "text-rose-600",    bg: "bg-rose-50" },
]

const CATEGORIES = [
  { id: "basic",     label: "Basic",     count: FIELD_TYPES.filter(f => f.category === "basic").length },
  { id: "advanced",  label: "Advanced",  count: FIELD_TYPES.filter(f => f.category === "advanced").length },
  { id: "selection", label: "Selection", count: FIELD_TYPES.filter(f => f.category === "selection").length },
  { id: "layout",    label: "Layout",    count: FIELD_TYPES.filter(f => f.category === "layout").length },
  { id: "smart",     label: "Smart",     count: FIELD_TYPES.filter(f => f.category === "smart").length },
]

// ─── TypeScript Interfaces ────────────────────────────────────────────────────

interface FieldCondition {
  fieldId: string
  operator: "equals" | "not_equals" | "contains" | "is_empty" | "is_not_empty"
  value: string
}

interface FieldStyle {
  cssClass?: string
  borderRadius?: string
  backgroundColor?: string
  borderColor?: string
  textColor?: string
  padding?: string
  fontSize?: string
  boxShadow?: string
  hideLabel?: boolean
}

interface FormField {
  id: string
  type: string
  label: string
  placeholder?: string
  required: boolean
  helpText?: string
  width: "full" | "half"
  options?: string[]
  step: number
  conditions?: FieldCondition[]
  style?: FieldStyle
  min?: number
  max?: number
  stepSize?: number
  otpLength?: number
  imageUrl?: string
  videoUrl?: string
  htmlContent?: string
  formula?: string
  paymentGateway?: "stripe" | "razorpay"
  paymentCurrency?: string
  paymentAmount?: number
  defaultValue?: string
  showEye?: boolean
  starCount?: number
}

interface FormTheme {
  mode: "light" | "dark" | "custom"
  primaryColor: string
  fontFamily: "Inter" | "Roboto" | "Poppins" | "System"
  backgroundColor?: string
  labelColor?: string
  labelSize?: string
  inputBorder?: string
  inputShadow?: boolean
  customCss?: string
}

interface FormNotifications {
  ccEmails: string
  replyTo: string
}

interface FormLimits {
  maxSubmissions: number | ""
  windowStart: string
  windowEnd: string
}

interface FormSettingsShape {
  successMessage: string
  redirectUrl: string
  buttonText: string
  buttonColor?: string
  buttonRadius?: number
  width?: string
  spacing?: string
  captcha?: boolean
  honeypot?: boolean
  allowedDomains?: string
  theme?: FormTheme
  notifications?: FormNotifications
  limits?: FormLimits
  progressPosition?: string
  layout?: "standard" | "conversational"
}

const DEFAULT_FIELDS: FormField[] = [
  { id: "field_name",    type: "text",     label: "Full Name",     placeholder: "Enter your name",  required: true,  width: "full", step: 1 },
  { id: "field_email",   type: "email",    label: "Email Address", placeholder: "you@example.com",  required: true,  width: "full", step: 1 },
  { id: "field_message", type: "textarea", label: "Message",       placeholder: "How can we help?", required: false, width: "full", step: 1 },
]

// ─── Helper: section label ────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10.5px] font-semibold uppercase tracking-widest text-muted-foreground mb-2 mt-1">
      {children}
    </p>
  )
}

// ─── Helper: toggle switch ────────────────────────────────────────────────────

function Toggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className={cn(
        "w-9 h-5 rounded-full transition-colors relative shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong",
        checked ? "bg-primary" : "bg-border-line"
      )}
    >
      <div className={cn(
        "w-3.5 h-3.5 rounded-full bg-white shadow absolute top-[3px] transition-transform",
        checked ? "translate-x-[18px]" : "translate-x-[3px]"
      )} />
    </button>
  )
}

// ─── Helper: field canvas preview ────────────────────────────────────────────

function FieldPreview({ field }: { field: FormField }) {
  const [rating, setRating] = useState(0)
  const [showPw, setShowPw] = useState(false)

  if (field.type === "divider") {
    return (
      <div className="flex items-center gap-3 py-1">
        <div className="flex-1 border-t border-dashed border-border" />
        <span className="text-[11px] text-muted-foreground uppercase tracking-widest">divider</span>
        <div className="flex-1 border-t border-dashed border-border" />
      </div>
    )
  }
  if (field.type === "heading") return <h3 className="text-[17px] font-semibold text-foreground">{field.label || "Heading"}</h3>
  if (field.type === "paragraph") return <p className="text-[13px] text-muted-foreground leading-relaxed">{field.label || "Paragraph text."}</p>
  if (field.type === "spacer") return <div style={{ height: `${field.min || 24}px` }} className="w-full bg-border-soft/30 rounded border border-dashed border-border flex items-center justify-center"><span className="text-[10px] text-muted-foreground">Spacer {field.min || 24}px</span></div>
  if (field.type === "html") return <div className="text-[12px] text-muted-foreground bg-background border border-dashed border-border rounded p-2 font-mono whitespace-pre-wrap break-all">{field.htmlContent ? field.htmlContent.substring(0, 80) + (field.htmlContent.length > 80 ? "…" : "") : "<html content>"}</div>
  if (field.type === "image") return field.imageUrl ? <img src={field.imageUrl} alt={field.label} className="max-w-full rounded-[8px] border border-border max-h-40 object-contain" /> : <div className="border-2 border-dashed border-border rounded-[8px] p-5 text-center bg-background"><Image className="w-6 h-6 mx-auto text-muted-foreground mb-1" /><p className="text-[12px] text-muted-foreground">Image URL not set</p></div>
  if (field.type === "video") return field.videoUrl ? <div className="aspect-video rounded-[8px] border border-border bg-black/80 flex items-center justify-center"><Video className="w-8 h-8 text-primary-foreground/60" /></div> : <div className="border-2 border-dashed border-border rounded-[8px] p-5 text-center bg-background"><Video className="w-6 h-6 mx-auto text-muted-foreground mb-1" /><p className="text-[12px] text-muted-foreground">Video URL not set</p></div>

  return (
    <>
      <label className="text-[13px] font-medium text-foreground mb-2 block pointer-events-none">
        {field.label}
        {field.required && <span className="text-danger ml-0.5">*</span>}
      </label>
      {field.type === "textarea" && <Textarea placeholder={field.placeholder} readOnly className="pointer-events-none bg-background resize-none" rows={3} />}
      {field.type === "checkbox" && (
        <div className="flex items-center gap-2.5 pointer-events-none">
          <div className="w-4 h-4 rounded-[4px] border-2 border-border bg-background" />
          <span className="text-[13px] text-muted-foreground">{field.placeholder || "Check this option"}</span>
        </div>
      )}
      {field.type === "dropdown" && (
        <div className="flex h-9 w-full rounded-[8px] border border-border bg-background px-3 items-center text-[13px] text-muted-foreground pointer-events-none">
          <span className="flex-1">{field.placeholder || "Select an option"}</span>
          <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
        </div>
      )}
      {field.type === "radio" && (
        <div className="space-y-2 pointer-events-none">
          {(field.options?.length ? field.options : ["Option 1", "Option 2"]).map((opt) => (
            <div key={opt} className="flex items-center gap-2.5">
              <div className="w-4 h-4 rounded-full border-2 border-border bg-background" />
              <span className="text-[13px] text-muted-foreground">{opt}</span>
            </div>
          ))}
        </div>
      )}
      {field.type === "file" && (
        <div className="border-2 border-dashed border-border rounded-[8px] p-5 text-center bg-background pointer-events-none">
          <Upload className="w-5 h-5 mx-auto text-muted-foreground mb-1.5" />
          <p className="text-[12px] text-muted-foreground">Click or drag file to upload</p>
        </div>
      )}
      {field.type === "rating" && (
        <div className="flex gap-1 pointer-events-none">
          {Array.from({ length: field.starCount || 5 }).map((_, i) => (
            <Star key={i} className={cn("w-6 h-6", i < rating ? "text-yellow-400 fill-yellow-400" : "text-border-line")} />
          ))}
        </div>
      )}
      {field.type === "slider" && (
        <div className="pointer-events-none space-y-1">
          <input type="range" min={field.min ?? 0} max={field.max ?? 100} step={field.stepSize ?? 1} defaultValue={field.min ?? 0} className="w-full accent-accent" readOnly />
          <div className="flex justify-between text-[11px] text-muted-foreground">
            <span>{field.min ?? 0}</span><span>{field.max ?? 100}</span>
          </div>
        </div>
      )}
      {field.type === "signature" && (
        <div className="border-2 border-dashed border-border rounded-[8px] p-6 text-center bg-background pointer-events-none">
          <PenLine className="w-5 h-5 mx-auto text-muted-foreground mb-1" />
          <p className="text-[12px] text-muted-foreground">Signature pad</p>
        </div>
      )}
      {field.type === "color" && (
        <div className="flex items-center gap-2.5 pointer-events-none">
          <div className="w-9 h-9 rounded-[7px] border border-border bg-gradient-to-br from-red-400 via-green-400 to-blue-400" />
          <Input value="#000000" readOnly className="pointer-events-none bg-background w-32 font-mono text-[12px]" />
        </div>
      )}
      {field.type === "password" && (
        <div className="relative pointer-events-none">
          <Input type={showPw ? "text" : "password"} placeholder={field.placeholder || "••••••••"} readOnly className="pointer-events-none bg-background pr-10" />
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground"><Eye className="w-4 h-4" /></div>
        </div>
      )}
      {field.type === "otp" && (
        <div className="flex gap-2 pointer-events-none">
          {Array.from({ length: field.otpLength || 6 }).map((_, i) => (
            <div key={i} className="w-10 h-10 rounded-[8px] border-2 border-border bg-background flex items-center justify-center text-[16px] font-bold text-muted-foreground">·</div>
          ))}
        </div>
      )}
      {field.type === "address" && (
        <div className="space-y-2 pointer-events-none">
          <Input placeholder="Street address" readOnly className="pointer-events-none bg-background" />
          <div className="grid grid-cols-2 gap-2">
            <Input placeholder="City" readOnly className="pointer-events-none bg-background" />
            <Input placeholder="State" readOnly className="pointer-events-none bg-background" />
          </div>
          <Input placeholder="ZIP / Postal code" readOnly className="pointer-events-none bg-background" />
        </div>
      )}
      {field.type === "name" && (
        <div className="grid grid-cols-2 gap-2 pointer-events-none">
          <Input placeholder="First name" readOnly className="pointer-events-none bg-background" />
          <Input placeholder="Last name" readOnly className="pointer-events-none bg-background" />
        </div>
      )}
      {field.type === "multi_select" && (
        <div className="space-y-2 pointer-events-none">
          {(field.options?.length ? field.options : ["Option 1", "Option 2"]).map((opt) => (
            <div key={opt} className="flex items-center gap-2.5">
              <div className="w-4 h-4 rounded-[4px] border-2 border-border bg-background" />
              <span className="text-[13px] text-muted-foreground">{opt}</span>
            </div>
          ))}
        </div>
      )}
      {field.type === "image_choice" && (
        <div className="grid grid-cols-2 gap-2 pointer-events-none">
          {(field.options?.length ? field.options : ["Option 1", "Option 2"]).map((opt) => (
            <div key={opt} className="border-2 border-border rounded-[8px] p-3 text-center bg-background">
              <div className="w-full h-12 bg-border-soft rounded-[6px] mb-2 flex items-center justify-center"><Image className="w-4 h-4 text-muted-foreground" /></div>
              <span className="text-[12px] text-muted-foreground">{opt}</span>
            </div>
          ))}
        </div>
      )}
      {field.type === "button_group" && (
        <div className="flex flex-wrap gap-2 pointer-events-none">
          {(field.options?.length ? field.options : ["Option 1", "Option 2"]).map((opt) => (
            <div key={opt} className="px-4 py-2 rounded-full border-2 border-border bg-background text-[13px] text-muted-foreground">{opt}</div>
          ))}
        </div>
      )}
      {field.type === "country" && (
        <div className="flex h-9 w-full rounded-[8px] border border-border bg-background px-3 items-center text-[13px] text-muted-foreground pointer-events-none">
          <Globe className="w-3.5 h-3.5 mr-2 shrink-0" />
          <span className="flex-1">Select country</span>
          <ChevronDown className="w-3.5 h-3.5" />
        </div>
      )}
      {field.type === "state" && (
        <div className="flex h-9 w-full rounded-[8px] border border-border bg-background px-3 items-center text-[13px] text-muted-foreground pointer-events-none">
          <Flag className="w-3.5 h-3.5 mr-2 shrink-0" />
          <span className="flex-1">Select state / province</span>
          <ChevronDown className="w-3.5 h-3.5" />
        </div>
      )}
      {field.type === "calculated" && (
        <div className="h-9 rounded-[8px] border border-dashed border-primary/40 bg-accent-soft/20 px-3 flex items-center pointer-events-none">
          <Calculator className="w-3.5 h-3.5 text-primary mr-2" />
          <span className="text-[13px] text-primary">{field.formula || "= formula…"}</span>
        </div>
      )}
      {field.type === "payment" && (
        <div className="flex flex-col gap-3 pointer-events-none border border-border bg-background p-4 rounded-[8px]">
          <div className="flex justify-between items-center">
            <span className="text-[14px] font-medium text-foreground">Total to pay</span>
            <span className="text-[18px] font-bold text-foreground">
              {field.paymentCurrency === "INR" ? "₹" : field.paymentCurrency === "EUR" ? "€" : field.paymentCurrency === "GBP" ? "£" : "$"}{field.paymentAmount || 10}
            </span>
          </div>
          <Button className="w-full gap-2 pointer-events-none bg-primary text-primary-foreground">
            <CreditCard className="w-4 h-4" />
            Pay with {field.paymentGateway === "razorpay" ? "Razorpay" : "Stripe"}
          </Button>
        </div>
      )}
      {!["textarea","checkbox","dropdown","radio","file","rating","slider","signature","color",
         "address","name","multi_select","image_choice","button_group",
         "country","state","calculated","payment"].includes(field.type) && (
        <Input
          placeholder={field.placeholder}
          readOnly
          className="pointer-events-none bg-background"
          type={field.type === "email" ? "email" : field.type === "number" ? "number" : field.type === "date" ? "date" : field.type === "time" ? "time" : "text"}
        />
      )}
      {field.helpText && <p className="text-[12px] text-muted-foreground mt-1.5 pointer-events-none">{field.helpText}</p>}
    </>
  )
}

// ─── Sortable Field Component ─────────────────────────────────────────────────

function SortableField({
  field,
  isSelected,
  onSelect,
  onInsertAfter,
  onRemove,
  onDuplicate,
  currentStep,
}: {
  field: FormField
  isSelected: boolean
  onSelect: () => void
  onInsertAfter?: () => void
  onRemove?: () => void
  onDuplicate?: () => void
  currentStep: number
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: field.id })
  const [hovered, setHovered] = useState(false)

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.35 : 1,
  }

  const ft = FIELD_TYPES.find(f => f.type === field.type)

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(field.width === "half" ? "col-span-1" : "col-span-2")}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        onClick={onSelect}
        className={cn(
          "group relative rounded-[10px] pl-8 pr-4 py-4 transition-all cursor-pointer border",
          isSelected
            ? "border-primary ring-2 ring-primary/20 bg-muted/20 border-l-[3px] border-l-primary"
            : "border-transparent hover:border-border hover:bg-border/40",
          isDragging && "shadow-lg z-50 ring-2 ring-primary/30 bg-background"
        )}
      >
        {/* Drag handle */}
        <div
          {...attributes}
          {...listeners}
          className="absolute left-1 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-border-soft rounded-[4px] cursor-grab active:cursor-grabbing"
        >
          <GripVertical className="w-3.5 h-3.5 text-muted-foreground" />
        </div>

        {/* Field type pill on hover */}
        {hovered && !isSelected && ft && (
          <div className="absolute top-2 right-[68px] px-1.5 py-0.5 rounded-full bg-background border border-border text-[10px] text-muted-foreground font-medium shadow-sm pointer-events-none z-10">
            {ft.label}
          </div>
        )}

        {/* Duplicate button */}
        {(isSelected || hovered) && onDuplicate && (
          <button
            onClick={(e) => { e.stopPropagation(); onDuplicate() }}
            className="absolute top-2 right-9 p-1 rounded-[5px] text-muted-foreground hover:text-primary hover:bg-accent-soft transition-colors z-10"
            title="Duplicate field"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Remove button */}
        {(isSelected || hovered) && onRemove && (
          <button
            onClick={(e) => { e.stopPropagation(); onRemove() }}
            className="absolute top-2 right-2 p-1 rounded-[5px] text-muted-foreground hover:text-danger hover:bg-danger-soft transition-colors z-10"
            title="Remove field"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}

        <FieldPreview field={field} />
      </div>

      {/* Insert between fields button */}
      {hovered && onInsertAfter && (
        <div className="flex justify-center py-1 relative z-20">
          <button
            onClick={(e) => { e.stopPropagation(); onInsertAfter() }}
            className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary text-primary-foreground text-[10px] font-medium shadow hover:bg-primary/90 transition-colors"
            style={{ opacity: hovered ? 1 : 0 }}
          >
            <Plus className="w-2.5 h-2.5" /> Insert
          </button>
        </div>
      )}
    </div>
  )
}

// ─── useHistory hook ──────────────────────────────────────────────────────────
function useHistory<T>(initial: T) {
  const [past, setPast] = useState<T[]>([])
  const [present, setPresent] = useState<T>(initial)
  const [future, setFuture] = useState<T[]>([])
  const set = useCallback((next: T | ((prev: T) => T)) => {
    setPresent(prev => {
      const resolved = typeof next === "function" ? (next as (p: T) => T)(prev) : next
      setPast(p => [...p.slice(-49), prev])
      setFuture([])
      return resolved
    })
  }, [])
  const undo = useCallback(() => {
    setPast(p => {
      if (p.length === 0) return p
      const last = p[p.length - 1]
      setFuture(f => [present, ...f])
      setPresent(last)
      return p.slice(0, -1)
    })
  }, [present])
  const redo = useCallback(() => {
    setFuture(f => {
      if (f.length === 0) return f
      const next = f[0]
      setPast(p => [...p, present])
      setPresent(next)
      return f.slice(1)
    })
  }, [present])
  const reset = useCallback((val: T) => { setPast([]); setPresent(val); setFuture([]) }, [])
  return { value: present, set, undo, redo, reset, canUndo: past.length > 0, canRedo: future.length > 0 }
}

// ─── Dark helper components (Elementor style) ────────────────────────────────
function ESection({ children }: { children: React.ReactNode }) {
  return <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#6b7280] mb-2 mt-0.5">{children}</p>
}
function ELabel({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] font-medium text-[#9ca3af] mb-1">{children}</p>
}
function EDivider() { return <div className="border-t border-[#2a2d35] my-3" /> }
function EInput({ value, onChange, placeholder, type = "text", className = "", ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { value?: string | number }) {
  return <input type={type} value={value} onChange={onChange} placeholder={placeholder} {...rest}
    className={cn("w-full h-8 px-3 rounded-lg bg-[#2a2d35] border border-[#3a3d47] text-[12px] text-[#e2e8f0] placeholder:text-[#4b5563] focus:outline-none focus:border-[#6c63ff]/60 transition-all", className)} />
}
function ETextarea({ value, onChange, placeholder, rows = 3, className = "" }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { value?: string }) {
  return <textarea value={value} onChange={onChange} placeholder={placeholder} rows={rows}
    className={cn("w-full px-3 py-2 rounded-lg bg-[#2a2d35] border border-[#3a3d47] text-[12px] text-[#e2e8f0] placeholder:text-[#4b5563] focus:outline-none focus:border-[#6c63ff]/60 transition-all resize-none", className)} />
}
function ESelect({ value, onChange, children, className = "" }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select value={value} onChange={onChange}
    className={cn("w-full h-8 px-3 rounded-lg bg-[#2a2d35] border border-[#3a3d47] text-[12px] text-[#e2e8f0] focus:outline-none focus:border-[#6c63ff]/60 transition-all", className)}>
    {children}
  </select>
}
function EToggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={onChange}
      className={cn("w-9 h-5 rounded-full transition-colors relative shrink-0", checked ? "bg-[#6c63ff]" : "bg-[#3a3d47]")}>
      <div className={cn("w-3.5 h-3.5 rounded-full bg-white shadow absolute top-[3px] transition-transform", checked ? "translate-x-[18px]" : "translate-x-[3px]")} />
    </button>
  )
}

// ─── CanvasDropZone ───────────────────────────────────────────────────────────
function CanvasDropZone({ children, active }: { children: React.ReactNode; active: boolean }) {
  const { setNodeRef } = useDroppable({ id: "canvas-drop-zone" })
  return <div ref={setNodeRef} className={cn("w-full transition-all", active && "ring-2 ring-[#6c63ff]/30 rounded-2xl")}>{children}</div>
}

// ─── DraggablePaletteItem — compact 2-col grid card ─────────────────────────
function DraggablePaletteItem({ ft, onAdd }: { ft: typeof FIELD_TYPES[number]; onAdd: () => void }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: `palette::${ft.type}`, data: { type: ft.type } })
  const grads: Record<string, string> = {
    basic: "from-blue-500 to-blue-700", advanced: "from-violet-500 to-violet-700",
    selection: "from-teal-500 to-teal-700", layout: "from-slate-500 to-slate-700", smart: "from-rose-500 to-rose-700",
  }
  return (
    <div ref={setNodeRef} {...attributes} {...listeners} onClick={onAdd}
      className={cn(
        "flex flex-col items-center justify-center gap-2 py-3 px-2 w-full rounded-lg bg-[#2a2d35] border border-[#3a3d47] cursor-grab active:cursor-grabbing hover:border-[#6c63ff]/60 hover:bg-[#32353f] transition-all select-none text-center group min-w-0",
        isDragging && "opacity-30"
      )}>
      <div className={cn("w-9 h-9 rounded-lg bg-gradient-to-br flex items-center justify-center shadow shrink-0", grads[ft.category] || "from-zinc-500 to-zinc-700")}>
        <ft.icon className="w-[18px] h-[18px] text-white" />
      </div>
      <span className="text-[11.5px] font-semibold text-[#c9d1e0] group-hover:text-white leading-tight truncate w-full">{ft.label}</span>
    </div>
  )
}

// ─── Main Builder Page ────────────────────────────────────────────────────────

export default function FormBuilderPage() {
  const params = useParams()
  const formId = params.id as string
  const router = useRouter()
  const { addToast } = useToast()

  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [status, setStatus] = useState<"draft" | "published" | "archived">("draft")
  const [formName, setFormName] = useState("Untitled Form")
  const [formSlug, setFormSlug] = useState("")

  // History-backed fields
  const historyA = useHistory<FormField[]>(DEFAULT_FIELDS)
  const historyB = useHistory<FormField[]>([])
  const fieldsA = historyA.value
  const fieldsB = historyB.value
  const setFieldsA = historyA.set
  const setFieldsB = historyB.set

  const [abTestEnabled, setAbTestEnabled] = useState(false)
  const [activeVariant, setActiveVariant] = useState<"A" | "B">("A")
  const [tenantPlan, setTenantPlan] = useState<string>("free")

  const fields = activeVariant === "A" ? fieldsA : fieldsB
  const setFields = activeVariant === "A" ? setFieldsA : setFieldsB
  const history = activeVariant === "A" ? historyA : historyB

  const [settings, setSettings] = useState<FormSettingsShape>({
    successMessage: "Thank you! Your submission has been received.",
    redirectUrl: "",
    buttonText: "Submit",
    buttonColor: "#2F5DF2",
    captcha: false,
    honeypot: true,
    theme: { mode: "light", primaryColor: "#2F5DF2", fontFamily: "Inter" },
    notifications: { ccEmails: "", replyTo: "" },
    limits: { maxSubmissions: "", windowStart: "", windowEnd: "" },
  })

  const [selectedField, setSelectedField] = useState<string | null>(null)
  const [paletteTab, setPaletteTab] = useState("basic")
  const [rightTab, setRightTab] = useState<"field" | "logic" | "style" | "form" | "theme" | "notifications" | "limits">("field")
  const [formSettingsTab, setFormSettingsTab] = useState<"general" | "theme" | "spam" | "notifications" | "limits">("general")
  const [isSaving, setIsSaving] = useState(false)
  const [isPublishing, setIsPublishing] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [embedOpen, setEmbedOpen] = useState(false)
  const [embedMode, setEmbedMode] = useState<"script" | "direct" | "element">("script")
  const [embedCopied, setEmbedCopied] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [previewCountry, setPreviewCountry] = useState("")
  const [insertAfterIndex, setInsertAfterIndex] = useState<number | null>(null)
  const [leftPanelWidth, setLeftPanelWidth] = useState(260)
  const [rightPanelWidth, setRightPanelWidth] = useState(288)

  // New state
  const [previewWidth, setPreviewWidth] = useState<"desktop"|"tablet"|"mobile">("desktop")
  const [activeDragType, setActiveDragType] = useState<string | null>(null)
  const [leftTab, setLeftTab] = useState<"fields"|"layers">("fields")
  const [paletteSearch, setPaletteSearch] = useState("")
  const [autoSaving, setAutoSaving] = useState(false)
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const fieldsARef = useRef(fieldsA)
  const fieldsBRef = useRef(fieldsB)
  const settingsRef = useRef(settings)
  const formNameRef = useRef(formName)
  const abTestRef = useRef(abTestEnabled)

  // Keep refs in sync
  useEffect(() => { fieldsARef.current = fieldsA }, [fieldsA])
  useEffect(() => { fieldsBRef.current = fieldsB }, [fieldsB])
  useEffect(() => { settingsRef.current = settings }, [settings])
  useEffect(() => { formNameRef.current = formName }, [formName])
  useEffect(() => { abTestRef.current = abTestEnabled }, [abTestEnabled])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  // Total steps
  const totalSteps = Math.max(1, ...fields.map(f => f.step || 1))
  const stepFields = fields.filter(f => (f.step || 1) === currentStep)

  useEffect(() => {
    let cancelled = false
    getFormSchema(formId)
      .then((form: any) => {
        if (cancelled) return
        setFormName(form.name)
        setFormSlug(form.slug)
        setStatus(form.status)
        const loadedFields = (Array.isArray(form.fields) && form.fields.length > 0)
          ? form.fields.map((f: any) => ({ step: 1, ...f }))
          : DEFAULT_FIELDS
        historyA.reset(loadedFields)

        const loadedFieldsB = (Array.isArray(form.fieldsB) && form.fieldsB.length > 0)
          ? form.fieldsB.map((f: any) => ({ step: 1, ...f }))
          : DEFAULT_FIELDS
        historyB.reset(loadedFieldsB)

        setAbTestEnabled(form.abTestEnabled || false)
        if (form.tenant?.plan) setTenantPlan(form.tenant.plan)
        setSelectedField(loadedFields[0]?.id || null)
        const s = (form.settings as any) || {}
        setSettings({
          successMessage: s.successMessage || "Thank you! Your submission has been received.",
          redirectUrl: s.redirectUrl || "",
          buttonText: s.buttonText || "Submit",
          buttonColor: s.buttonColor || "#2F5DF2",
          captcha: s.captcha ?? false,
          honeypot: s.honeypot ?? true,
          theme: s.theme || { mode: "light", primaryColor: "#2F5DF2", fontFamily: "Inter" },
          notifications: s.notifications || { ccEmails: "", replyTo: "" },
          limits: s.limits || { maxSubmissions: "", windowStart: "", windowEnd: "" },
          allowedDomains: s.allowedDomains || "",
        })
      })
      .catch(() => { if (!cancelled) setNotFound(true) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formId])

  // Keyboard shortcut handler (Ctrl+Z, Ctrl+Y, Delete)
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable) return
      if ((e.ctrlKey||e.metaKey) && e.key === "z" && !e.shiftKey) { e.preventDefault(); history.undo() }
      if ((e.ctrlKey||e.metaKey) && (e.key==="y"||(e.key==="z"&&e.shiftKey))) { e.preventDefault(); history.redo() }
      if ((e.key==="Delete"||e.key==="Backspace") && selectedField) removeField(selectedField)
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history, selectedField])

  const triggerAutoSave = useCallback(() => {
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current)
    autoSaveTimer.current = setTimeout(async () => {
      try {
        setAutoSaving(true)
        await saveFormSchema(formId, fieldsARef.current, settingsRef.current, formNameRef.current, fieldsBRef.current, abTestRef.current)
      } catch { } finally { setAutoSaving(false) }
    }, 2000)
  }, [formId])

  const selected = fields.find(f => f.id === selectedField)

  const addField = (type: string, afterIndex?: number) => {
    const ft = FIELD_TYPES.find(f => f.type === type)
    const newField: FormField = {
      id: `field_${Date.now()}`,
      type,
      label: ft?.category === "layout" ? ft.label : `New ${ft?.label}`,
      placeholder: "",
      required: false,
      width: "full",
      options: ["radio","dropdown","multi_select","image_choice","button_group"].includes(type) ? ["Option 1", "Option 2"] : undefined,
      step: currentStep,
      conditions: [],
      style: {},
      min: type === "slider" ? 0 : type === "spacer" ? 24 : undefined,
      max: type === "slider" ? 100 : undefined,
      stepSize: type === "slider" ? 1 : undefined,
      otpLength: type === "otp" ? 6 : undefined,
      starCount: type === "rating" ? 5 : undefined,
      paymentAmount: type === "payment" ? 10 : undefined,
      paymentCurrency: type === "payment" ? "INR" : undefined,
      paymentGateway: type === "payment" ? "razorpay" : undefined,
    }
    if (afterIndex !== undefined) {
      const globalIndex = fields.indexOf(fields.filter(f => (f.step || 1) === currentStep)[afterIndex])
      const newFields = [...fields]
      newFields.splice(globalIndex + 1, 0, newField)
      setFields(newFields)
    } else {
      setFields([...fields, newField])
    }
    setSelectedField(newField.id)
    setRightTab("field")
    setInsertAfterIndex(null)
    triggerAutoSave()
  }

  const updateField = (id: string, updates: Partial<FormField>) => {
    setFields(fields.map(f => f.id === id ? { ...f, ...updates } : f))
    triggerAutoSave()
  }

  const removeField = (id: string) => {
    setFields(fields.filter(f => f.id !== id))
    if (selectedField === id) setSelectedField(null)
    triggerAutoSave()
  }

  const duplicateField = (id: string) => {
    const idx = fields.findIndex(f => f.id === id)
    if (idx === -1) return
    const clone = { ...fields[idx], id: `field_${Date.now()}`, label: `${fields[idx].label} (Copy)` }
    setFields(prev => { const a = [...prev]; a.splice(idx+1,0,clone); return a })
    setSelectedField(clone.id)
    triggerAutoSave()
  }

  const handleDragStart = (event: DragStartEvent) => {
    const id = String(event.active.id)
    if (id.startsWith("palette::")) setActiveDragType(id.replace("palette::",""))
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    const activeId = String(active.id)
    if (activeId.startsWith("palette::")) {
      const type = activeId.replace("palette::","")
      if (over) {
        const overId = String(over.id)
        if (overId === "canvas-drop-zone" || fields.some(f => f.id === overId)) {
          const insertAt = stepFields.findIndex(f => f.id === overId)
          addField(type, insertAt >= 0 ? insertAt : undefined)
        } else {
          addField(type)
        }
      }
      setActiveDragType(null)
      return
    }
    if (over && active.id !== over.id) {
      setFields(items => {
        const oi = items.findIndex(i => i.id === active.id)
        const ni = items.findIndex(i => i.id === over.id)
        return arrayMove(items, oi, ni)
      })
    }
    setActiveDragType(null)
    triggerAutoSave()
  }

  const addStep = () => {
    const newStep = totalSteps + 1
    setCurrentStep(newStep)
  }

  const persist = async () => {
    await saveFormSchema(formId, fieldsARef.current, settingsRef.current, formNameRef.current, fieldsBRef.current, abTestRef.current)
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await persist()
      addToast({ type: "success", title: "Draft saved", description: "Your changes have been saved." })
    } catch {
      addToast({ type: "error", title: "Couldn't save", description: "Please try again." })
    } finally {
      setIsSaving(false)
    }
  }

  const handlePublish = async () => {
    setIsPublishing(true)
    try {
      await persist()
      await publishForm(formId)
      setStatus("published")
      addToast({ type: "success", title: "Form published!", description: "It's now live and accepting submissions." })
    } catch {
      addToast({ type: "error", title: "Couldn't publish", description: "Please try again." })
    } finally {
      setIsPublishing(false)
    }
  }

  const handleUnpublish = async () => {
    setIsPublishing(true)
    try {
      await unpublishForm(formId)
      setStatus("draft")
      addToast({ type: "info", title: "Form unpublished", description: "It will no longer accept submissions." })
    } catch {
      addToast({ type: "error", title: "Couldn't unpublish" })
    } finally {
      setIsPublishing(false)
    }
  }

  // ─── Loading / Not found ─────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="fixed inset-0 bg-background flex items-center justify-center z-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-7 h-7 animate-spin text-primary" />
          <p className="text-[13px] text-muted-foreground">Loading builder…</p>
        </div>
      </div>
    )
  }

  if (notFound) {
    return (
      <div className="fixed inset-0 bg-background flex flex-col items-center justify-center z-50 gap-4">
        <div className="w-12 h-12 rounded-full bg-danger-soft flex items-center justify-center">
          <Layers className="w-6 h-6 text-danger" />
        </div>
        <div className="text-center">
          <p className="text-[15px] font-semibold text-foreground">Form not found</p>
          <p className="text-[13px] text-muted-foreground mt-1">You don&apos;t have access or it doesn&apos;t exist.</p>
        </div>
        <Button variant="secondary" onClick={() => router.push("/forms")}>
          <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Forms
        </Button>
      </div>
    )
  }

  const showingFormSettings = rightTab === "form"
  const showingFieldPanel = !showingFormSettings && selected

  // ─── Main render ──────────────────────────────────────────────────────────────

  return (
    <div className="fixed inset-0 bg-background flex flex-col z-50">

      {/* ── Topbar ──────────────────────────────────────────────────────────── */}
      <header className="h-14 border-b border-border bg-background/95 backdrop-blur-sm flex items-center justify-between px-4 shrink-0 shadow-sm">
        <div className="flex items-center gap-3 min-w-0">
          <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-foreground shrink-0 -ml-1" onClick={() => router.push("/forms")}>
            <ArrowLeft className="w-4 h-4" /><span className="hidden sm:inline">Back</span>
          </Button>
          <div className="h-5 w-px bg-border-line shrink-0" />
          <div className="flex items-center gap-2 min-w-0">
            <input
              value={formName}
              onChange={(e) => { setFormName(e.target.value); triggerAutoSave() }}
              className="text-[14px] font-semibold text-foreground bg-transparent outline-none min-w-0 max-w-[200px] truncate hover:bg-border-soft/50 focus:bg-border-soft px-1.5 py-0.5 rounded-[5px] transition-colors"
              title="Click to rename form"
            />
            <span className={cn("text-[10.5px] font-semibold px-2 py-0.5 rounded-full shrink-0 border",
              status === "published" ? "bg-success-soft text-success border-success/20" : "bg-border-soft text-muted-foreground border-border"
            )}>
              {status === "published" ? "● Live" : "○ Draft"}
            </span>
          </div>
          {formSlug && <span className="hidden md:inline text-[12px] text-muted-foreground truncate max-w-[160px]">/{formSlug}</span>}

          {/* Undo / Redo */}
          <div className="hidden lg:flex items-center gap-1 ml-2">
            <button onClick={() => history.undo()} disabled={!history.canUndo}
              className="p-1.5 rounded-[6px] text-muted-foreground hover:text-foreground hover:bg-border-soft disabled:opacity-30 transition-colors" title="Undo (Ctrl+Z)">
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => history.redo()} disabled={!history.canRedo}
              className="p-1.5 rounded-[6px] text-muted-foreground hover:text-foreground hover:bg-border-soft disabled:opacity-30 transition-colors" title="Redo (Ctrl+Y)">
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Viewport toggle */}
          <div className="hidden lg:flex items-center gap-0.5 ml-1 bg-border-soft rounded-[8px] p-0.5 border border-border">
            <button onClick={() => setPreviewWidth("desktop")} title="Desktop"
              className={cn("p-1.5 rounded-[6px] transition-colors", previewWidth === "desktop" ? "bg-background text-primary shadow-sm" : "text-muted-foreground hover:text-foreground")}>
              <Monitor className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => setPreviewWidth("tablet")} title="Tablet"
              className={cn("p-1.5 rounded-[6px] transition-colors", previewWidth === "tablet" ? "bg-background text-primary shadow-sm" : "text-muted-foreground hover:text-foreground")}>
              <Tablet className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => setPreviewWidth("mobile")} title="Mobile"
              className={cn("p-1.5 rounded-[6px] transition-colors", previewWidth === "mobile" ? "bg-background text-primary shadow-sm" : "text-muted-foreground hover:text-foreground")}>
              <Smartphone className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* A/B Testing Toggle & Switcher */}
          <div className="hidden lg:flex items-center gap-3 ml-4 border-l border-border pl-4">
            <div className="flex items-center gap-2">
              <Switch checked={abTestEnabled} onCheckedChange={(checked) => setAbTestEnabled(checked)} />
              <span className="text-[12px] font-medium text-foreground">A/B Test</span>
            </div>
            {abTestEnabled && (
              <div className="flex bg-border-soft p-0.5 rounded-[8px] border border-border">
                <button
                  onClick={() => { setActiveVariant("A"); setSelectedField(null) }}
                  className={cn("px-3 py-1 text-[12px] font-semibold rounded-[6px] transition-colors", activeVariant === "A" ? "bg-background text-primary shadow-sm" : "text-muted-foreground")}
                >Variant A</button>
                <button
                  onClick={() => { setActiveVariant("B"); setSelectedField(null) }}
                  className={cn("px-3 py-1 text-[12px] font-semibold rounded-[6px] transition-colors", activeVariant === "B" ? "bg-background text-primary shadow-sm" : "text-muted-foreground")}
                >Variant B</button>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {autoSaving && <span className="text-[11px] text-muted-foreground hidden sm:inline">Saving…</span>}
          {status === "published" && (
            <a href={`/forms/${formId}`} target="_blank" rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 text-[12px] text-muted-foreground hover:text-primary transition-colors px-2 py-1.5 rounded-[6px] hover:bg-accent-soft">
              <ExternalLink className="w-3.5 h-3.5" /> View live
            </a>
          )}
          <Button variant="secondary" size="sm" className="gap-1.5" onClick={() => setPreviewOpen(true)}>
            <Eye className="w-3.5 h-3.5" /><span className="hidden sm:inline">Preview</span>
          </Button>
          <Button variant="secondary" size="sm" className="gap-1.5" onClick={() => setEmbedOpen(true)}>
            <Code className="w-3.5 h-3.5" /><span className="hidden sm:inline">Embed</span>
          </Button>
          <Button variant="secondary" size="sm" className="gap-1.5" onClick={() => router.push(`/forms/${formId}/analytics`)}>
            <BarChart3 className="w-3.5 h-3.5" /><span className="hidden sm:inline">Analytics</span>
          </Button>
          <div className="w-px h-5 bg-border-line mx-0.5 hidden sm:block" />
          <Button variant="secondary" size="sm" className="gap-1.5 min-w-[90px]" onClick={handleSave} disabled={isSaving}>
            {isSaving ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving…</> : <><Save className="w-3.5 h-3.5" /> Save</>}
          </Button>
          {status === "published" ? (
            <Button size="sm" variant="secondary" className="gap-1.5" onClick={handleUnpublish} disabled={isPublishing}>
              {isPublishing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null} Unpublish
            </Button>
          ) : (
            <Button size="sm" className="gap-1.5 min-w-[100px]" onClick={handlePublish} disabled={isPublishing}>
              {isPublishing ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Publishing…</> : <><Rocket className="w-3.5 h-3.5" /> Publish</>}
            </Button>
          )}
        </div>
      </header>

      {/* ── Body ──────────────────────────────────────────────────────────────── */}
      <DndContext sensors={sensors} collisionDetection={pointerWithin} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="flex flex-1 overflow-hidden">

        {/* ── Left Panel ──────────────────────────────────────────────────────── */}
        <aside className="border-r border-[#2a2d35] bg-[#1e2128] overflow-hidden shrink-0 flex flex-col relative" style={{ width: leftPanelWidth }}>
          {/* resize handle */}
          <div className="absolute top-0 right-0 w-1 h-full cursor-col-resize z-50 hover:bg-[#6c63ff]/40 transition-colors"
            onMouseDown={(e) => {
              e.preventDefault(); const startX = e.clientX; const startW = leftPanelWidth
              const move = (ev: MouseEvent) => setLeftPanelWidth(Math.max(200, Math.min(420, startW+(ev.clientX-startX))))
              const up = () => { document.removeEventListener("mousemove",move); document.removeEventListener("mouseup",up) }
              document.addEventListener("mousemove",move); document.addEventListener("mouseup",up)
            }} />

          {/* Blocks / Layers tabs */}
          <div className="flex border-b border-[#2a2d35] shrink-0">
            {(["fields","layers"] as const).map(t => (
              <button key={t} onClick={() => setLeftTab(t)}
                className={cn("flex-1 py-3 text-[12px] font-semibold uppercase tracking-widest transition-colors",
                  leftTab===t ? "text-white border-b-2 border-[#6c63ff]" : "text-[#6b7280] hover:text-[#9ca3af]")}>
                {t === "fields" ? "Blocks" : "Layers"}
              </button>
            ))}
          </div>

          {/* BLOCKS TAB */}
          {leftTab === "fields" && (
            <>
              <div className="px-3 py-3 shrink-0">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#6b7280] pointer-events-none" />
                  <input value={paletteSearch} onChange={e => setPaletteSearch(e.target.value)} placeholder="Search blocks..."
                    className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#2a2d35] border border-[#3a3d47] text-[13px] text-[#e2e8f0] placeholder:text-[#6b7280] focus:outline-none focus:border-[#6c63ff]/60 transition-all" />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-4">
                {paletteSearch ? (
                  (() => {
                    const filtered = FIELD_TYPES.filter(f => f.label.toLowerCase().includes(paletteSearch.toLowerCase()) || f.type.includes(paletteSearch.toLowerCase()))
                    if (!filtered.length) return <div className="text-center py-10"><p className="text-[13px] text-[#6b7280]">No blocks match &ldquo;{paletteSearch}&rdquo;</p></div>
                    return <div className="grid grid-cols-2 gap-2 pt-1">{filtered.map(ft => <DraggablePaletteItem key={ft.type} ft={ft} onAdd={() => addField(ft.type)} />)}</div>
                  })()
                ) : (
                  CATEGORIES.map(cat => (
                    <div key={cat.id}>
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#6b7280] mb-2 px-1">{cat.label}</p>
                      <div className="grid grid-cols-2 gap-2">
                        {FIELD_TYPES.filter(f => f.category === cat.id).map(ft => <DraggablePaletteItem key={ft.type} ft={ft} onAdd={() => addField(ft.type)} />)}
                      </div>
                    </div>
                  ))
                )}
              </div>
              <div className="px-3 py-2 border-t border-[#2a2d35] shrink-0">
                <p className="text-[11px] text-[#4b5563] text-center">{fields.length} field{fields.length!==1?"s":""} · click or drag to add</p>
              </div>
            </>
          )}

          {/* LAYERS TAB */}
          {leftTab === "layers" && (
            <div className="flex-1 overflow-y-auto p-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#6b7280] px-1 mb-3">Structure · {fields.length} field{fields.length!==1?"s":""}</p>
              {fields.length === 0 && <p className="text-[12px] text-[#6b7280] text-center py-8">No fields yet</p>}
              <div className="space-y-0.5">
                {fields.map((f, i) => {
                  const ft = FIELD_TYPES.find(ft2 => ft2.type === f.type)
                  const Icon = ft?.icon || Type
                  const isSelected = selectedField === f.id
                  const grads: Record<string,string> = { basic:"from-blue-500 to-blue-700", advanced:"from-violet-500 to-violet-700", selection:"from-teal-500 to-teal-700", layout:"from-slate-500 to-slate-700", smart:"from-rose-500 to-rose-700" }
                  return (
                    <button key={f.id} onClick={() => { setSelectedField(f.id); setRightTab("field") }}
                      className={cn("flex items-center gap-2.5 w-full px-2.5 py-2 rounded-lg text-[12px] font-medium transition-all text-left border",
                        isSelected ? "bg-[#6c63ff]/20 border-[#6c63ff]/40 text-white" : "text-[#9ca3af] hover:bg-[#2a2d35] hover:text-white border-transparent")}>
                      <span className={cn("flex items-center justify-center w-6 h-6 rounded-[6px] shrink-0 bg-gradient-to-br", grads[ft?.category||"basic"])}>
                        <Icon className="w-3 h-3 text-white" />
                      </span>
                      <span className="flex-1 truncate">{f.label||ft?.label}</span>
                      <span className={cn("text-[9px] font-mono shrink-0 px-1.5 py-0.5 rounded", isSelected?"bg-[#6c63ff]/30 text-[#a5b4fc]":"bg-[#2a2d35] text-[#4b5563]")}>#{i+1}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </aside>

        {/* ── Center: Canvas ─────────────────────────────────────────────────── */}
        <main className="flex-1 overflow-y-auto bg-muted/20 dark:bg-muted/10 flex flex-col">

          {/* Multi-step bar */}
          {totalSteps > 1 && (
            <div className="flex items-center gap-2 px-6 pt-3 pb-0 shrink-0 overflow-x-auto">
              {Array.from({ length: totalSteps }).map((_, i) => {
                const sn = i + 1
                const cnt = fields.filter(f => (f.step || 1) === sn).length
                return (
                  <button key={sn} onClick={() => setCurrentStep(sn)}
                    className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium border transition-all shrink-0",
                      currentStep === sn ? "bg-primary text-primary-foreground border-primary shadow-sm" : "bg-background text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"
                    )}>
                    Step {sn}
                    <span className={cn("text-[10px] px-1 rounded-full font-semibold",
                      currentStep === sn ? "bg-white/25 text-primary-foreground" : "bg-border-soft text-muted-foreground")}>
                      {cnt}
                    </span>
                  </button>
                )
              })}
              <button onClick={addStep}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full border border-dashed border-border text-[12px] text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors shrink-0">
                <Plus className="w-3 h-3" /> Add step
              </button>
            </div>
          )}

          {/* Step indicator + add first step */}
          {totalSteps === 1 && (
            <div className="flex items-center justify-center gap-4 px-4 pt-3 pb-0 shrink-0">
              <span className="text-[11px] text-muted-foreground flex items-center gap-1"><GripVertical className="w-3 h-3" /> Drag to reorder</span>
              <span className="text-[11px] text-muted-foreground flex items-center gap-1"><MousePointerClick className="w-3 h-3" /> Click to select</span>
              <button onClick={addStep} className="text-[11px] text-muted-foreground hover:text-primary flex items-center gap-1 transition-colors">
                <Plus className="w-3 h-3" /> Add steps
              </button>
            </div>
          )}

          {/* Form card */}
          <div className="flex-1 flex items-start justify-center p-6 pt-4">
            <div className={cn("w-full transition-all duration-300", previewWidth==="mobile"?"max-w-[375px]":previewWidth==="tablet"?"max-w-[768px]":"max-w-[580px]")}>
              <CanvasDropZone active={!!activeDragType}>
                <div
                  className="bg-background rounded-[14px] border border-border/40 shadow-sm p-8"
                  data-theme={settings.theme?.mode || "light"}
                  style={settings.theme?.mode === "light" ? { colorScheme: "light" } : { colorScheme: "dark" }}
                >
                  <div className="mb-7">
                    <h2 className="text-[20px] font-bold text-foreground leading-tight">{formName}</h2>
                    {totalSteps > 1 && (
                      <p className="text-[12px] text-muted-foreground mt-1 font-medium">Step {currentStep} of {totalSteps} · {stepFields.length} field{stepFields.length !== 1 ? "s" : ""}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {stepFields.length === 0 ? (
                      <div className={cn("col-span-2 border-2 border-dashed rounded-[12px] p-12 text-center bg-background/50 transition-colors", activeDragType ? "border-[#6c63ff]/50 bg-[#6c63ff]/5" : "border-border")}>
                        <div className="w-12 h-12 rounded-full bg-border-soft flex items-center justify-center mx-auto mb-3">
                          <Layers className="w-6 h-6 text-muted-foreground" />
                        </div>
                        <p className="text-[14px] font-medium text-muted-foreground">No fields in this step</p>
                        <p className="text-[12px] text-muted-foreground mt-1">Click a field type in the palette to add one</p>
                      </div>
                    ) : (
                      <SortableContext items={stepFields.map(f => f.id)} strategy={verticalListSortingStrategy}>
                        {stepFields.map((field, idx) => (
                          <SortableField
                            key={field.id}
                            field={field}
                            isSelected={selectedField === field.id}
                            currentStep={currentStep}
                            onSelect={() => { setSelectedField(field.id); setRightTab("field") }}
                            onInsertAfter={() => setInsertAfterIndex(idx)}
                            onRemove={() => removeField(field.id)}
                            onDuplicate={() => duplicateField(field.id)}
                          />
                        ))}
                      </SortableContext>
                    )}
                  </div>

                  {/* Multi-step nav */}
                  {totalSteps > 1 && (
                    <div className="mt-6 pt-5 border-t border-dashed border-border flex items-center justify-between">
                      <button
                        disabled={currentStep === 1}
                        onClick={() => setCurrentStep(s => Math.max(1, s - 1))}
                        className="flex items-center gap-1.5 px-4 h-9 rounded-[8px] border border-border text-[13px] font-medium text-muted-foreground hover:text-foreground disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" /> Previous
                      </button>
                      <span className="text-[12px] text-muted-foreground">{currentStep} / {totalSteps}</span>
                      {currentStep < totalSteps ? (
                        <button onClick={() => setCurrentStep(s => Math.min(totalSteps, s + 1))}
                          className="flex items-center gap-1.5 px-4 h-9 rounded-[8px] bg-primary text-primary-foreground text-[13px] font-medium hover:opacity-90 transition-opacity">
                          Next <ChevronRight className="w-4 h-4" />
                        </button>
                      ) : (
                        <button className="px-4 h-9 rounded-[8px] text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                          style={{ backgroundColor: settings.buttonColor || "#2F5DF2" }} tabIndex={-1}>
                          {settings.buttonText || "Submit"}
                        </button>
                      )}
                    </div>
                  )}

                  {/* Submit button – single step */}
                  {totalSteps === 1 && (
                    <div className="mt-8 pt-6 border-t border-dashed border-border">
                      <button className="w-full h-10 rounded-[8px] text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                        style={{ backgroundColor: settings.buttonColor || "#2F5DF2" }} tabIndex={-1}>
                        {settings.buttonText || "Submit"}
                      </button>
                    </div>
                  )}
                </div>
              </CanvasDropZone>

              <div className="flex items-center justify-center gap-3 mt-4 pb-6">
                <span className="text-[11px] text-muted-foreground bg-background/80 border border-border rounded-full px-3 py-1">
                  {fields.length} {fields.length === 1 ? "field" : "fields"} total · {totalSteps} step{totalSteps !== 1 ? "s" : ""}
                </span>
              </div>
            </div>
          </div>
        </main>

        {/* ── Right Panel ────────────────────────────────────────────────────── */}
        <aside className="border-l border-[#2a2d35] bg-[#1e2128] overflow-y-auto shrink-0 flex flex-col relative" style={{ width: rightPanelWidth }}>
          <div
            className="absolute top-0 left-0 w-1 h-full cursor-col-resize z-50 hover:bg-[#6c63ff]/40 transition-colors"
            onMouseDown={(e) => {
              e.preventDefault()
              const startX = e.clientX
              const startWidth = rightPanelWidth
              const onMouseMove = (ev: MouseEvent) => {
                setRightPanelWidth(Math.max(200, Math.min(600, startWidth - (ev.clientX - startX))))
              }
              const onMouseUp = () => {
                document.removeEventListener("mousemove", onMouseMove)
                document.removeEventListener("mouseup", onMouseUp)
              }
              document.addEventListener("mousemove", onMouseMove)
              document.addEventListener("mouseup", onMouseUp)
            }}
          />

          {/* Tab bar */}
          <div className="flex border-b border-[#2a2d35] shrink-0 overflow-x-auto">
            {selected ? (
              <>
                {([
                  { id: "field", label: "Field",    icon: Settings },
                  { id: "logic", label: "Logic",    icon: GitBranch },
                  { id: "style", label: "Style",    icon: Paintbrush },
                  { id: "form",  label: "Settings", icon: AlignJustify },
                ] as { id: typeof rightTab; label: string; icon: React.ComponentType<{className?: string}> }[]).map(tab => (
                  <button key={tab.id} onClick={() => setRightTab(tab.id)}
                    className={cn("flex-1 py-2.5 text-[11px] font-medium transition-colors relative flex flex-col items-center gap-0.5 min-w-[56px]",
                      rightTab === tab.id ? "text-[#6c63ff] border-b-2 border-[#6c63ff] -mb-px" : "text-[#6b7280] hover:text-[#9ca3af]"
                    )}>
                    <tab.icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                ))}
              </>
            ) : (
              <>
                {([
                  { id: "field", label: "Field" },
                  { id: "form",  label: "Settings" },
                ] as { id: typeof rightTab; label: string }[]).map(tab => (
                  <button key={tab.id} onClick={() => setRightTab(tab.id)}
                    className={cn("flex-1 py-2.5 text-[12.5px] font-medium transition-colors relative",
                      rightTab === tab.id ? "text-[#6c63ff] border-b-2 border-[#6c63ff] -mb-px" : "text-[#6b7280] hover:text-[#9ca3af]"
                    )}>
                    {tab.label}
                  </button>
                ))}
              </>
            )}
          </div>

          <div className="flex-1 overflow-y-auto">

            {/* Field tab */}
            {rightTab === "field" && selected && selected.type !== "divider" && (
              <div className="p-4 space-y-0">
                {/* Header */}
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#2a2d35]">
                  <div className="flex items-center gap-2">
                    {(() => {
                      const ft = FIELD_TYPES.find(f => f.type === selected.type)
                      const Icon = ft ? ft.icon : Type
                      const grads: Record<string,string> = { basic:"from-blue-500 to-blue-700", advanced:"from-violet-500 to-violet-700", selection:"from-teal-500 to-teal-700", layout:"from-slate-500 to-slate-700", smart:"from-rose-500 to-rose-700" }
                      return (
                        <span className={cn("flex items-center justify-center w-7 h-7 rounded-[7px] bg-gradient-to-br", grads[ft?.category||"basic"])}>
                          <Icon className="w-3.5 h-3.5 text-white" />
                        </span>
                      )
                    })()}
                    <div>
                      <p className="text-[12px] font-semibold text-[#e2e8f0] capitalize">{selected.type.replace(/_/g, " ")} field</p>
                      <p className="text-[10.5px] text-[#6b7280]">id: {selected.id}</p>
                    </div>
                  </div>
                  <button onClick={() => removeField(selected.id)}
                    className="p-1.5 rounded-[6px] text-[#6b7280] hover:text-red-400 hover:bg-red-500/10 transition-colors" title="Remove field">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-3.5">
                  <ESection>Content</ESection>
                  <div className="space-y-1">
                    <ELabel>Label</ELabel>
                    <EInput value={selected.label} onChange={(e) => updateField(selected.id, { label: (e.target as HTMLInputElement).value })} />
                  </div>
                  {!["heading","paragraph","spacer","html","image","video","signature","divider","calculated"].includes(selected.type) && (
                    <div className="space-y-1">
                      <ELabel>Placeholder</ELabel>
                      <EInput value={selected.placeholder || ""} onChange={(e) => updateField(selected.id, { placeholder: (e.target as HTMLInputElement).value })} placeholder="e.g. Enter value here" />
                    </div>
                  )}
                  {["text", "email", "url", "number", "phone"].includes(selected.type) && (
                    <div className="space-y-1">
                      <ELabel>Help Text</ELabel>
                      <EInput value={selected.helpText || ""} onChange={(e) => updateField(selected.id, { helpText: (e.target as HTMLInputElement).value })} placeholder="Optional hint shown below field" />
                    </div>
                  )}
                </div>

                <EDivider />
                <div className="space-y-1">
                  <ESection>Step Assignment</ESection>
                  <ELabel>Step Number</ELabel>
                  <EInput type="number" value={selected.step || 1} onChange={(e) => updateField(selected.id, { step: Number((e.target as HTMLInputElement).value) || 1 })} />
                  <p className="text-[11px] text-[#6b7280] mt-1">Fields with different steps create a multi-step form automatically.</p>
                </div>

                {/* Type-specific settings */}
                {(["radio","dropdown","multi_select","image_choice","button_group"].includes(selected.type)) && (
                  <div className="space-y-1 pt-3 mt-3 border-t border-[#2a2d35]">
                    <ESection>Options</ESection>
                    <ELabel>Choices (comma separated)</ELabel>
                    <ETextarea
                      value={selected.options?.join(", ") || ""}
                      onChange={(e) => updateField(selected.id, { options: (e.target as HTMLTextAreaElement).value.split(",").map(s => s.trim()).filter(Boolean) })}
                      placeholder="Option 1, Option 2, Option 3"
                    />
                    <p className="text-[11px] text-[#6b7280]">{selected.options?.length || 0} option{(selected.options?.length || 0) !== 1 ? "s" : ""}</p>
                  </div>
                )}

                {selected.type === "rating" && (
                  <div className="space-y-1 pt-3 mt-3 border-t border-[#2a2d35]">
                    <ESection>Rating</ESection>
                    <ELabel>Stars (1–10)</ELabel>
                    <EInput type="number" value={selected.starCount || 5} onChange={(e) => updateField(selected.id, { starCount: Number((e.target as HTMLInputElement).value) })} />
                  </div>
                )}

                {selected.type === "slider" && (
                  <div className="space-y-2 pt-3 mt-3 border-t border-[#2a2d35]">
                    <ESection>Slider Range</ESection>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="space-y-1"><ELabel>Min</ELabel><EInput type="number" value={selected.min ?? 0} onChange={(e) => updateField(selected.id, { min: Number((e.target as HTMLInputElement).value) })} /></div>
                      <div className="space-y-1"><ELabel>Max</ELabel><EInput type="number" value={selected.max ?? 100} onChange={(e) => updateField(selected.id, { max: Number((e.target as HTMLInputElement).value) })} /></div>
                      <div className="space-y-1"><ELabel>Step</ELabel><EInput type="number" value={selected.stepSize ?? 1} onChange={(e) => updateField(selected.id, { stepSize: Number((e.target as HTMLInputElement).value) })} /></div>
                    </div>
                  </div>
                )}

                {selected.type === "spacer" && (
                  <div className="space-y-1 pt-3 mt-3 border-t border-[#2a2d35]">
                    <ESection>Spacer Height (px)</ESection>
                    <EInput type="number" value={selected.min || 24} onChange={(e) => updateField(selected.id, { min: Number((e.target as HTMLInputElement).value) })} />
                  </div>
                )}

                {selected.type === "html" && (
                  <div className="space-y-1 pt-3 mt-3 border-t border-[#2a2d35]">
                    <ESection>HTML Content</ESection>
                    <ETextarea value={selected.htmlContent || ""} onChange={(e) => updateField(selected.id, { htmlContent: (e.target as HTMLTextAreaElement).value })} placeholder="<p>Your HTML here</p>" rows={5} />
                  </div>
                )}

                {selected.type === "image" && (
                  <div className="space-y-1 pt-3 mt-3 border-t border-[#2a2d35]">
                    <ESection>Image URL</ESection>
                    <EInput value={selected.imageUrl || ""} onChange={(e) => updateField(selected.id, { imageUrl: (e.target as HTMLInputElement).value })} placeholder="https://…" />
                  </div>
                )}

                {selected.type === "video" && (
                  <div className="space-y-1 pt-3 mt-3 border-t border-[#2a2d35]">
                    <ESection>Video URL</ESection>
                    <EInput value={selected.videoUrl || ""} onChange={(e) => updateField(selected.id, { videoUrl: (e.target as HTMLInputElement).value })} placeholder="https://youtube.com/…" />
                  </div>
                )}

                {selected.type === "calculated" && (
                  <div className="space-y-1 pt-3 mt-3 border-t border-[#2a2d35]">
                    <ESection>Formula</ESection>
                    <EInput value={selected.formula || ""} onChange={(e) => updateField(selected.id, { formula: (e.target as HTMLInputElement).value })} placeholder="{field_a} + {field_b}" className="font-mono" />
                    <p className="text-[11px] text-[#6b7280] mt-1">Reference other fields by their id: {"{field_id}"}</p>
                  </div>
                )}

                {selected.type === "payment" && (
                  <div className="space-y-3 pt-3 mt-3 border-t border-[#2a2d35]">
                    <ESection>Payment Settings</ESection>
                    <div className="space-y-1"><ELabel>Gateway</ELabel>
                      <ESelect value={selected.paymentGateway || "stripe"} onChange={(e) => updateField(selected.id, { paymentGateway: (e.target as HTMLSelectElement).value as "stripe" | "razorpay" })}>
                        <option value="stripe">Stripe</option>
                        <option value="razorpay">Razorpay</option>
                      </ESelect>
                    </div>
                    <div className="space-y-1"><ELabel>Currency</ELabel>
                      <ESelect value={selected.paymentCurrency || "USD"} onChange={(e) => updateField(selected.id, { paymentCurrency: (e.target as HTMLSelectElement).value })}>
                        <option value="USD">USD ($)</option>
                        <option value="INR">INR (₹)</option>
                        <option value="EUR">EUR (€)</option>
                        <option value="GBP">GBP (£)</option>
                      </ESelect>
                    </div>
                    <div className="space-y-1"><ELabel>Amount (Fixed)</ELabel>
                      <EInput type="number" value={selected.paymentAmount || 10} onChange={(e) => updateField(selected.id, { paymentAmount: Number((e.target as HTMLInputElement).value) })} />
                    </div>
                  </div>
                )}

                {/* Step assignment (visual) */}
                {totalSteps > 1 && (
                  <div className="space-y-2 pt-3 mt-3 border-t border-[#2a2d35]">
                    <ESection>Step Assignment</ESection>
                    <div className="flex flex-wrap gap-1.5">
                      {Array.from({ length: totalSteps }).map((_, i) => {
                        const sn = i + 1
                        return (
                          <button key={sn} onClick={() => updateField(selected.id, { step: sn })}
                            className={cn("px-3 py-1 rounded-full text-[11px] font-medium border transition-all",
                              (selected.step || 1) === sn ? "bg-[#6c63ff] text-white border-[#6c63ff]" : "bg-[#2a2d35] text-[#9ca3af] border-[#3a3d47] hover:border-[#6c63ff]/40")}>
                            Step {sn}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Behaviour */}
                {!["heading","paragraph","spacer","html","image","video","divider","calculated"].includes(selected.type) && (
                  <div className="pt-3 mt-3 border-t border-[#2a2d35] space-y-3">
                    <ESection>Behaviour</ESection>
                    <div className="flex items-center justify-between py-1">
                      <div>
                        <p className="text-[13px] font-medium text-[#e2e8f0]">Required</p>
                        <p className="text-[11px] text-[#6b7280]">Respondents must fill this</p>
                      </div>
                      <EToggle checked={selected.required} onChange={() => updateField(selected.id, { required: !selected.required })} />
                    </div>
                  </div>
                )}

                {/* Layout */}
                <div className="pt-3 mt-3 border-t border-[#2a2d35] space-y-2">
                  <ESection>Layout</ESection>
                  <div className="grid grid-cols-2 gap-2">
                    {(["full", "half"] as const).map(w => (
                      <button key={w} onClick={() => updateField(selected.id, { width: w })}
                        className={cn("py-2 rounded-lg text-[12px] font-medium transition-all border",
                          selected.width === w ? "bg-[#6c63ff] text-white border-[#6c63ff] shadow-sm" : "bg-[#2a2d35] text-[#9ca3af] border-[#3a3d47] hover:border-[#6c63ff]/50 hover:text-white")}>
                        {w === "full" ? "⬛ Full width" : "▪ Half width"}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Logic tab */}
            {rightTab === "logic" && selected && (
              <div className="p-4">
                <div className="flex items-center gap-2 mb-4">
                  <GitBranch className="w-4 h-4 text-[#6c63ff]" />
                  <div>
                    <p className="text-[13px] font-semibold text-[#e2e8f0]">Conditional Logic</p>
                    <p className="text-[11px] text-[#6b7280]">Show this field only when conditions match</p>
                  </div>
                </div>

                {(selected.conditions || []).length === 0 ? (
                  <div className="border-2 border-dashed border-[#2a2d35] rounded-[10px] p-5 text-center">
                    <GitBranch className="w-5 h-5 mx-auto text-[#6b7280] mb-2" />
                    <p className="text-[12.5px] font-medium text-[#6b7280]">No conditions yet</p>
                    <p className="text-[11.5px] text-[#4b5563] mt-0.5">This field always shows</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {(selected.conditions || []).map((cond, idx) => (
                      <div key={idx} className="border border-[#2a2d35] rounded-[8px] p-3 space-y-2 bg-[#16181f]">
                        <div className="flex items-center justify-between">
                          <p className="text-[11px] font-semibold text-[#6b7280] uppercase tracking-wider">Condition {idx + 1}</p>
                          <button onClick={() => {
                            const newConds = (selected.conditions || []).filter((_, i) => i !== idx)
                            updateField(selected.id, { conditions: newConds })
                          }} className="text-[#6b7280] hover:text-red-400 transition-colors">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="space-y-1">
                          <ELabel>When field</ELabel>
                          <ESelect value={cond.fieldId} onChange={(e) => {
                            const newConds = [...(selected.conditions || [])]
                            newConds[idx] = { ...newConds[idx], fieldId: (e.target as HTMLSelectElement).value }
                            updateField(selected.id, { conditions: newConds })
                          }}>
                            <option value="">— select field —</option>
                            {fields.filter(f => f.id !== selected.id).map(f => (
                              <option key={f.id} value={f.id}>{f.label} ({f.id})</option>
                            ))}
                          </ESelect>
                        </div>
                        <div className="space-y-1">
                          <ELabel>Operator</ELabel>
                          <ESelect value={cond.operator} onChange={(e) => {
                            const newConds = [...(selected.conditions || [])]
                            newConds[idx] = { ...newConds[idx], operator: (e.target as HTMLSelectElement).value as FieldCondition["operator"] }
                            updateField(selected.id, { conditions: newConds })
                          }}>
                            <option value="equals">equals</option>
                            <option value="not_equals">does not equal</option>
                            <option value="contains">contains</option>
                            <option value="is_empty">is empty</option>
                            <option value="is_not_empty">is not empty</option>
                          </ESelect>
                        </div>
                        {!["is_empty","is_not_empty"].includes(cond.operator) && (
                          <div className="space-y-1">
                            <ELabel>Value</ELabel>
                            <EInput value={cond.value} onChange={(e) => {
                              const newConds = [...(selected.conditions || [])]
                              newConds[idx] = { ...newConds[idx], value: (e.target as HTMLInputElement).value }
                              updateField(selected.id, { conditions: newConds })
                            }} placeholder="Value to match" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <button
                  onClick={() => {
                    const newCond: FieldCondition = { fieldId: "", operator: "equals", value: "" }
                    updateField(selected.id, { conditions: [...(selected.conditions || []), newCond] })
                  }}
                  className="mt-3 flex items-center gap-1.5 w-full py-2 rounded-[8px] border border-dashed border-[#6c63ff]/40 text-[#6c63ff] text-[12.5px] font-medium hover:bg-[#6c63ff]/10 transition-colors justify-center"
                >
                  <Plus className="w-3.5 h-3.5" /> Add condition
                </button>

                {(selected.conditions || []).length > 0 && (
                  <div className="mt-3 p-3 rounded-[8px] bg-[#6c63ff]/10 border border-[#6c63ff]/20">
                    <p className="text-[11px] text-[#9ca3af]">
                      <span className="font-semibold text-[#6c63ff]">&ldquo;{selected.label}&rdquo;</span> will only show if ALL conditions above are met.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Style tab */}
            {rightTab === "style" && selected && (
              <div className="p-4 space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <Paintbrush className="w-4 h-4 text-[#6c63ff]" />
                  <div>
                    <p className="text-[13px] font-semibold text-[#e2e8f0]">Field Style</p>
                    <p className="text-[11px] text-[#6b7280]">Custom appearance overrides</p>
                  </div>
                </div>

                <div className="space-y-1">
                  <ESection>CSS Class</ESection>
                  <EInput value={selected.style?.cssClass || ""} onChange={(e) => updateField(selected.id, { style: { ...selected.style, cssClass: (e.target as HTMLInputElement).value } })} placeholder="my-custom-class" className="font-mono" />
                  <p className="text-[11px] text-[#6b7280] mt-1">Applied to the field wrapper element</p>
                </div>

                <EDivider />
                <div className="space-y-1">
                  <ESection>Border Radius</ESection>
                  <div className="flex items-center gap-2">
                    <input type="range" min={0} max={20} step={1}
                      value={parseInt(selected.style?.borderRadius || "8") || 8}
                      onChange={(e) => updateField(selected.id, { style: { ...selected.style, borderRadius: `${(e.target as HTMLInputElement).value}px` } })}
                      className="flex-1 accent-[#6c63ff]"
                    />
                    <span className="text-[12px] text-[#9ca3af] w-8 text-right shrink-0">{selected.style?.borderRadius || "8px"}</span>
                  </div>
                </div>

                <EDivider />
                <div className="space-y-1">
                  <ESection>Background Color</ESection>
                  <div className="flex items-center gap-2">
                    <input type="color" value={selected.style?.backgroundColor || "#ffffff"}
                      onChange={(e) => updateField(selected.id, { style: { ...selected.style, backgroundColor: (e.target as HTMLInputElement).value } })}
                      className="w-9 h-8 rounded-lg border border-[#3a3d47] cursor-pointer p-0.5 bg-[#2a2d35]" />
                    <EInput value={selected.style?.backgroundColor || "#ffffff"}
                      onChange={(e) => updateField(selected.id, { style: { ...selected.style, backgroundColor: (e.target as HTMLInputElement).value } })}
                      placeholder="#ffffff" className="font-mono flex-1" />
                    {selected.style?.backgroundColor && (
                      <button onClick={() => updateField(selected.id, { style: { ...selected.style, backgroundColor: undefined } })}
                        className="text-[11px] text-[#6b7280] hover:text-red-400 transition-colors shrink-0">Clear</button>
                    )}
                  </div>
                </div>

                <EDivider />
                <div className="space-y-1">
                  <ESection>Border Color</ESection>
                  <div className="flex items-center gap-2">
                    <input type="color" value={selected.style?.borderColor || "#e5e7eb"}
                      onChange={(e) => updateField(selected.id, { style: { ...selected.style, borderColor: (e.target as HTMLInputElement).value } })}
                      className="w-9 h-8 rounded-lg border border-[#3a3d47] cursor-pointer p-0.5 bg-[#2a2d35]" />
                    <EInput value={selected.style?.borderColor || "#e5e7eb"}
                      onChange={(e) => updateField(selected.id, { style: { ...selected.style, borderColor: (e.target as HTMLInputElement).value } })}
                      placeholder="#e5e7eb" className="font-mono flex-1" />
                    {selected.style?.borderColor && (
                      <button onClick={() => updateField(selected.id, { style: { ...selected.style, borderColor: undefined } })}
                        className="text-[11px] text-[#6b7280] hover:text-red-400 transition-colors shrink-0">Clear</button>
                    )}
                  </div>
                </div>

                <EDivider />
                <div className="space-y-1">
                  <ESection>Text Color</ESection>
                  <div className="flex items-center gap-2">
                    <input type="color" value={selected.style?.textColor || "#16181d"}
                      onChange={(e) => updateField(selected.id, { style: { ...selected.style, textColor: (e.target as HTMLInputElement).value } })}
                      className="w-9 h-8 rounded-lg border border-[#3a3d47] cursor-pointer p-0.5 bg-[#2a2d35]" />
                    <EInput value={selected.style?.textColor || "#16181d"}
                      onChange={(e) => updateField(selected.id, { style: { ...selected.style, textColor: (e.target as HTMLInputElement).value } })}
                      placeholder="#16181d" className="font-mono flex-1" />
                    {selected.style?.textColor && (
                      <button onClick={() => updateField(selected.id, { style: { ...selected.style, textColor: undefined } })}
                        className="text-[11px] text-[#6b7280] hover:text-red-400 transition-colors shrink-0">Clear</button>
                    )}
                  </div>
                </div>

                <EDivider />
                <div className="space-y-1">
                  <ESection>Padding</ESection>
                  <EInput value={selected.style?.padding || ""} onChange={(e) => updateField(selected.id, { style: { ...selected.style, padding: (e.target as HTMLInputElement).value } })} placeholder="e.g. 10px 12px" className="font-mono" />
                  <p className="text-[11px] text-[#6b7280] mt-1">Standard CSS padding value</p>
                </div>

                <EDivider />
                <div className="space-y-1">
                  <ESection>Font Size</ESection>
                  <EInput value={selected.style?.fontSize || ""} onChange={(e) => updateField(selected.id, { style: { ...selected.style, fontSize: (e.target as HTMLInputElement).value } })} placeholder="e.g. 14px, 1rem" className="font-mono" />
                </div>

                <EDivider />
                <div className="space-y-1">
                  <ESection>Box Shadow</ESection>
                  <EInput value={selected.style?.boxShadow || ""} onChange={(e) => updateField(selected.id, { style: { ...selected.style, boxShadow: (e.target as HTMLInputElement).value } })} placeholder="e.g. 0 1px 2px rgba(0,0,0,0.05)" className="font-mono" />
                  <p className="text-[11px] text-[#6b7280] mt-1">Standard CSS box-shadow value</p>
                </div>

                <EDivider />
                <div className="flex items-center justify-between py-1">
                  <div>
                    <p className="text-[13px] font-medium text-[#e2e8f0]">Hide Label</p>
                    <p className="text-[11px] text-[#6b7280]">Visually hide the field label</p>
                  </div>
                  <EToggle checked={selected.style?.hideLabel || false} onChange={() => updateField(selected.id, { style: { ...selected.style, hideLabel: !selected.style?.hideLabel } })} />
                </div>
              </div>
            )}

            {/* No field selected */}
            {rightTab === "field" && !selected && (
              <div className="p-6 flex flex-col items-center justify-center text-center h-full min-h-[300px]">
                <div className="w-14 h-14 rounded-full bg-[#2a2d35] flex items-center justify-center mb-4">
                  <MousePointerClick className="w-6 h-6 text-[#6b7280]" />
                </div>
                <p className="text-[13px] font-medium text-[#9ca3af]">No field selected</p>
                <p className="text-[12px] text-[#6b7280] mt-1">Click a field on the canvas to edit its properties</p>
              </div>
            )}

            {/* Form Settings panel */}
            {rightTab === "form" && (
              <div className="flex flex-col">
                {/* Sub-tabs */}
                <div className="flex border-b border-[#2a2d35] shrink-0 overflow-x-auto">
                  {([
                    { id: "general",       label: "General" },
                    { id: "theme",         label: "Theme" },
                    { id: "spam",          label: "Spam" },
                    { id: "notifications", label: "Notify" },
                    { id: "limits",        label: "Limits" },
                  ] as { id: typeof formSettingsTab; label: string }[]).map(t => (
                    <button key={t.id} onClick={() => setFormSettingsTab(t.id as typeof formSettingsTab)}
                      className={cn("flex-1 py-2 text-[11px] font-medium transition-colors relative whitespace-nowrap min-w-[52px]",
                        formSettingsTab === t.id ? "text-[#6c63ff] border-b-2 border-[#6c63ff] -mb-px" : "text-[#6b7280] hover:text-[#9ca3af]"
                      )}>
                      {t.label}
                    </button>
                  ))}
                </div>

                <div className="p-4 space-y-0">

                  {/* General */}
                  {formSettingsTab === "general" && (
                    <>
                      <div className="space-y-3">
                        <ESection>Identity</ESection>
                        <div className="space-y-1"><ELabel>Form Name</ELabel>
                          <EInput value={formName} onChange={(e) => { setFormName((e.target as HTMLInputElement).value); triggerAutoSave() }} />
                        </div>
                        <div className="space-y-1"><ELabel>Slug</ELabel>
                          <div className="flex items-center h-8 rounded-lg bg-[#2a2d35] border border-[#3a3d47] px-3 gap-1.5">
                            <span className="text-[12px] text-[#6b7280]">/</span>
                            <span className="text-[12.5px] text-[#9ca3af] truncate">{formSlug}</span>
                          </div>
                          <p className="text-[11px] text-[#6b7280] mt-1">Slug is set when the form is created</p>
                        </div>
                      </div>

                      <EDivider />
                      <div className="space-y-3">
                        <ESection>After Submission</ESection>
                        <div className="space-y-1"><ELabel>Success Message</ELabel>
                          <ETextarea value={settings.successMessage} onChange={(e) => setSettings({ ...settings, successMessage: (e.target as HTMLTextAreaElement).value })} rows={3} />
                        </div>
                        <div className="space-y-1"><ELabel>Redirect URL</ELabel>
                          <EInput placeholder="https://yoursite.com/thank-you" value={settings.redirectUrl} onChange={(e) => setSettings({ ...settings, redirectUrl: (e.target as HTMLInputElement).value })} />
                          <p className="text-[11px] text-[#6b7280] mt-1">Overrides success message when set</p>
                        </div>
                      </div>

                      <EDivider />
                      <div className="space-y-3">
                        <ESection>Submit Button</ESection>
                        <div className="space-y-1"><ELabel>Button Label</ELabel>
                          <EInput value={settings.buttonText} onChange={(e) => setSettings({ ...settings, buttonText: (e.target as HTMLInputElement).value })} />
                        </div>
                        <div className="space-y-1"><ELabel>Button Color</ELabel>
                          <div className="flex items-center gap-2">
                            <input type="color" value={settings.buttonColor || "#2F5DF2"}
                              onChange={(e) => setSettings({ ...settings, buttonColor: (e.target as HTMLInputElement).value })}
                              className="w-9 h-8 rounded-lg border border-[#3a3d47] cursor-pointer p-0.5 bg-[#2a2d35]" />
                            <EInput value={settings.buttonColor || "#2F5DF2"} onChange={(e) => setSettings({ ...settings, buttonColor: (e.target as HTMLInputElement).value })} placeholder="#2F5DF2" className="font-mono flex-1" />
                          </div>
                        </div>
                        <div className="rounded-lg bg-[#2a2d35] border border-[#3a3d47] p-3">
                          <p className="text-[10.5px] text-[#6b7280] mb-2 uppercase tracking-wider">Preview</p>
                          <button className="w-full h-9 rounded-lg text-[13px] font-semibold text-white transition-opacity"
                            style={{ backgroundColor: settings.buttonColor || "#2F5DF2" }} tabIndex={-1}>
                            {settings.buttonText || "Submit"}
                          </button>
                        </div>
                      </div>
                    </>
                  )}

                  {/* Theme */}
                  {formSettingsTab === "theme" && (
                    <div className="space-y-4">
                      <ESection>Appearance</ESection>
                      <div className="space-y-2">
                        <ELabel>Layout</ELabel>
                        <div className="grid grid-cols-2 gap-1.5">
                          {(["standard","conversational"] as const).map(l => {
                            const isProFeature = l === "conversational"
                            const hasAccess = ["pro", "agency"].includes(tenantPlan)
                            const disabled = isProFeature && !hasAccess
                            return (
                              <button key={l} disabled={disabled}
                                onClick={() => { if (!disabled) setSettings({ ...settings, layout: l }) }}
                                className={cn("py-2 rounded-lg text-[12px] font-medium border capitalize transition-all relative",
                                  (settings.layout || "standard") === l ? "bg-[#6c63ff] text-white border-[#6c63ff]" : "bg-[#2a2d35] text-[#9ca3af] border-[#3a3d47] hover:border-[#6c63ff]/50",
                                  disabled && "opacity-50 cursor-not-allowed")}
                                title={disabled ? "Available on Pro/Agency plan" : ""}>
                                {l}
                                {disabled && <Lock className="w-3 h-3 absolute top-1 right-1 text-[#6b7280]" />}
                              </button>
                            )
                          })}
                        </div>
                        {!["pro", "agency"].includes(tenantPlan) && (
                          <p className="text-[10px] text-amber-500 mt-1">Conversational layout requires Pro or Agency plan.</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <ELabel>Mode</ELabel>
                        <div className="grid grid-cols-3 gap-1.5">
                          {(["light","dark","custom"] as const).map(m => (
                            <button key={m} onClick={() => setSettings({ ...settings, theme: { ...settings.theme!, mode: m } })}
                              className={cn("py-2 rounded-lg text-[12px] font-medium border capitalize transition-all",
                                settings.theme?.mode === m ? "bg-[#6c63ff] text-white border-[#6c63ff]" : "bg-[#2a2d35] text-[#9ca3af] border-[#3a3d47] hover:border-[#6c63ff]/50")}>
                              {m}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <ELabel>Primary Color</ELabel>
                        <div className="flex items-center gap-2">
                          <input type="color" value={settings.theme?.primaryColor || "#2F5DF2"}
                            onChange={(e) => setSettings({ ...settings, theme: { ...settings.theme!, primaryColor: (e.target as HTMLInputElement).value } })}
                            className="w-9 h-8 rounded-lg border border-[#3a3d47] cursor-pointer p-0.5 bg-[#2a2d35]" />
                          <EInput value={settings.theme?.primaryColor || "#2F5DF2"}
                            onChange={(e) => setSettings({ ...settings, theme: { ...settings.theme!, primaryColor: (e.target as HTMLInputElement).value } })}
                            className="font-mono flex-1" />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <ELabel>Font Family</ELabel>
                        <ESelect value={settings.theme?.fontFamily || "Inter"}
                          onChange={(e) => setSettings({ ...settings, theme: { ...settings.theme!, fontFamily: (e.target as HTMLSelectElement).value as FormTheme["fontFamily"] } })}>
                          {["Inter","Roboto","Poppins","System"].map(f => <option key={f} value={f}>{f}</option>)}
                        </ESelect>
                      </div>
                      <EDivider />
                      <div className="space-y-1">
                        <ELabel>Form Background Color</ELabel>
                        <div className="flex items-center gap-2">
                          <input type="color" value={settings.theme?.backgroundColor || "#ffffff"}
                            onChange={(e) => setSettings({ ...settings, theme: { ...settings.theme!, backgroundColor: (e.target as HTMLInputElement).value } })}
                            className="w-9 h-8 rounded-lg border border-[#3a3d47] cursor-pointer p-0.5 bg-[#2a2d35]" />
                          <EInput value={settings.theme?.backgroundColor || ""}
                            onChange={(e) => setSettings({ ...settings, theme: { ...settings.theme!, backgroundColor: (e.target as HTMLInputElement).value } })}
                            placeholder="e.g. #ffffff or transparent" className="flex-1" />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <ELabel>Label Color</ELabel>
                        <div className="flex items-center gap-2">
                          <input type="color" value={settings.theme?.labelColor || "#16181d"}
                            onChange={(e) => setSettings({ ...settings, theme: { ...settings.theme!, labelColor: (e.target as HTMLInputElement).value } })}
                            className="w-9 h-8 rounded-lg border border-[#3a3d47] cursor-pointer p-0.5 bg-[#2a2d35]" />
                          <EInput value={settings.theme?.labelColor || ""}
                            onChange={(e) => setSettings({ ...settings, theme: { ...settings.theme!, labelColor: (e.target as HTMLInputElement).value } })}
                            placeholder="e.g. #16181d" className="flex-1" />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <ELabel>Label Font Size</ELabel>
                        <EInput value={settings.theme?.labelSize || ""} onChange={(e) => setSettings({ ...settings, theme: { ...settings.theme!, labelSize: (e.target as HTMLInputElement).value } })} placeholder="e.g. 13px" className="font-mono" />
                      </div>
                      <EDivider />
                      <div className="space-y-1">
                        <ELabel>Input Border</ELabel>
                        <EInput value={settings.theme?.inputBorder || ""} onChange={(e) => setSettings({ ...settings, theme: { ...settings.theme!, inputBorder: (e.target as HTMLInputElement).value } })} placeholder="e.g. 1px solid #E5E7EB" className="font-mono" />
                        <p className="text-[11px] text-[#6b7280] mt-1">Standard CSS border value</p>
                      </div>
                      <div className="flex items-center justify-between py-1">
                        <div>
                          <p className="text-[13px] font-medium text-[#e2e8f0]">Input Shadows</p>
                          <p className="text-[11px] text-[#6b7280]">Add subtle shadows to inputs</p>
                        </div>
                        <EToggle checked={settings.theme?.inputShadow || false} onChange={() => setSettings({ ...settings, theme: { ...settings.theme!, inputShadow: !settings.theme?.inputShadow } })} />
                      </div>
                      <EDivider />
                      <div className="space-y-1">
                        <ELabel>Form Max Width</ELabel>
                        <EInput value={settings.width || ""} onChange={(e) => setSettings({ ...settings, width: (e.target as HTMLInputElement).value })} placeholder="e.g. 600px, 100%" className="font-mono" />
                        <p className="text-[11px] text-[#6b7280] mt-1">CSS width value for the entire form</p>
                      </div>
                      <div className="space-y-1">
                        <ELabel>Field Spacing (Gap)</ELabel>
                        <EInput value={settings.spacing || ""} onChange={(e) => setSettings({ ...settings, spacing: (e.target as HTMLInputElement).value })} placeholder="e.g. 16px, 1.5rem" className="font-mono" />
                        <p className="text-[11px] text-[#6b7280] mt-1">Space between fields (CSS gap)</p>
                      </div>
                      <div className="space-y-1">
                        <ELabel>Progress Bar Position</ELabel>
                        <ESelect value={settings.progressPosition || "left"} onChange={(e) => setSettings({ ...settings, progressPosition: (e.target as HTMLSelectElement).value })}>
                          {["left","right","top","bottom"].map(pos => <option key={pos} value={pos} className="capitalize">{pos}</option>)}
                        </ESelect>
                        <p className="text-[11px] text-[#6b7280] mt-1">For multi-step forms</p>
                      </div>
                      <div className="space-y-1">
                        <ELabel>Button Radius</ELabel>
                        <div className="flex items-center gap-2">
                          <input type="range" min={0} max={30} step={1} value={settings.buttonRadius ?? 8}
                            onChange={(e) => setSettings({ ...settings, buttonRadius: Number((e.target as HTMLInputElement).value) })}
                            className="flex-1 accent-[#6c63ff]" />
                          <span className="text-[12px] text-[#9ca3af] w-8 text-right shrink-0">{settings.buttonRadius ?? 8}px</span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <ELabel>Custom CSS</ELabel>
                        <ETextarea value={settings.theme?.customCss || ""} onChange={(e) => setSettings({ ...settings, theme: { ...settings.theme!, customCss: (e.target as HTMLTextAreaElement).value } })} placeholder=".ff-input { border-radius: 0; }" rows={4} className="font-mono" />
                        <p className="text-[11px] text-[#6b7280] mt-1">Add your own CSS. The form wrapper is #ff-form.</p>
                      </div>
                    </div>
                  )}

                  {/* Spam */}
                  {formSettingsTab === "spam" && (
                    <div className="space-y-4">
                      <ESection>Spam Protection</ESection>
                      <div className="flex items-center justify-between py-1">
                        <div>
                          <p className="text-[13px] font-medium text-[#e2e8f0]">Honeypot Field</p>
                          <p className="text-[11px] text-[#6b7280]">Hidden field that traps bots</p>
                        </div>
                        <EToggle checked={settings.honeypot ?? true} onChange={() => setSettings({ ...settings, honeypot: !(settings.honeypot ?? true) })} />
                      </div>
                      <div className="flex items-center justify-between py-1 pt-3 border-t border-[#2a2d35]">
                        <div>
                          <p className="text-[13px] font-medium text-[#e2e8f0]">CAPTCHA</p>
                          <p className="text-[11px] text-[#6b7280]">Challenge for suspicious traffic</p>
                        </div>
                        <EToggle checked={settings.captcha ?? false} onChange={() => setSettings({ ...settings, captcha: !settings.captcha })} />
                      </div>
                      {settings.captcha && (
                        <div className="rounded-lg bg-amber-500/10 border border-amber-500/25 px-3 py-2.5 text-[12px] text-amber-300">
                          ⚠ CAPTCHA requires additional setup in your form backend.
                        </div>
                      )}
                      <div className="pt-4 mt-4 border-t border-[#2a2d35] space-y-2">
                        <ESection>Allowed Embed Domains</ESection>
                        <p className="text-[11px] text-[#6b7280] leading-relaxed">
                          Restrict which websites can embed and submit this form. Leave empty to allow all origins.
                        </p>
                        <ETextarea value={settings.allowedDomains || ""} onChange={(e) => setSettings({ ...settings, allowedDomains: (e.target as HTMLTextAreaElement).value })} placeholder={"https://mywebsite.com\nhttps://app.mywebsite.com"} rows={4} className="font-mono" />
                        <p className="text-[11px] text-[#6b7280]">One domain per line (include https://). Wildcard subdomains not supported.</p>
                        {settings.allowedDomains && (
                          <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/25 px-3 py-2.5 text-[12px] text-emerald-400">
                            ✓ Domain restrictions active.
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Notifications */}
                  {formSettingsTab === "notifications" && (
                    <div className="space-y-4">
                      <ESection>Email Notifications</ESection>
                      <div className="space-y-1"><ELabel>CC Emails</ELabel>
                        <EInput value={settings.notifications?.ccEmails || ""} onChange={(e) => setSettings({ ...settings, notifications: { ...settings.notifications!, ccEmails: (e.target as HTMLInputElement).value } })} placeholder="cc@example.com, another@example.com" />
                        <p className="text-[11px] text-[#6b7280] mt-1">Comma-separated list of email addresses to CC on each submission</p>
                      </div>
                      <div className="space-y-1 pt-3 border-t border-[#2a2d35]"><ELabel>Reply-To</ELabel>
                        <EInput value={settings.notifications?.replyTo || ""} onChange={(e) => setSettings({ ...settings, notifications: { ...settings.notifications!, replyTo: (e.target as HTMLInputElement).value } })} placeholder="support@yourcompany.com" />
                        <p className="text-[11px] text-[#6b7280] mt-1">Email address replies to notifications will go to</p>
                      </div>
                    </div>
                  )}

                  {/* Limits */}
                  {formSettingsTab === "limits" && (
                    <div className="space-y-4">
                      <ESection>Submission Limits</ESection>
                      <div className="space-y-1"><ELabel>Max Submissions</ELabel>
                        <EInput type="number" value={settings.limits?.maxSubmissions || ""} onChange={(e) => setSettings({ ...settings, limits: { ...settings.limits!, maxSubmissions: (e.target as HTMLInputElement).value ? Number((e.target as HTMLInputElement).value) : "" } })} placeholder="Unlimited" />
                        <p className="text-[11px] text-[#6b7280] mt-1">Form closes after this many submissions</p>
                      </div>
                      <div className="space-y-1 pt-3 border-t border-[#2a2d35]"><ELabel>Accept from</ELabel>
                        <EInput type="date" value={settings.limits?.windowStart || ""} onChange={(e) => setSettings({ ...settings, limits: { ...settings.limits!, windowStart: (e.target as HTMLInputElement).value } })} />
                      </div>
                      <div className="space-y-1"><ELabel>Accept until</ELabel>
                        <EInput type="date" value={settings.limits?.windowEnd || ""} onChange={(e) => setSettings({ ...settings, limits: { ...settings.limits!, windowEnd: (e.target as HTMLInputElement).value } })} />
                        <p className="text-[11px] text-[#6b7280] mt-1">Leave blank for no date restriction</p>
                      </div>
                    </div>
                  )}

                </div>
              </div>
            )}

          </div>
        </aside>
      </div>

      {/* DragOverlay ghost */}
      <DragOverlay>
        {activeDragType && (() => {
          const ft = FIELD_TYPES.find(f => f.type === activeDragType)
          if (!ft) return null
          const grads: Record<string,string> = { basic:"from-blue-500 to-blue-700", advanced:"from-violet-500 to-violet-700", selection:"from-teal-500 to-teal-700", layout:"from-slate-500 to-slate-700", smart:"from-rose-500 to-rose-700" }
          return (
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#1e2128] border border-[#6c63ff]/60 shadow-2xl pointer-events-none opacity-95 min-w-[180px]">
              <div className={cn("w-9 h-9 rounded-xl bg-gradient-to-br flex items-center justify-center shrink-0", grads[ft.category] || "from-zinc-500 to-zinc-700")}>
                <ft.icon className="w-4 h-4 text-white" />
              </div>
              <span className="text-[13px] font-semibold text-[#e2e8f0]">{ft.label}</span>
            </div>
          )
        })()}
      </DragOverlay>
      </DndContext>

      {/* Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4 sm:p-8 backdrop-blur-[2px]"
          onClick={() => setPreviewOpen(false)}>
          <div className="bg-background rounded-[16px] w-full max-w-[540px] max-h-[88vh] overflow-hidden flex flex-col shadow-2xl border border-border"
            onClick={(e) => e.stopPropagation()}>
            <div className="px-5 py-3.5 border-b border-border flex items-center justify-between shrink-0 bg-background">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-muted-foreground" />
                <span className="text-[13px] font-semibold text-foreground">Preview</span>
                <span className="text-[11px] bg-border-soft text-muted-foreground px-2 py-0.5 rounded-full">Read-only</span>
              </div>
              <button onClick={() => { setPreviewOpen(false); setPreviewCountry("") }}
                className="text-[12px] text-muted-foreground hover:text-foreground px-3 py-1.5 hover:bg-border-soft rounded-[6px] transition-colors">
                Close esc
              </button>
            </div>
            <div className="p-6 overflow-y-auto bg-gradient-to-br from-slate-50 to-blue-50/20">
              <div className="bg-background rounded-[12px] border border-border shadow-sm p-6"
                data-theme={settings.theme?.mode || "light"}
                style={settings.theme?.mode === "light" ? { colorScheme: "light" } : { colorScheme: "dark" }}>
                <h2 className="text-[18px] font-bold text-foreground mb-1">{formName}</h2>
                <p className="text-[13px] text-muted-foreground mb-5">We&apos;d love to hear from you. Fill out the form below.</p>
                <div className="grid grid-cols-2 gap-4">
                  {fields.map((field) => {
                    if (field.type === "divider") return <div key={field.id} className="col-span-2 border-t border-border" />
                    if (field.type === "heading") return <h3 key={field.id} className="col-span-2 text-[16px] font-semibold text-foreground">{field.label}</h3>
                    if (field.type === "paragraph") return <p key={field.id} className="col-span-2 text-[13px] text-muted-foreground leading-relaxed">{field.label}</p>
                    if (field.type === "spacer") return <div key={field.id} className="col-span-2" style={{ height: `${field.min || 24}px` }} />
                    if (field.type === "html") return <div key={field.id} className="col-span-2 text-[13px] text-muted-foreground" dangerouslySetInnerHTML={{ __html: field.htmlContent || "" }} />
                    if (field.type === "image") return field.imageUrl ? <img key={field.id} src={field.imageUrl} alt={field.label} className="col-span-2 max-w-full rounded-[8px]" /> : null
                    if (field.type === "video") return field.videoUrl ? (
                      <div key={field.id} className="col-span-2 aspect-video rounded-[8px] overflow-hidden bg-black/80 flex items-center justify-center">
                        <Video className="w-10 h-10 text-primary-foreground/50" />
                      </div>
                    ) : null
                    return (
                      <div key={field.id} className={field.width === "half" ? "col-span-1" : "col-span-2"}>
                        <label className="text-[13px] font-medium text-foreground mb-1.5 block">
                          {field.label}{field.required && <span className="text-danger ml-0.5">*</span>}
                        </label>
                        {field.type === "textarea" ? <Textarea placeholder={field.placeholder} rows={3} />
                          : field.type === "dropdown" ? (
                            <select className="flex h-9 w-full rounded-[8px] border border-border bg-background px-3 text-[13px]">
                              <option value="">{field.placeholder || "Select an option"}</option>
                              {field.options?.map(o => <option key={o} value={o}>{o}</option>)}
                            </select>
                          ) : field.type === "checkbox" ? (
                            <label className="flex items-center gap-2.5 text-[13px] text-muted-foreground cursor-pointer">
                              <input type="checkbox" className="w-4 h-4 rounded accent-accent" />
                              {field.placeholder || "Check this option"}
                            </label>
                          ) : field.type === "radio" ? (
                            <div className="space-y-2">
                              {(field.options?.length ? field.options : ["Option 1","Option 2"]).map(opt => (
                                <label key={opt} className="flex items-center gap-2.5 text-[13px] text-muted-foreground cursor-pointer">
                                  <input type="radio" name={field.id} className="accent-accent" /> {opt}
                                </label>
                              ))}
                            </div>
                          ) : field.type === "multi_select" ? (
                            <div className="space-y-2">
                              {(field.options?.length ? field.options : ["Option 1","Option 2"]).map(opt => (
                                <label key={opt} className="flex items-center gap-2.5 text-[13px] text-muted-foreground cursor-pointer">
                                  <input type="checkbox" name={field.id} className="accent-accent" /> {opt}
                                </label>
                              ))}
                            </div>
                          ) : field.type === "button_group" ? (
                            <div className="flex flex-wrap gap-2">
                              {(field.options?.length ? field.options : ["Option 1","Option 2"]).map(opt => (
                                <button key={opt} type="button" className="px-4 py-2 rounded-full border-2 border-border text-[13px] text-muted-foreground hover:border-primary hover:text-primary transition-all">{opt}</button>
                              ))}
                            </div>
                          ) : field.type === "rating" ? (
                            <div className="flex gap-1">
                              {Array.from({ length: field.starCount || 5 }).map((_, i) => <Star key={i} className="w-7 h-7 text-border-line hover:text-yellow-400 cursor-pointer" />)}
                            </div>
                          ) : field.type === "slider" ? (
                            <div className="space-y-1">
                              <input type="range" min={field.min ?? 0} max={field.max ?? 100} step={field.stepSize ?? 1} className="w-full accent-accent" />
                              <div className="flex justify-between text-[11px] text-muted-foreground"><span>{field.min ?? 0}</span><span>{field.max ?? 100}</span></div>
                            </div>
                          ) : field.type === "signature" ? (
                            <div className="border-2 border-dashed border-border rounded-[8px] p-8 text-center">
                              <PenLine className="w-5 h-5 mx-auto text-muted-foreground mb-1" />
                              <p className="text-[12px] text-muted-foreground">Sign here</p>
                            </div>
                          ) : field.type === "otp" ? (
                            <div className="flex gap-2">
                              {Array.from({ length: field.otpLength || 6 }).map((_, i) => (
                                <input key={i} type="text" maxLength={1} className="w-10 h-10 text-center rounded-[8px] border-2 border-border text-[16px] font-bold" />
                              ))}
                            </div>
                          ) : field.type === "address" ? (
                            <div className="space-y-2">
                              <Input placeholder="Street address" />
                              <div className="grid grid-cols-2 gap-2"><Input placeholder="City" /><Input placeholder="State" /></div>
                              <Input placeholder="ZIP / Postal code" />
                            </div>
                          ) : field.type === "name" ? (
                            <div className="grid grid-cols-2 gap-2"><Input placeholder="First name" /><Input placeholder="Last name" /></div>
                          ) : field.type === "country" ? (
                            <select className="flex h-9 w-full rounded-[8px] border border-border bg-background px-3 text-[13px]"
                              onChange={(e) => setPreviewCountry(e.target.value)}>
                              <option value="">Select country</option>
                              {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                          ) : field.type === "state" ? (
                            <select className="flex h-9 w-full rounded-[8px] border border-border bg-background px-3 text-[13px]">
                              <option value="">Select state / province</option>
                              {(() => {
                                const map: Record<string, string[]> = {
                                  "United States": US_STATES,
                                  "India": ["Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal"],
                                  "Canada": ["Alberta","British Columbia","Manitoba","New Brunswick","Newfoundland and Labrador","Nova Scotia","Ontario","Prince Edward Island","Quebec","Saskatchewan"],
                                }
                                const states = map[previewCountry] || map["United States"]
                                return states.map(s => <option key={s} value={s}>{s}</option>)
                              })()}
                            </select>
                          ) : field.type === "file" ? (
                            <div className="border-2 border-dashed border-border rounded-[8px] p-5 text-center">
                              <Upload className="w-5 h-5 mx-auto text-muted-foreground mb-1.5" />
                              <p className="text-[12px] text-muted-foreground">Click or drag file to upload</p>
                            </div>
                          ) : field.type === "color" ? (
                            <div className="flex items-center gap-2"><input type="color" className="w-9 h-9 rounded-[7px] border border-border" defaultValue="#000000" /><Input defaultValue="#000000" className="w-32 font-mono text-[12px]" /></div>
                          ) : field.type === "password" ? (
                            <Input type="password" placeholder={field.placeholder || "••••••••"} />
                          ) : (
                            <Input placeholder={field.placeholder} type={
                              field.type === "email" ? "email" : field.type === "number" ? "number" :
                              field.type === "date" ? "date" : field.type === "time" ? "time" : "text"
                            } />
                          )}
                        {field.helpText && <p className="text-[12px] text-muted-foreground mt-1">{field.helpText}</p>}
                      </div>
                    )
                  })}
                </div>
                <button className="w-full h-10 rounded-[8px] text-[13px] font-semibold text-primary-foreground mt-6"
                  style={{ backgroundColor: settings.buttonColor || "#2F5DF2" }}>
                  {settings.buttonText || "Submit"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Embed Code Modal */}
      <Dialog open={embedOpen} onOpenChange={(open) => !open && setEmbedOpen(false)}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Embed &ldquo;{formName}&rdquo;</DialogTitle>
            <DialogDescription>Paste this snippet into your website. Works on any HTML page.</DialogDescription>
          </DialogHeader>
          {(() => {
            const origin = typeof window !== "undefined" ? window.location.origin : ""
            const snippets: Record<string, string> = {
              script: `<div id="formflow-${formId}"></div>\n<script src="${origin}/embed.js"></script>\n<script>\n  FormFlow.init({ formId: "${formId}" });\n</script>`,
              direct: `<script src="${origin}/f/${formId}.js"></script>`,
              element: `<script src="${origin}/embed.js"></script>\n<form-flow form="${formId}" host="${origin}"></form-flow>`,
            }
            const current = snippets[embedMode]
            const copyEmbed = () => {
              navigator.clipboard.writeText(current)
              setEmbedCopied(true)
              addToast({ type: "success", title: "Embed code copied!" })
              setTimeout(() => setEmbedCopied(false), 1500)
            }
            return (
              <div className="space-y-4 py-2">
                {status !== "published" && (
                  <div className="rounded-[8px] bg-warning-soft border border-warning/25 px-3.5 py-2.5 text-[12.5px] text-foreground flex items-start gap-2">
                    <span className="text-warning mt-0.5">⚠</span>
                    <span>This form is not published yet. Publish it first so the embed can load.</span>
                  </div>
                )}
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">Embed method</p>
                  <div className="flex gap-1.5 bg-background rounded-[8px] p-1 border border-border">
                    {(["script", "direct", "element"] as const).map(m => (
                      <button key={m} onClick={() => setEmbedMode(m)}
                        className={cn("flex-1 px-2 py-1.5 rounded-[6px] text-[11.5px] font-medium transition-colors",
                          embedMode === m ? "bg-background shadow-sm text-primary border border-border" : "text-muted-foreground hover:text-foreground"
                        )}>
                        {m === "script" ? "Script" : m === "direct" ? "Direct" : "Web Component"}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="relative rounded-[10px] bg-[#14161C] text-[#C9D1E0] p-4 font-mono text-[11.5px] leading-[1.7] overflow-x-auto border border-[#22242C]">
                  <button onClick={copyEmbed}
                    className="absolute top-2.5 right-2.5 flex items-center gap-1.5 rounded-[6px] bg-[#1E2028] border border-[#33353E] px-2.5 py-1 text-[11px] text-[#C9D1E0] hover:bg-[#2b2d36] transition-colors">
                    {embedCopied ? <><Check className="w-3 h-3 text-green-400" /> Copied!</> : <><Copy className="w-3 h-3" /> Copy</>}
                  </button>
                  <pre className="whitespace-pre-wrap pr-16">{current}</pre>
                </div>
                <div className="flex items-center justify-between">
                  <a href={`/forms/${formId}`} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[12px] text-primary hover:text-primary transition-colors">
                    <ExternalLink className="w-3.5 h-3.5" /> Preview form in new tab
                  </a>
                  <span className="text-[11px] text-muted-foreground">form id: {formId}</span>
                </div>
              </div>
            )
          })()}
        </DialogContent>
      </Dialog>

      {/* Insert-after picker modal */}
      <Dialog open={insertAfterIndex !== null} onOpenChange={(open) => !open && setInsertAfterIndex(null)}>
        <DialogContent className="max-w-sm sm:max-w-sm overflow-hidden p-0 gap-0">
          <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
            <p className="text-[13px] font-semibold text-foreground">Insert field after position {(insertAfterIndex ?? 0) + 1}</p>
          </div>
          <div className="p-4 max-h-[60vh] overflow-y-auto">
            {CATEGORIES.map(cat => (
              <div key={cat.id} className="mb-3">
                <p className="text-[10.5px] font-semibold uppercase tracking-widest text-muted-foreground mb-1.5">{cat.label}</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {FIELD_TYPES.filter(f => f.category === cat.id).map(ft => (
                    <button key={ft.type} onClick={() => { if(insertAfterIndex !== null) addField(ft.type, insertAfterIndex) }}
                      className="flex items-center gap-2 px-2.5 py-2 rounded-[7px] border border-transparent hover:border-primary/30 hover:bg-accent-soft/50 text-left transition-all">
                      <span className={cn("flex items-center justify-center w-6 h-6 rounded-[6px] shrink-0", ft.bg)}>
                        <ft.icon className={cn("w-3 h-3", ft.color)} />
                      </span>
                      <span className="text-[11.5px] font-medium text-muted-foreground">{ft.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

    </div>
  )
}
