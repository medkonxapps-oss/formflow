"use server"

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { INTEGRATION_CATALOG } from "@/lib/integration-catalog"
import { requireActiveTenant } from "@/lib/tenant"

export async function getIntegrations() {
  const { tenantId } = await requireActiveTenant()
  const rows = await prisma.integration.findMany({ where: { tenantId } })
  return INTEGRATION_CATALOG.map((c) => {
    const row = rows.find((r) => r.type === c.type)
    return { ...c, connected: !!row?.active, config: (row?.config as any) || {}, id: row?.id }
  })
}

export async function connectIntegration(type: string, config: Record<string, any> = {}) {
  const { tenantId } = await requireActiveTenant()
  const meta = INTEGRATION_CATALOG.find((c) => c.type === type)
  if (!meta) throw new Error("Unknown integration")

  const existing = await prisma.integration.findFirst({ where: { tenantId, type } })
  if (existing) {
    await prisma.integration.update({
      where: { id: existing.id },
      data: { active: true, config },
    })
  } else {
    await prisma.integration.create({
      data: { tenantId, type, name: meta.name, active: true, config },
    })
  }
  revalidatePath("/integrations")
}

export async function disconnectIntegration(type: string) {
  const { tenantId } = await requireActiveTenant()
  await prisma.integration.updateMany({
    where: { tenantId, type },
    data: { active: false },
  })
  revalidatePath("/integrations")
}
