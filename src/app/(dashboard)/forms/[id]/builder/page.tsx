"use client"

import { useEffect, useRef, useState } from "react"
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

// ─── Field type definitions ─────────────────────────────────────────────────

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
  // type-specific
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

      {field.type === "textarea" && (
        <Textarea placeholder={field.placeholder} readOnly className="pointer-events-none bg-background resize-none" rows={3} />
      )}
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

// ─── Sortable Field Component ────────────────────────────────────────────────

function SortableField({
  field,
  isSelected,
  onSelect,
  onInsertAfter,
  onRemove,
  currentStep,
}: {
  field: FormField
  isSelected: boolean
  onSelect: () => void
  onInsertAfter?: () => void
  onRemove?: () => void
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
          <div className="absolute top-2 right-9 px-1.5 py-0.5 rounded-full bg-background border border-border text-[10px] text-muted-foreground font-medium shadow-sm pointer-events-none z-10">
            {ft.label}
          </div>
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
            className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary text-primary-foreground text-[10px] font-medium shadow hover:bg-primary/90 transition-colors opacity-0 group-hover:opacity-100"
            style={{ opacity: hovered ? 1 : 0 }}
          >
            <Plus className="w-2.5 h-2.5" /> Insert
          </button>
        </div>
      )}
    </div>
  )
}

// ─── Main Builder Page ───────────────────────────────────────────────────────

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
  const [fieldsA, setFieldsA] = useState<FormField[]>(DEFAULT_FIELDS)
  const [fieldsB, setFieldsB] = useState<FormField[]>([])
  const [abTestEnabled, setAbTestEnabled] = useState(false)
  const [activeVariant, setActiveVariant] = useState<"A" | "B">("A")
  const [tenantPlan, setTenantPlan] = useState<string>("free")
  
  const fields = activeVariant === "A" ? fieldsA : fieldsB
  const setFields = activeVariant === "A" ? setFieldsA : setFieldsB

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

  const [leftPanelWidth, setLeftPanelWidth] = useState(240)
  const [rightPanelWidth, setRightPanelWidth] = useState(288)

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
        setFieldsA(loadedFields)
        
        const loadedFieldsB = (Array.isArray(form.fieldsB) && form.fieldsB.length > 0)
          ? form.fieldsB.map((f: any) => ({ step: 1, ...f }))
          : DEFAULT_FIELDS
        setFieldsB(loadedFieldsB)

        setAbTestEnabled(form.abTestEnabled || false)
        if (form.tenant?.plan) {
          setTenantPlan(form.tenant.plan)
        }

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
  }

  const updateField = (id: string, updates: Partial<FormField>) => {
    setFields(fields.map(f => f.id === id ? { ...f, ...updates } : f))
  }

  const removeField = (id: string) => {
    setFields(fields.filter(f => f.id !== id))
    if (selectedField === id) setSelectedField(null)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (over && active.id !== over.id) {
      setFields(items => {
        const oldIndex = items.findIndex(i => i.id === active.id)
        const newIndex = items.findIndex(i => i.id === over.id)
        return arrayMove(items, oldIndex, newIndex)
      })
    }
  }

  const addStep = () => {
    const newStep = totalSteps + 1
    setCurrentStep(newStep)
  }

  const persist = async () => {
    await saveFormSchema(formId, fieldsA, settings, formName, fieldsB, abTestEnabled)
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

  // ─── Loading / Not found ─────────────────────────────────────────────────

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

  const CATEGORIES = [
    { id: "basic",     label: "Basic",     count: FIELD_TYPES.filter(f => f.category === "basic").length },
    { id: "advanced",  label: "Advanced",  count: FIELD_TYPES.filter(f => f.category === "advanced").length },
    { id: "selection", label: "Selection", count: FIELD_TYPES.filter(f => f.category === "selection").length },
    { id: "layout",    label: "Layout",    count: FIELD_TYPES.filter(f => f.category === "layout").length },
    { id: "smart",     label: "Smart",     count: FIELD_TYPES.filter(f => f.category === "smart").length },
  ]

  const showingFormSettings = rightTab === "form"
  const showingFieldPanel = !showingFormSettings && selected

  // ─── Main render ─────────────────────────────────────────────────────────

  return (
    <div className="fixed inset-0 bg-background flex flex-col z-50">

      {/* ── Topbar ────────────────────────────────────────────────────────── */}
      <header className="h-14 border-b border-border bg-background/95 backdrop-blur-sm flex items-center justify-between px-4 shrink-0 shadow-sm">
        <div className="flex items-center gap-3 min-w-0">
          <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-foreground shrink-0 -ml-1" onClick={() => router.push("/forms")}>
            <ArrowLeft className="w-4 h-4" /><span className="hidden sm:inline">Back</span>
          </Button>
          <div className="h-5 w-px bg-border-line shrink-0" />
          <div className="flex items-center gap-2 min-w-0">
            <input
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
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

      {/* ── Body ──────────────────────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">

        {/* ── Left: Field Palette ───────────────────────────────────────── */}
        <aside className="border-r border-border bg-background overflow-y-auto shrink-0 flex flex-col relative group" style={{ width: leftPanelWidth }}>
          <div
            className="absolute top-0 right-0 w-1.5 h-full cursor-col-resize z-50 hover:bg-primary/20 active:bg-primary/50 transition-colors"
            onMouseDown={(e) => {
              e.preventDefault();
              const startX = e.clientX;
              const startWidth = leftPanelWidth;
              const onMouseMove = (moveEvent: MouseEvent) => {
                const newWidth = Math.max(160, Math.min(400, startWidth + (moveEvent.clientX - startX)));
                setLeftPanelWidth(newWidth);
              };
              const onMouseUp = () => {
                document.removeEventListener('mousemove', onMouseMove);
                document.removeEventListener('mouseup', onMouseUp);
              };
              document.addEventListener('mousemove', onMouseMove);
              document.addEventListener('mouseup', onMouseUp);
            }}
          />
          <div className="px-4 pt-4 pb-3 border-b border-border shrink-0">
            <h3 className="text-[12px] font-semibold text-foreground tracking-wide">Field Palette</h3>
            <p className="text-[11px] text-muted-foreground mt-0.5">Click to add · {fields.length} fields total</p>
          </div>

          {/* Category tabs */}
          <div className="overflow-x-auto border-b border-border shrink-0">
            <div className="flex min-w-max">
              {CATEGORIES.map((cat) => (
                <button key={cat.id} onClick={() => setPaletteTab(cat.id)}
                  className={cn("px-3 py-2 text-[11px] font-medium transition-colors relative whitespace-nowrap",
                    paletteTab === cat.id ? "text-primary border-b-2 border-primary -mb-px" : "text-muted-foreground hover:text-foreground"
                  )}>
                  {cat.label}
                  <span className={cn("ml-1 text-[9px] font-semibold px-1 py-0.5 rounded-full",
                    paletteTab === cat.id ? "bg-accent-soft text-primary" : "bg-border-soft text-muted-foreground")}>
                    {cat.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="px-3 py-3 space-y-1 flex-1 overflow-y-auto">
            {FIELD_TYPES.filter(f => f.category === paletteTab).map(ft => (
              <button key={ft.type} onClick={() => addField(ft.type)}
                className="flex items-center gap-3 w-full px-3 py-2.5 rounded-[8px] border border-transparent hover:border-primary/30 hover:bg-accent-soft/60 text-muted-foreground hover:text-primary transition-all group text-left">
                <span className={cn("flex items-center justify-center w-7 h-7 rounded-[7px] shrink-0 bg-transparent group-hover:bg-muted")}>
                  <ft.icon className={cn("w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground")} />
                </span>
                <p className="text-[12.5px] font-medium leading-tight group-hover:text-foreground">{ft.label}</p>
              </button>
            ))}
          </div>

          <div className="px-4 py-2.5 border-t border-border shrink-0 bg-background/50">
            <p className="text-[11px] text-muted-foreground text-center">{fields.length} {fields.length === 1 ? "field" : "fields"} in form</p>
          </div>
        </aside>

        {/* ── Center: Canvas ────────────────────────────────────────────── */}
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
            <div className="w-full max-w-[580px]">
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

                <div className="space-y-3">
                  {stepFields.length === 0 ? (
                    <div className="border-2 border-dashed border-border rounded-[12px] p-12 text-center bg-background/50">
                      <div className="w-12 h-12 rounded-full bg-border-soft flex items-center justify-center mx-auto mb-3">
                        <Layers className="w-6 h-6 text-muted-foreground" />
                      </div>
                      <p className="text-[14px] font-medium text-muted-foreground">No fields in this step</p>
                      <p className="text-[12px] text-muted-foreground mt-1">Click a field type in the palette to add one</p>
                    </div>
                  ) : (
                    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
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
                          />
                        ))}
                      </SortableContext>
                    </DndContext>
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

                {/* Submit button — single step */}
                {totalSteps === 1 && (
                  <div className="mt-8 pt-6 border-t border-dashed border-border">
                    <button className="w-full h-10 rounded-[8px] text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                      style={{ backgroundColor: settings.buttonColor || "#2F5DF2" }} tabIndex={-1}>
                      {settings.buttonText || "Submit"}
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-center gap-3 mt-4 pb-6">
                <span className="text-[11px] text-muted-foreground bg-background/80 border border-border rounded-full px-3 py-1">
                  {fields.length} {fields.length === 1 ? "field" : "fields"} total · {totalSteps} step{totalSteps !== 1 ? "s" : ""}
                </span>
              </div>
            </div>
          </div>
        </main>

        {/* ── Right Panel ───────────────────────────────────────────────── */}
        <aside className="border-l border-border bg-background overflow-y-auto shrink-0 flex flex-col relative group" style={{ width: rightPanelWidth }}>
          <div
            className="absolute top-0 left-0 w-1.5 h-full cursor-col-resize z-50 hover:bg-primary/20 active:bg-primary/50 transition-colors -ml-[3px]"
            onMouseDown={(e) => {
              e.preventDefault();
              const startX = e.clientX;
              const startWidth = rightPanelWidth;
              const onMouseMove = (moveEvent: MouseEvent) => {
                const newWidth = Math.max(200, Math.min(600, startWidth - (moveEvent.clientX - startX)));
                setRightPanelWidth(newWidth);
              };
              const onMouseUp = () => {
                document.removeEventListener('mousemove', onMouseMove);
                document.removeEventListener('mouseup', onMouseUp);
              };
              document.addEventListener('mousemove', onMouseMove);
              document.addEventListener('mouseup', onMouseUp);
            }}
          />

          {/* Tab bar */}
          <div className="flex border-b border-border shrink-0 overflow-x-auto">
            {selected ? (
              // Field selected: show Field / Logic / Style / Form Settings
              <>
                {([
                  { id: "field", label: "Field",    icon: Settings },
                  { id: "logic", label: "Logic",    icon: GitBranch },
                  { id: "style", label: "Style",    icon: Paintbrush },
                  { id: "form",  label: "Settings", icon: AlignJustify },
                ] as { id: typeof rightTab; label: string; icon: React.ComponentType<{className?: string}> }[]).map(tab => (
                  <button key={tab.id} onClick={() => setRightTab(tab.id)}
                    className={cn("flex-1 py-2.5 text-[11px] font-medium transition-colors relative flex flex-col items-center gap-0.5 min-w-[56px]",
                      rightTab === tab.id ? "text-primary border-b-2 border-primary -mb-px" : "text-muted-foreground hover:text-foreground"
                    )}>
                    <tab.icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                ))}
              </>
            ) : (
              // No field selected: just Field + Form Settings
              <>
                {([
                  { id: "field", label: "Field" },
                  { id: "form",  label: "Settings" },
                ] as { id: typeof rightTab; label: string }[]).map(tab => (
                  <button key={tab.id} onClick={() => setRightTab(tab.id)}
                    className={cn("flex-1 py-2.5 text-[12.5px] font-medium transition-colors relative",
                      rightTab === tab.id ? "text-primary border-b-2 border-primary -mb-px" : "text-muted-foreground hover:text-foreground"
                    )}>
                    {tab.label}
                  </button>
                ))}
              </>
            )}
          </div>

          <div className="flex-1 overflow-y-auto">

            {/* ── Field tab ────────────────────────────────────────────── */}
            {rightTab === "field" && selected && selected.type !== "divider" && (
              <div className="p-4 space-y-0">
                {/* Header */}
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-border">
                  <div className="flex items-center gap-2">
                    {(() => {
                      const ft = FIELD_TYPES.find(f => f.type === selected.type)
                      const Icon = ft ? ft.icon : Type
                      return (
                        <span className={cn("flex items-center justify-center w-7 h-7 rounded-[7px]", ft?.bg || "bg-border-soft")}>
                          <Icon className={cn("w-3.5 h-3.5", ft?.color || "text-muted-foreground")} />
                        </span>
                      )
                    })()}
                    <div>
                      <p className="text-[12px] font-semibold text-foreground capitalize">{selected.type.replace(/_/g, " ")} field</p>
                      <p className="text-[10.5px] text-muted-foreground">id: {selected.id}</p>
                    </div>
                  </div>
                  <button onClick={() => removeField(selected.id)}
                    className="p-1.5 rounded-[6px] text-muted-foreground hover:text-danger hover:bg-danger-soft transition-colors" title="Remove field">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-3.5">
                  <SectionLabel>Content</SectionLabel>
                  <div className="space-y-1.5">
                    <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Label</Label>
                    <Input value={selected.label} onChange={(e) => updateField(selected.id, { label: e.target.value })} className="bg-background" />
                  </div>
                  {!["heading","paragraph","spacer","html","image","video","signature","divider","calculated"].includes(selected.type) && (
                    <div className="space-y-1.5">
                      <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Placeholder</Label>
                      <Input value={selected.placeholder || ""} onChange={(e) => updateField(selected.id, { placeholder: e.target.value })} placeholder="e.g. Enter value here" className="bg-background" />
                    </div>
                  )}
                  {["text", "email", "url", "number", "phone"].includes(selected.type) && (
                    <div className="space-y-1.5">
                      <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Help Text</Label>
                      <Input value={selected.helpText || ""} onChange={(e) => updateField(selected.id, { helpText: e.target.value })} placeholder="Optional hint shown below field" className="bg-background" />
                    </div>
                  )}
                </div>

                <div className="space-y-1.5 pt-4 mt-4 border-t border-border">
                  <SectionLabel>Step Assignment</SectionLabel>
                  <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Step Number</Label>
                  <Input type="number" min={1} max={20} value={selected.step || 1} onChange={(e) => updateField(selected.id, { step: Number(e.target.value) || 1 })} className="bg-background" />
                  <p className="text-[11px] text-muted-foreground">Fields with different steps create a multi-step form automatically.</p>
                </div>

                {/* Type-specific settings */}
                {(["radio","dropdown","multi_select","image_choice","button_group"].includes(selected.type)) && (
                  <div className="space-y-1.5 pt-4 mt-4 border-t border-border">
                    <SectionLabel>Options</SectionLabel>
                    <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Choices <span className="normal-case tracking-normal font-normal">(comma separated)</span></Label>
                    <Textarea
                      value={selected.options?.join(", ") || ""}
                      onChange={(e) => updateField(selected.id, { options: e.target.value.split(",").map(s => s.trim()).filter(Boolean) })}
                      className="bg-background resize-none" rows={3} placeholder="Option 1, Option 2, Option 3"
                    />
                    <p className="text-[11px] text-muted-foreground">{selected.options?.length || 0} option{(selected.options?.length || 0) !== 1 ? "s" : ""}</p>
                  </div>
                )}

                {selected.type === "rating" && (
                  <div className="space-y-1.5 pt-4 mt-4 border-t border-border">
                    <SectionLabel>Rating</SectionLabel>
                    <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Stars (1–10)</Label>
                    <Input type="number" min={1} max={10} value={selected.starCount || 5}
                      onChange={(e) => updateField(selected.id, { starCount: Number(e.target.value) })} className="bg-background" />
                  </div>
                )}

                {selected.type === "slider" && (
                  <div className="space-y-2.5 pt-4 mt-4 border-t border-border">
                    <SectionLabel>Slider Range</SectionLabel>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="space-y-1">
                        <Label className="text-[11px] text-muted-foreground">Min</Label>
                        <Input type="number" value={selected.min ?? 0} onChange={(e) => updateField(selected.id, { min: Number(e.target.value) })} className="bg-background" />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[11px] text-muted-foreground">Max</Label>
                        <Input type="number" value={selected.max ?? 100} onChange={(e) => updateField(selected.id, { max: Number(e.target.value) })} className="bg-background" />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[11px] text-muted-foreground">Step</Label>
                        <Input type="number" value={selected.stepSize ?? 1} onChange={(e) => updateField(selected.id, { stepSize: Number(e.target.value) })} className="bg-background" />
                      </div>
                    </div>
                  </div>
                )}



                {selected.type === "spacer" && (
                  <div className="space-y-1.5 pt-4 mt-4 border-t border-border">
                    <SectionLabel>Spacer Height (px)</SectionLabel>
                    <Input type="number" min={4} max={200} value={selected.min || 24}
                      onChange={(e) => updateField(selected.id, { min: Number(e.target.value) })} className="bg-background" />
                  </div>
                )}

                {selected.type === "html" && (
                  <div className="space-y-1.5 pt-4 mt-4 border-t border-border">
                    <SectionLabel>HTML Content</SectionLabel>
                    <Textarea value={selected.htmlContent || ""} onChange={(e) => updateField(selected.id, { htmlContent: e.target.value })}
                      className="bg-background resize-none font-mono text-[11px]" rows={5} placeholder="<p>Your HTML here</p>" />
                  </div>
                )}

                {(selected.type === "image") && (
                  <div className="space-y-1.5 pt-4 mt-4 border-t border-border">
                    <SectionLabel>Image URL</SectionLabel>
                    <Input value={selected.imageUrl || ""} onChange={(e) => updateField(selected.id, { imageUrl: e.target.value })} placeholder="https://…" className="bg-background" />
                  </div>
                )}

                {selected.type === "video" && (
                  <div className="space-y-1.5 pt-4 mt-4 border-t border-border">
                    <SectionLabel>Video URL</SectionLabel>
                    <Input value={selected.videoUrl || ""} onChange={(e) => updateField(selected.id, { videoUrl: e.target.value })} placeholder="https://youtube.com/…" className="bg-background" />
                  </div>
                )}

                {selected.type === "calculated" && (
                  <div className="space-y-1.5 pt-4 mt-4 border-t border-border">
                    <SectionLabel>Formula</SectionLabel>
                    <Input value={selected.formula || ""} onChange={(e) => updateField(selected.id, { formula: e.target.value })} placeholder="{field_a} + {field_b}" className="bg-background font-mono text-[12px]" />
                    <p className="text-[11px] text-muted-foreground">Reference other fields by their id: {"{"} field_id {"}"}</p>
                  </div>
                )}

                {selected.type === "payment" && (
                  <div className="space-y-3 pt-4 mt-4 border-t border-border">
                    <SectionLabel>Payment Settings</SectionLabel>
                    <div className="space-y-1.5">
                      <Label className="text-[11px] text-muted-foreground">Gateway</Label>
                      <select
                        value={selected.paymentGateway || "stripe"}
                        onChange={(e) => updateField(selected.id, { paymentGateway: e.target.value as "stripe" | "razorpay" })}
                        className="w-full h-8 rounded-[7px] border border-border bg-background px-2 text-[12px] text-foreground">
                        <option value="stripe">Stripe</option>
                        <option value="razorpay">Razorpay</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[11px] text-muted-foreground">Currency</Label>
                      <select
                        value={selected.paymentCurrency || "USD"}
                        onChange={(e) => updateField(selected.id, { paymentCurrency: e.target.value })}
                        className="w-full h-8 rounded-[7px] border border-border bg-background px-2 text-[12px] text-foreground">
                        <option value="USD">USD ($)</option>
                        <option value="INR">INR (₹)</option>
                        <option value="EUR">EUR (€)</option>
                        <option value="GBP">GBP (£)</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[11px] text-muted-foreground">Amount (Fixed)</Label>
                      <Input type="number" min={1} value={selected.paymentAmount || 10} onChange={(e) => updateField(selected.id, { paymentAmount: Number(e.target.value) })} className="bg-background" />
                    </div>
                  </div>
                )}

                {/* Step assignment */}
                {totalSteps > 1 && (
                  <div className="space-y-1.5 pt-4 mt-4 border-t border-border">
                    <SectionLabel>Step Assignment</SectionLabel>
                    <div className="flex flex-wrap gap-1.5">
                      {Array.from({ length: totalSteps }).map((_, i) => {
                        const sn = i + 1
                        return (
                          <button key={sn} onClick={() => updateField(selected.id, { step: sn })}
                            className={cn("px-3 py-1 rounded-full text-[11px] font-medium border transition-all",
                              (selected.step || 1) === sn ? "bg-primary text-primary-foreground border-primary" : "bg-background text-muted-foreground border-border hover:border-primary/40")}>
                            Step {sn}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Behaviour */}
                {!["heading","paragraph","spacer","html","image","video","divider","calculated"].includes(selected.type) && (
                  <div className="pt-4 mt-4 border-t border-border space-y-3">
                    <SectionLabel>Behaviour</SectionLabel>
                    <div className="flex items-center justify-between py-1">
                      <div>
                        <p className="text-[13px] font-medium text-foreground">Required</p>
                        <p className="text-[11px] text-muted-foreground">Respondents must fill this</p>
                      </div>
                      <Toggle checked={selected.required} onChange={() => updateField(selected.id, { required: !selected.required })} />
                    </div>
                  </div>
                )}

                {/* Layout */}
                <div className="pt-4 mt-4 border-t border-border space-y-2.5">
                  <SectionLabel>Layout</SectionLabel>
                  <div className="grid grid-cols-2 gap-2">
                    {(["full", "half"] as const).map(w => (
                      <button key={w} onClick={() => updateField(selected.id, { width: w })}
                        className={cn("py-2 rounded-[7px] text-[12px] font-medium transition-all border",
                          selected.width === w ? "bg-primary text-primary-foreground border-primary shadow-sm" : "bg-background text-muted-foreground border-border hover:border-primary/50 hover:text-foreground")}>
                        {w === "full" ? "⬛ Full width" : "▬ Half width"}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── Logic tab ────────────────────────────────────────────── */}
            {rightTab === "logic" && selected && (
              <div className="p-4">
                <div className="flex items-center gap-2 mb-4">
                  <GitBranch className="w-4 h-4 text-primary" />
                  <div>
                    <p className="text-[13px] font-semibold text-foreground">Conditional Logic</p>
                    <p className="text-[11px] text-muted-foreground">Show this field only when conditions match</p>
                  </div>
                </div>

                {(selected.conditions || []).length === 0 ? (
                  <div className="border-2 border-dashed border-border rounded-[10px] p-5 text-center bg-background/50">
                    <GitBranch className="w-5 h-5 mx-auto text-muted-foreground mb-2" />
                    <p className="text-[12.5px] font-medium text-muted-foreground">No conditions yet</p>
                    <p className="text-[11.5px] text-muted-foreground mt-0.5">This field always shows</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {(selected.conditions || []).map((cond, idx) => (
                      <div key={idx} className="border border-border rounded-[8px] p-3 space-y-2 bg-background/50">
                        <div className="flex items-center justify-between">
                          <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Condition {idx + 1}</p>
                          <button onClick={() => {
                            const newConds = (selected.conditions || []).filter((_, i) => i !== idx)
                            updateField(selected.id, { conditions: newConds })
                          }} className="text-muted-foreground hover:text-danger transition-colors">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-[11px] text-muted-foreground">When field</Label>
                          <select
                            value={cond.fieldId}
                            onChange={(e) => {
                              const newConds = [...(selected.conditions || [])]
                              newConds[idx] = { ...newConds[idx], fieldId: e.target.value }
                              updateField(selected.id, { conditions: newConds })
                            }}
                            className="w-full h-8 rounded-[7px] border border-border bg-background px-2 text-[12px] text-foreground">
                            <option value="">— select field —</option>
                            {fields.filter(f => f.id !== selected.id).map(f => (
                              <option key={f.id} value={f.id}>{f.label} ({f.id})</option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-[11px] text-muted-foreground">Operator</Label>
                          <select
                            value={cond.operator}
                            onChange={(e) => {
                              const newConds = [...(selected.conditions || [])]
                              newConds[idx] = { ...newConds[idx], operator: e.target.value as FieldCondition["operator"] }
                              updateField(selected.id, { conditions: newConds })
                            }}
                            className="w-full h-8 rounded-[7px] border border-border bg-background px-2 text-[12px] text-foreground">
                            <option value="equals">equals</option>
                            <option value="not_equals">does not equal</option>
                            <option value="contains">contains</option>
                            <option value="is_empty">is empty</option>
                            <option value="is_not_empty">is not empty</option>
                          </select>
                        </div>
                        {!["is_empty","is_not_empty"].includes(cond.operator) && (
                          <div className="space-y-1.5">
                            <Label className="text-[11px] text-muted-foreground">Value</Label>
                            <Input
                              value={cond.value}
                              onChange={(e) => {
                                const newConds = [...(selected.conditions || [])]
                                newConds[idx] = { ...newConds[idx], value: e.target.value }
                                updateField(selected.id, { conditions: newConds })
                              }}
                              placeholder="Value to match"
                              className="bg-background h-8 text-[12px]"
                            />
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
                  className="mt-3 flex items-center gap-1.5 w-full py-2 rounded-[8px] border border-dashed border-primary/40 text-primary text-[12.5px] font-medium hover:bg-accent-soft/40 transition-colors justify-center"
                >
                  <Plus className="w-3.5 h-3.5" /> Add condition
                </button>

                {(selected.conditions || []).length > 0 && (
                  <div className="mt-3 p-3 rounded-[8px] bg-accent-soft/20 border border-primary/20">
                    <p className="text-[11px] text-muted-foreground">
                      <span className="font-semibold text-primary">"{selected.label}"</span> will only show if ALL conditions above are met.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* ── Style tab ────────────────────────────────────────────── */}
            {rightTab === "style" && selected && (
              <div className="p-4 space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <Paintbrush className="w-4 h-4 text-primary" />
                  <div>
                    <p className="text-[13px] font-semibold text-foreground">Field Style</p>
                    <p className="text-[11px] text-muted-foreground">Custom appearance overrides</p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <SectionLabel>CSS Class</SectionLabel>
                  <Input
                    value={selected.style?.cssClass || ""}
                    onChange={(e) => updateField(selected.id, { style: { ...selected.style, cssClass: e.target.value } })}
                    placeholder="my-custom-class"
                    className="bg-background font-mono text-[12px]"
                  />
                  <p className="text-[11px] text-muted-foreground">Applied to the field wrapper element</p>
                </div>

                <div className="space-y-1.5 pt-3 border-t border-border">
                  <SectionLabel>Border Radius</SectionLabel>
                  <div className="flex items-center gap-2">
                    <Input
                      type="range" min={0} max={20} step={1}
                      value={parseInt(selected.style?.borderRadius || "8") || 8}
                      onChange={(e) => updateField(selected.id, { style: { ...selected.style, borderRadius: `${e.target.value}px` } })}
                      className="flex-1 accent-accent"
                    />
                    <span className="text-[12px] text-muted-foreground w-8 text-right shrink-0">
                      {selected.style?.borderRadius || "8px"}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 pt-3 border-t border-border">
                  <SectionLabel>Background Color</SectionLabel>
                  <div className="flex items-center gap-2.5">
                    <input
                      type="color"
                      value={selected.style?.backgroundColor || "#ffffff"}
                      onChange={(e) => updateField(selected.id, { style: { ...selected.style, backgroundColor: e.target.value } })}
                      className="w-9 h-9 rounded-[7px] border border-border cursor-pointer p-0.5 bg-white"
                    />
                    <Input
                      value={selected.style?.backgroundColor || "#ffffff"}
                      onChange={(e) => updateField(selected.id, { style: { ...selected.style, backgroundColor: e.target.value } })}
                      className="bg-background font-mono text-[12px]" placeholder="#ffffff" maxLength={7}
                    />
                    {selected.style?.backgroundColor && (
                      <button onClick={() => updateField(selected.id, { style: { ...selected.style, backgroundColor: undefined } })}
                        className="text-[11px] text-muted-foreground hover:text-danger transition-colors shrink-0">Clear</button>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5 pt-3 border-t border-border">
                  <SectionLabel>Border Color</SectionLabel>
                  <div className="flex items-center gap-2.5">
                    <input
                      type="color"
                      value={selected.style?.borderColor || "#e5e7eb"}
                      onChange={(e) => updateField(selected.id, { style: { ...selected.style, borderColor: e.target.value } })}
                      className="w-9 h-9 rounded-[7px] border border-border cursor-pointer p-0.5 bg-white"
                    />
                    <Input
                      value={selected.style?.borderColor || "#e5e7eb"}
                      onChange={(e) => updateField(selected.id, { style: { ...selected.style, borderColor: e.target.value } })}
                      className="bg-background font-mono text-[12px]" placeholder="#e5e7eb" maxLength={7}
                    />
                    {selected.style?.borderColor && (
                      <button onClick={() => updateField(selected.id, { style: { ...selected.style, borderColor: undefined } })}
                        className="text-[11px] text-muted-foreground hover:text-danger transition-colors shrink-0">Clear</button>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5 pt-3 border-t border-border">
                  <SectionLabel>Text Color</SectionLabel>
                  <div className="flex items-center gap-2.5">
                    <input
                      type="color"
                      value={selected.style?.textColor || "#16181d"}
                      onChange={(e) => updateField(selected.id, { style: { ...selected.style, textColor: e.target.value } })}
                      className="w-9 h-9 rounded-[7px] border border-border cursor-pointer p-0.5 bg-white"
                    />
                    <Input
                      value={selected.style?.textColor || "#16181d"}
                      onChange={(e) => updateField(selected.id, { style: { ...selected.style, textColor: e.target.value } })}
                      className="bg-background font-mono text-[12px]" placeholder="#16181d" maxLength={7}
                    />
                    {selected.style?.textColor && (
                      <button onClick={() => updateField(selected.id, { style: { ...selected.style, textColor: undefined } })}
                        className="text-[11px] text-muted-foreground hover:text-danger transition-colors shrink-0">Clear</button>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5 pt-3 border-t border-border">
                  <SectionLabel>Padding</SectionLabel>
                  <Input
                    value={selected.style?.padding || ""}
                    onChange={(e) => updateField(selected.id, { style: { ...selected.style, padding: e.target.value } })}
                    placeholder="e.g. 10px 12px"
                    className="bg-background font-mono text-[12px]"
                  />
                  <p className="text-[11px] text-muted-foreground">Standard CSS padding value</p>
                </div>

                <div className="space-y-1.5 pt-3 border-t border-border">
                  <SectionLabel>Font Size</SectionLabel>
                  <Input
                    value={selected.style?.fontSize || ""}
                    onChange={(e) => updateField(selected.id, { style: { ...selected.style, fontSize: e.target.value } })}
                    placeholder="e.g. 14px, 1rem"
                    className="bg-background font-mono text-[12px]"
                  />
                </div>

                <div className="space-y-1.5 pt-3 border-t border-border">
                  <SectionLabel>Box Shadow</SectionLabel>
                  <Input
                    value={selected.style?.boxShadow || ""}
                    onChange={(e) => updateField(selected.id, { style: { ...selected.style, boxShadow: e.target.value } })}
                    placeholder="e.g. 0 1px 2px rgba(0,0,0,0.05)"
                    className="bg-background font-mono text-[12px]"
                  />
                  <p className="text-[11px] text-muted-foreground">Standard CSS box-shadow value</p>
                </div>

                <div className="flex items-center justify-between py-1 pt-3 border-t border-border">
                  <div>
                    <p className="text-[13px] font-medium text-foreground">Hide Label</p>
                    <p className="text-[11px] text-muted-foreground">Visually hide the field label</p>
                  </div>
                  <Toggle checked={selected.style?.hideLabel || false} onChange={() => updateField(selected.id, { style: { ...selected.style, hideLabel: !selected.style?.hideLabel } })} />
                </div>
              </div>
            )}

            {/* ── No field selected / field tab with no selection ───────── */}
            {rightTab === "field" && !selected && (
              <div className="p-6 flex flex-col items-center justify-center text-center h-full min-h-[300px]">
                <div className="w-14 h-14 rounded-full bg-border-soft flex items-center justify-center mb-4">
                  <MousePointerClick className="w-6 h-6 text-muted-foreground" />
                </div>
                <p className="text-[13px] font-medium text-muted-foreground">No field selected</p>
                <p className="text-[12px] text-muted-foreground mt-1">Click a field on the canvas to edit its properties</p>
              </div>
            )}

            {/* ── Form Settings panel ──────────────────────────────────── */}
            {rightTab === "form" && (
              <div className="flex flex-col">
                {/* Sub-tabs */}
                <div className="flex border-b border-border shrink-0 overflow-x-auto">
                  {([
                    { id: "general",       label: "General" },
                    { id: "theme",         label: "Theme" },
                    { id: "spam",          label: "Spam" },
                    { id: "notifications", label: "Notify" },
                    { id: "limits",        label: "Limits" },
                  ] as { id: typeof formSettingsTab; label: string }[]).map(t => (
                    <button key={t.id} onClick={() => setFormSettingsTab(t.id as any)}
                      className={cn("flex-1 py-2 text-[11px] font-medium transition-colors relative whitespace-nowrap min-w-[52px]",
                        formSettingsTab === t.id ? "text-primary border-b-2 border-primary -mb-px" : "text-muted-foreground hover:text-foreground"
                      )}>
                      {t.label}
                    </button>
                  ))}
                </div>

                <div className="p-4 space-y-0">

                  {/* General */}
                  {formSettingsTab === "general" && (
                    <>
                      <div className="space-y-3.5">
                        <SectionLabel>Identity</SectionLabel>
                        <div className="space-y-1.5">
                          <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Form Name</Label>
                          <Input value={formName} onChange={(e) => setFormName(e.target.value)} className="bg-background" />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Slug</Label>
                          <div className="flex items-center h-9 rounded-[8px] border border-border bg-background/60 px-3 gap-1.5">
                            <span className="text-[12px] text-muted-foreground">/</span>
                            <span className="text-[12.5px] text-muted-foreground truncate">{formSlug}</span>
                          </div>
                          <p className="text-[11px] text-muted-foreground">Slug is set when the form is created</p>
                        </div>
                      </div>

                      <div className="pt-5 mt-5 border-t border-border space-y-3.5">
                        <SectionLabel>After Submission</SectionLabel>
                        <div className="space-y-1.5">
                          <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Success Message</Label>
                          <Textarea value={settings.successMessage} onChange={(e) => setSettings({ ...settings, successMessage: e.target.value })} className="bg-background resize-none" rows={3} />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Redirect URL</Label>
                          <Input placeholder="https://yoursite.com/thank-you" value={settings.redirectUrl} onChange={(e) => setSettings({ ...settings, redirectUrl: e.target.value })} className="bg-background" />
                          <p className="text-[11px] text-muted-foreground">Overrides success message when set</p>
                        </div>
                      </div>

                      <div className="pt-5 mt-5 border-t border-border space-y-3.5">
                        <SectionLabel>Submit Button</SectionLabel>
                        <div className="space-y-1.5">
                          <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Button Label</Label>
                          <Input value={settings.buttonText} onChange={(e) => setSettings({ ...settings, buttonText: e.target.value })} className="bg-background" />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Button Color</Label>
                          <div className="flex items-center gap-2.5">
                            <input type="color" value={settings.buttonColor || "#2F5DF2"}
                              onChange={(e) => setSettings({ ...settings, buttonColor: e.target.value })}
                              className="w-9 h-9 rounded-[7px] border border-border cursor-pointer p-0.5 bg-white" />
                            <Input value={settings.buttonColor || "#2F5DF2"} onChange={(e) => setSettings({ ...settings, buttonColor: e.target.value })}
                              className="bg-background font-mono text-[12px]" placeholder="#2F5DF2" maxLength={7} />
                          </div>
                        </div>
                        <div className="rounded-[8px] border border-border bg-background p-3">
                          <p className="text-[10.5px] text-muted-foreground mb-2 uppercase tracking-wider">Preview</p>
                          <button className="w-full h-9 rounded-[7px] text-[13px] font-semibold text-primary-foreground transition-opacity"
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
                      <SectionLabel>Appearance</SectionLabel>
                      <div className="space-y-2">
                        <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Layout</Label>
                        <div className="grid grid-cols-2 gap-1.5">
                          {(["standard","conversational"] as const).map(l => {
                            const isProFeature = l === "conversational"
                            const hasAccess = ["pro", "agency"].includes(tenantPlan)
                            const disabled = isProFeature && !hasAccess
                            
                            return (
                              <button 
                                key={l} 
                                disabled={disabled}
                                onClick={() => {
                                  if (!disabled) {
                                    setSettings({ ...settings, layout: l })
                                  }
                                }}
                                className={cn("py-2 rounded-[7px] text-[12px] font-medium border capitalize transition-all relative",
                                  (settings.layout || "standard") === l ? "bg-primary text-primary-foreground border-primary" : "bg-background text-muted-foreground border-border hover:border-primary/50",
                                  disabled && "opacity-50 cursor-not-allowed hover:border-border")}
                                title={disabled ? "Available on Pro/Agency plan" : ""}
                              >
                                {l}
                                {disabled && <Lock className="w-3 h-3 absolute top-1 right-1 text-muted-foreground" />}
                              </button>
                            )
                          })}
                        </div>
                        {!["pro", "agency"].includes(tenantPlan) && (
                          <p className="text-[10px] text-amber-600 mt-1">Conversational layout requires Pro or Agency plan.</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Mode</Label>
                        <div className="grid grid-cols-3 gap-1.5">
                          {(["light","dark","custom"] as const).map(m => (
                            <button key={m} onClick={() => setSettings({ ...settings, theme: { ...settings.theme!, mode: m } })}
                              className={cn("py-2 rounded-[7px] text-[12px] font-medium border capitalize transition-all",
                                settings.theme?.mode === m ? "bg-primary text-primary-foreground border-primary" : "bg-background text-muted-foreground border-border hover:border-primary/50")}>
                              {m}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Primary Color</Label>
                        <div className="flex items-center gap-2.5">
                          <input type="color" value={settings.theme?.primaryColor || "#2F5DF2"}
                            onChange={(e) => setSettings({ ...settings, theme: { ...settings.theme!, primaryColor: e.target.value } })}
                            className="w-9 h-9 rounded-[7px] border border-border cursor-pointer p-0.5 bg-white" />
                          <Input value={settings.theme?.primaryColor || "#2F5DF2"}
                            onChange={(e) => setSettings({ ...settings, theme: { ...settings.theme!, primaryColor: e.target.value } })}
                            className="bg-background font-mono text-[12px]" maxLength={7} />
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Font Family</Label>
                        <select value={settings.theme?.fontFamily || "Inter"}
                          onChange={(e) => setSettings({ ...settings, theme: { ...settings.theme!, fontFamily: e.target.value as any } })}
                          className="w-full h-9 rounded-[8px] border border-border bg-background px-3 text-[13px] text-foreground">
                          {["Inter","Roboto","Poppins","System"].map(f => <option key={f} value={f}>{f}</option>)}
                        </select>
                      </div>
                      <div className="space-y-1.5 pt-3 border-t border-border">
                        <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Form Background Color</Label>
                        <div className="flex items-center gap-2.5">
                          <input type="color" value={settings.theme?.backgroundColor || "#ffffff"}
                            onChange={(e) => setSettings({ ...settings, theme: { ...settings.theme!, backgroundColor: e.target.value } })}
                            className="w-9 h-9 rounded-[7px] border border-border cursor-pointer p-0.5 bg-white" />
                          <Input value={settings.theme?.backgroundColor || ""}
                            onChange={(e) => setSettings({ ...settings, theme: { ...settings.theme!, backgroundColor: e.target.value } })}
                            className="bg-background font-mono text-[12px]" placeholder="e.g. #ffffff or transparent" />
                        </div>
                      </div>
                      
                      <div className="space-y-1.5 pt-3 border-t border-border">
                        <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Label Color</Label>
                        <div className="flex items-center gap-2.5">
                          <input type="color" value={settings.theme?.labelColor || "#16181d"}
                            onChange={(e) => setSettings({ ...settings, theme: { ...settings.theme!, labelColor: e.target.value } })}
                            className="w-9 h-9 rounded-[7px] border border-border cursor-pointer p-0.5 bg-white" />
                          <Input value={settings.theme?.labelColor || ""}
                            onChange={(e) => setSettings({ ...settings, theme: { ...settings.theme!, labelColor: e.target.value } })}
                            className="bg-background font-mono text-[12px]" placeholder="e.g. #16181d" />
                        </div>
                      </div>

                      <div className="space-y-1.5 pt-3 border-t border-border">
                        <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Label Font Size</Label>
                        <Input value={settings.theme?.labelSize || ""}
                          onChange={(e) => setSettings({ ...settings, theme: { ...settings.theme!, labelSize: e.target.value } })}
                          placeholder="e.g. 13px" className="bg-background font-mono text-[12px]" />
                      </div>

                      <div className="space-y-1.5 pt-3 border-t border-border">
                        <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Input Border</Label>
                        <Input value={settings.theme?.inputBorder || ""}
                          onChange={(e) => setSettings({ ...settings, theme: { ...settings.theme!, inputBorder: e.target.value } })}
                          placeholder="e.g. 1px solid #E5E7EB" className="bg-background font-mono text-[12px]" />
                        <p className="text-[11px] text-muted-foreground">Standard CSS border value</p>
                      </div>

                      <div className="flex items-center justify-between py-1 pt-3 border-t border-border">
                        <div>
                          <p className="text-[13px] font-medium text-foreground">Input Shadows</p>
                          <p className="text-[11px] text-muted-foreground">Add subtle shadows to inputs</p>
                        </div>
                        <Toggle checked={settings.theme?.inputShadow || false} onChange={() => setSettings({ ...settings, theme: { ...settings.theme!, inputShadow: !settings.theme?.inputShadow } })} />
                      </div>

                      <div className="space-y-1.5 pt-3 border-t border-border">
                        <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Form Max Width</Label>
                        <Input value={settings.width || ""}
                          onChange={(e) => setSettings({ ...settings, width: e.target.value })}
                          placeholder="e.g. 600px, 100%" className="bg-background font-mono text-[12px]" />
                        <p className="text-[11px] text-muted-foreground">CSS width value for the entire form</p>
                      </div>
                      <div className="space-y-1.5 pt-3 border-t border-border">
                        <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Field Spacing (Gap)</Label>
                        <Input value={settings.spacing || ""}
                          onChange={(e) => setSettings({ ...settings, spacing: e.target.value })}
                          placeholder="e.g. 16px, 1.5rem" className="bg-background font-mono text-[12px]" />
                        <p className="text-[11px] text-muted-foreground">Space between fields (CSS gap)</p>
                      </div>
                      <div className="space-y-1.5 pt-3 border-t border-border">
                        <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Progress Bar Position</Label>
                        <select value={settings.progressPosition || "left"}
                          onChange={(e) => setSettings({ ...settings, progressPosition: e.target.value })}
                          className="w-full h-9 rounded-[8px] border border-border bg-background px-3 text-[13px] text-foreground">
                          {["left", "right", "top", "bottom"].map(pos => <option key={pos} value={pos} className="capitalize">{pos}</option>)}
                        </select>
                        <p className="text-[11px] text-muted-foreground">For multi-step forms</p>
                      </div>
                      <div className="space-y-1.5 pt-3 border-t border-border">
                        <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Button Radius</Label>
                        <div className="flex items-center gap-2">
                          <Input
                            type="range" min={0} max={30} step={1}
                            value={settings.buttonRadius ?? 8}
                            onChange={(e) => setSettings({ ...settings, buttonRadius: Number(e.target.value) })}
                            className="flex-1 accent-accent"
                          />
                          <span className="text-[12px] text-muted-foreground w-8 text-right shrink-0">
                            {settings.buttonRadius ?? 8}px
                          </span>
                        </div>
                      </div>
                      <div className="space-y-1.5 pt-3 border-t border-border">
                        <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Custom CSS</Label>
                        <Textarea value={settings.theme?.customCss || ""}
                          onChange={(e) => setSettings({ ...settings, theme: { ...settings.theme!, customCss: e.target.value } })}
                          placeholder=".ff-input { border-radius: 0; }" className="bg-background font-mono text-[12px] min-h-[100px]" />
                        <p className="text-[11px] text-muted-foreground">Add your own CSS styles. The form wrapper is #ff-form.</p>
                      </div>
                    </div>
                  )}

                  {/* Spam protection */}
                  {formSettingsTab === "spam" && (
                    <div className="space-y-4">
                      <SectionLabel>Spam Protection</SectionLabel>
                      <div className="flex items-center justify-between py-1">
                        <div>
                          <p className="text-[13px] font-medium text-foreground">Honeypot Field</p>
                          <p className="text-[11px] text-muted-foreground">Hidden field that traps bots</p>
                        </div>
                        <Toggle checked={settings.honeypot ?? true} onChange={() => setSettings({ ...settings, honeypot: !(settings.honeypot ?? true) })} />
                      </div>
                      <div className="flex items-center justify-between py-1 pt-3 border-t border-border">
                        <div>
                          <p className="text-[13px] font-medium text-foreground">CAPTCHA</p>
                          <p className="text-[11px] text-muted-foreground">Challenge for suspicious traffic</p>
                        </div>
                        <Toggle checked={settings.captcha ?? false} onChange={() => setSettings({ ...settings, captcha: !settings.captcha })} />
                      </div>
                      {settings.captcha && (
                        <div className="rounded-[8px] bg-warning-soft border border-warning/25 px-3 py-2.5 text-[12px] text-foreground">
                          ⚠ CAPTCHA requires additional setup in your form backend.
                        </div>
                      )}

                      <div className="pt-4 mt-4 border-t border-border space-y-2">
                        <SectionLabel>Allowed Embed Domains</SectionLabel>
                        <p className="text-[11px] text-muted-foreground leading-relaxed">
                          Restrict which websites can embed and submit this form. Only submissions from these domains will be accepted. Leave empty to allow all origins.
                        </p>
                        <Textarea
                          value={settings.allowedDomains || ""}
                          onChange={(e) => setSettings({ ...settings, allowedDomains: e.target.value })}
                          placeholder={"https://mywebsite.com\nhttps://app.mywebsite.com"}
                          className="bg-background resize-none font-mono text-[12px]"
                          rows={4}
                        />
                        <p className="text-[11px] text-muted-foreground">
                          One domain per line (include <code className="bg-muted px-1 rounded">https://</code>). Wildcard subdomains not supported.
                        </p>
                        {settings.allowedDomains && (
                          <div className="rounded-[8px] bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 px-3 py-2.5 text-[12px] text-emerald-800 dark:text-emerald-400">
                            ✓ Domain restrictions active. Submissions from unlisted domains will be blocked.
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Notifications */}
                  {formSettingsTab === "notifications" && (
                    <div className="space-y-4">
                      <SectionLabel>Email Notifications</SectionLabel>
                      <div className="space-y-1.5">
                        <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">CC Emails</Label>
                        <Input value={settings.notifications?.ccEmails || ""}
                          onChange={(e) => setSettings({ ...settings, notifications: { ...settings.notifications!, ccEmails: e.target.value } })}
                          placeholder="cc@example.com, another@example.com" className="bg-background" />
                        <p className="text-[11px] text-muted-foreground">Comma-separated list of email addresses to CC on each submission</p>
                      </div>
                      <div className="space-y-1.5 pt-3 border-t border-border">
                        <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Reply-To</Label>
                        <Input value={settings.notifications?.replyTo || ""}
                          onChange={(e) => setSettings({ ...settings, notifications: { ...settings.notifications!, replyTo: e.target.value } })}
                          placeholder="support@yourcompany.com" className="bg-background" />
                        <p className="text-[11px] text-muted-foreground">Email address replies to notifications will go to</p>
                      </div>
                    </div>
                  )}

                  {/* Limits */}
                  {formSettingsTab === "limits" && (
                    <div className="space-y-4">
                      <SectionLabel>Submission Limits</SectionLabel>
                      <div className="space-y-1.5">
                        <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Max Submissions</Label>
                        <Input type="number" min={1}
                          value={settings.limits?.maxSubmissions || ""}
                          onChange={(e) => setSettings({ ...settings, limits: { ...settings.limits!, maxSubmissions: e.target.value ? Number(e.target.value) : "" } })}
                          placeholder="Unlimited" className="bg-background" />
                        <p className="text-[11px] text-muted-foreground">Form closes after this many submissions</p>
                      </div>
                      <div className="space-y-1.5 pt-3 border-t border-border">
                        <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Accept from</Label>
                        <Input type="date"
                          value={settings.limits?.windowStart || ""}
                          onChange={(e) => setSettings({ ...settings, limits: { ...settings.limits!, windowStart: e.target.value } })}
                          className="bg-background" />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Accept until</Label>
                        <Input type="date"
                          value={settings.limits?.windowEnd || ""}
                          onChange={(e) => setSettings({ ...settings, limits: { ...settings.limits!, windowEnd: e.target.value } })}
                          className="bg-background" />
                        <p className="text-[11px] text-muted-foreground">Leave blank for no date restriction</p>
                      </div>
                    </div>
                  )}

                </div>
              </div>
            )}

          </div>
        </aside>
      </div>

      {/* ── Preview Modal ───────────────────────────────────────────────────── */}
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
              <button onClick={() => { setPreviewOpen(false); setPreviewCountry(""); }}
                className="text-[12px] text-muted-foreground hover:text-foreground px-3 py-1.5 hover:bg-border-soft rounded-[6px] transition-colors">
                Close esc
              </button>
            </div>

            <div className="p-6 overflow-y-auto bg-gradient-to-br from-slate-50 to-blue-50/20">
              <div 
                className="bg-background rounded-[12px] border border-border shadow-sm p-6"
                data-theme={settings.theme?.mode || "light"}
                style={settings.theme?.mode === "light" ? { colorScheme: "light" } : { colorScheme: "dark" }}
              >
                <h2 className="text-[18px] font-bold text-foreground mb-1">{formName}</h2>
                <p className="text-[13px] text-muted-foreground mb-5">We&apos;d love to hear from you. Fill out the form below.</p>
                <div className="space-y-4">
                  {fields.map((field) => {
                    if (field.type === "divider") return <div key={field.id} className="border-t border-border" />
                    if (field.type === "heading") return <h3 key={field.id} className="text-[16px] font-semibold text-foreground">{field.label}</h3>
                    if (field.type === "paragraph") return <p key={field.id} className="text-[13px] text-muted-foreground leading-relaxed">{field.label}</p>
                    if (field.type === "spacer") return <div key={field.id} style={{ height: `${field.min || 24}px` }} />
                    if (field.type === "html") return <div key={field.id} className="text-[13px] text-muted-foreground" dangerouslySetInnerHTML={{ __html: field.htmlContent || "" }} />
                    if (field.type === "image") return field.imageUrl ? <img key={field.id} src={field.imageUrl} alt={field.label} className="max-w-full rounded-[8px]" /> : null
                    if (field.type === "video") return field.videoUrl ? (
                      <div key={field.id} className="aspect-video rounded-[8px] overflow-hidden bg-black/80 flex items-center justify-center">
                        <Video className="w-10 h-10 text-primary-foreground/50" />
                      </div>
                    ) : null
                    return (
                      <div key={field.id}>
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
                            <select 
                              className="flex h-9 w-full rounded-[8px] border border-border bg-background px-3 text-[13px]"
                              onChange={(e) => setPreviewCountry(e.target.value)}
                            >
                              <option value="">Select country</option>
                              {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                          ) : field.type === "state" ? (
                            <select className="flex h-9 w-full rounded-[8px] border border-border bg-background px-3 text-[13px]">
                              <option value="">Select state / province</option>
                              {(() => {
                                const map: Record<string, string[]> = {
                                  "United States": ["Alabama","Alaska","Arizona","Arkansas","California","Colorado","Connecticut","Delaware","Florida","Georgia","Hawaii","Idaho","Illinois","Indiana","Iowa","Kansas","Kentucky","Louisiana","Maine","Maryland","Massachusetts","Michigan","Minnesota","Mississippi","Missouri","Montana","Nebraska","Nevada","New Hampshire","New Jersey","New Mexico","New York","North Carolina","North Dakota","Ohio","Oklahoma","Oregon","Pennsylvania","Rhode Island","South Carolina","South Dakota","Tennessee","Texas","Utah","Vermont","Virginia","Washington","West Virginia","Wisconsin","Wyoming"],
                                  "India": ["Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal"],
                                  "Canada": ["Alberta","British Columbia","Manitoba","New Brunswick","Newfoundland and Labrador","Nova Scotia","Ontario","Prince Edward Island","Quebec","Saskatchewan"]
                                }
                                const states = map[previewCountry] || map["United States"];
                                return states.map(s => <option key={s} value={s}>{s}</option>);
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

      {/* ── Embed Code Modal ────────────────────────────────────────────────── */}
      <Dialog open={embedOpen} onOpenChange={(open) => !open && setEmbedOpen(false)}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Embed "{formName}"</DialogTitle>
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

      {/* ── Insert-after picker modal ────────────────────────────────────────── */}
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
