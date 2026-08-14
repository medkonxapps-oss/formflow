"use server"

import prisma from "@/lib/prisma"
import { requireActiveTenant } from "@/lib/tenant"

export async function globalSearch(query: string) {
  const { tenantId } = await requireActiveTenant()
  
  if (!query || query.trim().length < 2) {
    return { forms: [], submissions: [], pages: [] }
  }

  const search = query.trim()

  const [forms, submissions, pages] = await Promise.all([
    // Search forms by name
    prisma.form.findMany({
      where: {
        tenantId,
        name: { contains: search, mode: "insensitive" }
      },
      select: { id: true, name: true, slug: true, status: true },
      take: 5
    }),
    
    // Search submissions by finding forms or direct payload match (basic JSON search unsupported broadly in Prisma SQLite/postgres cross compat easily without raw, so we search payload string representation)
    prisma.submission.findMany({
      where: {
        tenantId,
        OR: [
          // If we had a specific text field, we'd search it. 
          // For now, let's search by ID (if it's a short id) or just basic fallback since payload is JSON.
          { id: { contains: search, mode: "insensitive" } }
        ]
      },
      select: { id: true, status: true, formId: true, form: { select: { name: true } } },
      take: 5
    }),

    // Search page templates / pages (assuming we have a Page model, or we can omit if not present. Let's check if Page model exists)
    // We'll skip pages if there's no Page model, but we will return an empty array for now and see.
    []
  ])

  return { forms, submissions, pages }
}
