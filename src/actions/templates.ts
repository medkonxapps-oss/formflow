"use server"

import prisma from "@/lib/prisma"
import { requireActiveTenant } from "@/lib/tenant"
import { getTemplate } from "@/lib/templates"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { checkFormCreationLimit } from "@/lib/limits"

export async function useTemplate(templateId: string) {
  const { tenantId, role } = await requireActiveTenant()
  
  const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } })
  const plan = tenant?.plan || "free"

  const template = getTemplate(templateId)
  if (!template) throw new Error("Template not found")

  // Plan gate — free users can only use "free" templates
  const paidPlans = ["starter", "pro", "agency"]
  if (template.plan === "paid" && !paidPlans.includes(plan)) {
    throw new Error("Upgrade your plan to use this template")
  }

  const limitCheck = await checkFormCreationLimit(tenantId)
  if (!limitCheck.allowed) {
    throw new Error(`Limit reached: You can only create ${limitCheck.limit} forms on the ${limitCheck.plan} plan. Please upgrade to create more.`)
  }

  // Generate a unique slug
  const baseSlug = template.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
  const random = Math.random().toString(36).slice(2, 7)
  const slug = `${baseSlug}-${random}`

  const form = await prisma.form.create({
    data: {
      tenantId,
      name: template.name,
      slug,
      description: template.description,
      status: "draft",
      fields: template.fields as any,
      settings: {},
    },
  })

  revalidatePath("/forms")
  redirect(`/forms/${form.id}/builder`)
}
