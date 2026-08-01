// ─── Form Field Types ────────────────────────────────────────────

export type FieldType =
  | "text"
  | "textarea"
  | "email"
  | "phone"
  | "dropdown"
  | "radio"
  | "checkbox"
  | "number"
  | "date"
  | "time"
  | "url"
  | "file"
  | "hidden"
  | "divider"
  | "heading"
  | "paragraph"
  | "payment"

export interface FormField {
  id: string
  type: FieldType
  label: string
  placeholder?: string
  required: boolean
  defaultValue?: string
  helpText?: string
  width: "full" | "half"
  validation?: {
    pattern?: string
    minLength?: number
    maxLength?: number
  }
  cssClass?: string
  options?: string[] // for dropdown, radio, checkbox
  
  // Payment specifics
  paymentGateway?: "stripe" | "razorpay"
  paymentAmount?: number
  paymentCurrency?: string
  
  // Conditional Logic
  conditions?: {
    fieldId: string
    operator: "equals" | "not_equals" | "contains" | "is_empty" | "is_not_empty"
    value: string
  }[]
}

// ─── Form Settings ───────────────────────────────────────────────

export interface FormSettings {
  name: string
  slug: string
  successMessage: string
  redirectUrl?: string
  buttonText: string
  buttonColor?: string
  buttonRadius?: number
  theme: "light" | "dark"
  width?: string
  spacing?: string
}

// ─── Submission ──────────────────────────────────────────────────

export interface SubmissionMeta {
  ip?: string
  userAgent?: string
  country?: string
  device?: string
  browser?: string
  os?: string
  source?: string
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
}

// ─── Automation ──────────────────────────────────────────────────

export interface AutomationCondition {
  field: string
  operator:
    | "equals"
    | "not_equals"
    | "contains"
    | "not_contains"
    | "greater_than"
    | "less_than"
  value: string
}

export interface AutomationAction {
  type: "send_notification" | "add_tag" | "assign_to" | "set_priority"
  config: Record<string, string>
}

// ─── Plans ───────────────────────────────────────────────────────

export type PlanTier = "free" | "starter" | "pro" | "agency"

export interface PlanLimits {
  forms: number
  submissionsPerMonth: number
  fileStorageMb: number
  teamMembers: number
  hasAutomation: boolean
  hasApiAccess: boolean
  hasWhiteLabel: boolean
  hasCustomDomain: boolean
}

export const PLAN_LIMITS: Record<PlanTier, PlanLimits> = {
  free: {
    forms: 3,
    submissionsPerMonth: 100,
    fileStorageMb: 0,
    teamMembers: 1,
    hasAutomation: false,
    hasApiAccess: false,
    hasWhiteLabel: false,
    hasCustomDomain: false,
  },
  starter: {
    forms: 10,
    submissionsPerMonth: 1000,
    fileStorageMb: 100,
    teamMembers: 3,
    hasAutomation: false,
    hasApiAccess: false,
    hasWhiteLabel: false,
    hasCustomDomain: false,
  },
  pro: {
    forms: Infinity,
    submissionsPerMonth: 10000,
    fileStorageMb: 1024,
    teamMembers: 10,
    hasAutomation: true,
    hasApiAccess: true,
    hasWhiteLabel: false,
    hasCustomDomain: false,
  },
  agency: {
    forms: Infinity,
    submissionsPerMonth: 50000,
    fileStorageMb: 5120,
    teamMembers: Infinity,
    hasAutomation: true,
    hasApiAccess: true,
    hasWhiteLabel: true,
    hasCustomDomain: true,
  },
}

// ─── Roles ───────────────────────────────────────────────────────

export type UserRole = "owner" | "admin" | "editor" | "viewer"
