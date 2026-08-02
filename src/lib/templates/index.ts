// ─── Built-in Form Templates ──────────────────────────────────────────────────

export type TemplateField = {
  id: string
  type: string
  label: string
  placeholder?: string
  required?: boolean
  width?: "full" | "half"
  options?: string[]
  step?: number
  [key: string]: any
}

export type Template = {
  id: string
  name: string
  description: string
  category: string
  icon: string
  fieldCount: number
  fields: TemplateField[]
  plan: "free" | "paid"
  tags?: string[]
  [key: string]: any
}

export const TEMPLATE_CATEGORIES = [
  { id: "all",         label: "All Templates",    emoji: "FolderArchive" },
  { id: "contact",     label: "Contact & Leads",  emoji: "Mail" },
  { id: "survey",      label: "Surveys",          emoji: "BarChart2" },
  { id: "event",       label: "Events",           emoji: "Ticket" },
  { id: "job",         label: "Jobs & HR",        emoji: "Briefcase" },
  { id: "order",       label: "Orders",           emoji: "ShoppingCart" },
  { id: "feedback",    label: "Feedback",         emoji: "Star" },
  { id: "healthcare",  label: "Healthcare",       emoji: "Activity" },
]

import { CONTACT_TEMPLATES } from "./contact";
import { FEEDBACK_TEMPLATES } from "./feedback";
import { HEALTHCARE_TEMPLATES } from "./healthcare";
import { ALL_TEMPLATES } from "./all";
import { SURVEY_TEMPLATES } from "./survey";
import { EVENT_TEMPLATES } from "./event";
import { JOB_TEMPLATES } from "./job";
import { ORDER_TEMPLATES } from "./order";

export const TEMPLATES: Template[] = [
  ...CONTACT_TEMPLATES,
  ...FEEDBACK_TEMPLATES,
  ...HEALTHCARE_TEMPLATES,
  ...ALL_TEMPLATES,
  ...SURVEY_TEMPLATES,
  ...EVENT_TEMPLATES,
  ...JOB_TEMPLATES,
  ...ORDER_TEMPLATES,
];

export function getTemplate(id: string): Template | undefined {
  return TEMPLATES.find((t) => t.id === id)
}
