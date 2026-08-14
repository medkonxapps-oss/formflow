"use server"

import prisma from "@/lib/prisma"
import { requireActiveTenant } from "@/lib/tenant"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

export async function listPages() {
  const { tenantId } = await requireActiveTenant()
  return prisma.page.findMany({
    where: { tenantId },
    orderBy: { updatedAt: "desc" }
  })
}

export async function getPage(id: string) {
  if (!id) return null
  const { tenantId } = await requireActiveTenant()
  const page = await prisma.page.findUnique({
    where: { id }
  })

  if (!page || page.tenantId !== tenantId) {
    return null
  }
  return page
}

export async function updatePageContent(id: string, content: any) {
  const { tenantId } = await requireActiveTenant()
  
  await prisma.page.updateMany({
    where: { id, tenantId },
    data: { content }
  })
  
  revalidatePath(`/pages/${id}/edit`)
  revalidatePath(`/pages`)
}

export async function updatePageStatus(id: string, status: "draft" | "published" | "archived") {
  const { tenantId } = await requireActiveTenant()
  
  await prisma.page.updateMany({
    where: { id, tenantId },
    data: { 
      status,
      ...(status === "published" ? { publishedAt: new Date() } : {})
    }
  })
  
  revalidatePath(`/pages/${id}/edit`)
  revalidatePath(`/pages`)
}

export async function updatePageSlug(id: string, newSlug: string): Promise<{ ok: boolean; error?: string }> {
  const { tenantId } = await requireActiveTenant()

  // Validate format: lowercase, alphanumeric + hyphens, 3-80 chars
  const slugRegex = /^[a-z0-9][a-z0-9-]{1,78}[a-z0-9]$|^[a-z0-9]{2,3}$/
  const trimmed = newSlug.trim().toLowerCase().replace(/\s+/g, "-")

  if (trimmed.length < 3) return { ok: false, error: "Slug must be at least 3 characters" }
  if (trimmed.length > 80) return { ok: false, error: "Slug must be under 80 characters" }
  if (!/^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(trimmed) && trimmed.length > 2) {
    return { ok: false, error: "Only lowercase letters, numbers, and hyphens allowed" }
  }

  // Check uniqueness (exclude current page)
  const existing = await prisma.page.findFirst({ where: { slug: trimmed } })
  if (existing && existing.id !== id) {
    return { ok: false, error: "This slug is already taken" }
  }

  const page = await prisma.page.findFirst({ where: { id, tenantId } })
  if (!page) return { ok: false, error: "Page not found" }

  await prisma.page.update({
    where: { id },
    data: { slug: trimmed }
  })

  revalidatePath(`/pages/${id}/edit`)
  revalidatePath(`/pages`)
  return { ok: true }
}

export async function updatePageTitle(id: string, title: string): Promise<{ ok: boolean; error?: string }> {
  const { tenantId } = await requireActiveTenant()
  const trimmed = title.trim()
  if (!trimmed) return { ok: false, error: "Title cannot be empty" }
  if (trimmed.length > 120) return { ok: false, error: "Title too long" }

  const page = await prisma.page.findFirst({ where: { id, tenantId } })
  if (!page) return { ok: false, error: "Page not found" }

  await prisma.page.update({ where: { id }, data: { title: trimmed } })
  revalidatePath(`/pages/${id}/edit`)
  revalidatePath(`/pages`)
  return { ok: true }
}

export async function deletePage(id: string) {
  const { tenantId } = await requireActiveTenant()
  
  await prisma.page.deleteMany({
    where: { id, tenantId }
  })
  
  revalidatePath(`/pages`)
  redirect(`/pages`)
}

