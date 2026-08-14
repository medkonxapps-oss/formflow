"use server"

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { TEMPLATES } from "@/lib/templates"
import { requireActiveTenant } from "@/lib/tenant"
import { checkFormCreationLimit } from "@/lib/limits"

export async function getForms() {
  const { tenantId } = await requireActiveTenant()

  const forms = await prisma.form.findMany({
    where: { tenantId },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      status: true,
      views: true,
      createdAt: true,
      _count: {
        select: { submissions: true }
      }
    }
  })
  
  return forms
}

export async function createForm(name: string) {
  const { tenantId } = await requireActiveTenant()

  const limitCheck = await checkFormCreationLimit(tenantId)
  if (!limitCheck.allowed) {
    throw new Error(`Limit reached: You can only create ${limitCheck.limit} forms on the ${limitCheck.plan} plan. Please upgrade to create more.`)
  }

  const baseSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || "form"
  let slug = baseSlug
  let i = 1
  while (await prisma.form.findFirst({ where: { tenantId, slug } })) {
    slug = `${baseSlug}-${++i}`
  }

  const form = await prisma.form.create({
    data: {
      name,
      slug,
      tenantId,
      fields: [
        { id: "name", type: "text", label: "Full Name", required: true, width: "full" },
        { id: "email", type: "email", label: "Email Address", required: true, width: "full" }
      ],
      settings: {
        buttonText: "Submit",
        successMessage: "Thank you for your submission."
      },
      status: "draft"
    }
  })

  revalidatePath("/forms")
  return form.id
}

export async function createFormFromTemplate(name: string, templateId: string) {
  const { tenantId } = await requireActiveTenant()

  const limitCheck = await checkFormCreationLimit(tenantId)
  if (!limitCheck.allowed) {
    throw new Error(`Limit reached: You can only create ${limitCheck.limit} forms on the ${limitCheck.plan} plan. Please upgrade to create more.`)
  }

  const template = TEMPLATES.find(t => t.id === templateId)
  if (!template) throw new Error("Template not found")

  const baseSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || "form"
  let slug = baseSlug
  let i = 1
  while (await prisma.form.findFirst({ where: { tenantId, slug } })) {
    slug = `${baseSlug}-${++i}`
  }

  const form = await prisma.form.create({
    data: {
      name,
      slug,
      tenantId,
      fields: template.fields,
      settings: template.settings,
      status: "draft"
    }
  })

  revalidatePath("/forms")
  return form.id
}

export async function getFormSchema(formId: string) {
  const { tenantId } = await requireActiveTenant()

  const form = await prisma.form.findFirst({
    where: { id: formId, tenantId },
    include: {
      tenant: {
        select: { plan: true }
      }
    }
  })

  if (!form) throw new Error("Form not found")
  
  return form
}

export async function saveFormSchema(
  formId: string, 
  fields: any, 
  settings: any, 
  name?: string,
  fieldsB?: any,
  abTestEnabled?: boolean
) {
  const { tenantId } = await requireActiveTenant()

  await prisma.form.updateMany({
    where: { id: formId, tenantId },
    data: {
      fields,
      settings,
      ...(name ? { name } : {}),
      ...(fieldsB ? { fieldsB } : {}),
      ...(abTestEnabled !== undefined ? { abTestEnabled } : {}),
    }
  })

  revalidatePath(`/forms/${formId}/builder`)
  revalidatePath("/forms")
  revalidatePath(`/api/embed/form/${formId}`)
}

export async function publishForm(formId: string) {
  const { tenantId } = await requireActiveTenant()

  await prisma.form.updateMany({
    where: { id: formId, tenantId },
    data: { status: "published" },
  })

  revalidatePath(`/forms/${formId}/builder`)
  revalidatePath("/forms")
  revalidatePath("/")
  revalidatePath(`/api/embed/form/${formId}`)
}

export async function unpublishForm(formId: string) {
  const { tenantId } = await requireActiveTenant()

  await prisma.form.updateMany({
    where: { id: formId, tenantId },
    data: { status: "draft" },
  })

  revalidatePath(`/forms/${formId}/builder`)
  revalidatePath("/forms")
}

export async function duplicateForm(formId: string) {
  const { tenantId } = await requireActiveTenant()

  const limitCheck = await checkFormCreationLimit(tenantId)
  if (!limitCheck.allowed) {
    throw new Error(`Limit reached: You can only create ${limitCheck.limit} forms on the ${limitCheck.plan} plan. Please upgrade to create more.`)
  }

  const original = await prisma.form.findFirst({
    where: { id: formId, tenantId },
  })
  if (!original) throw new Error("Form not found")

  const baseSlug = `${original.slug}-copy`
  let slug = baseSlug
  let i = 1
  while (await prisma.form.findFirst({ where: { tenantId, slug } })) {
    slug = `${baseSlug}-${++i}`
  }

  const copy = await prisma.form.create({
    data: {
      tenantId,
      name: `${original.name} (Copy)`,
      slug,
      description: original.description,
      fields: original.fields as any,
      settings: original.settings as any,
      status: "draft",
    },
  })

  revalidatePath("/forms")
  return copy.id
}

export async function archiveForm(formId: string) {
  const { tenantId } = await requireActiveTenant()

  await prisma.form.updateMany({
    where: { id: formId, tenantId },
    data: { status: "archived" },
  })

  revalidatePath("/forms")
}

export async function restoreForm(formId: string) {
  const { tenantId } = await requireActiveTenant()

  await prisma.form.updateMany({
    where: { id: formId, tenantId },
    data: { status: "draft" },
  })

  revalidatePath("/forms")
}

export async function deleteForm(formId: string) {
  const { tenantId } = await requireActiveTenant()

  await prisma.form.deleteMany({
    where: { id: formId, tenantId },
  })

  revalidatePath("/forms")
}
