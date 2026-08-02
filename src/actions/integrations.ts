"use server"

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { INTEGRATION_CATALOG } from "@/lib/integration-catalog"
import { requireActiveTenant } from "@/lib/tenant"
import { encrypt, decrypt } from "@/lib/encryption"

export async function getIntegrations() {
  const { tenantId } = await requireActiveTenant()
  const rows = await prisma.integration.findMany({ where: { tenantId } })
  return INTEGRATION_CATALOG.map((c) => {
    const row = rows.find((r) => r.type === c.type)
    let safeConfig: any = {}
    if (row?.config) {
      try {
        const decrypted = decrypt(row.config as string)
        const parsed = JSON.parse(decrypted)
        // Only return non-sensitive fields to the client
        if (parsed.url) safeConfig.url = parsed.url
        if (parsed.targetFormId) safeConfig.targetFormId = parsed.targetFormId
      } catch (e) {
        // Ignore parsing errors
      }
    }
    return { ...c, connected: !!row?.active, config: safeConfig, id: row?.id }
  })
}

export async function connectIntegration(type: string, config: Record<string, any> = {}) {
  const { tenantId } = await requireActiveTenant()
  const meta = INTEGRATION_CATALOG.find((c) => c.type === type)
  if (!meta) throw new Error("Unknown integration")

  const encryptedConfig = encrypt(JSON.stringify(config))

  const existing = await prisma.integration.findFirst({ where: { tenantId, type } })
  if (existing) {
    await prisma.integration.update({
      where: { id: existing.id },
      data: { active: true, config: encryptedConfig },
    })
  } else {
    await prisma.integration.create({
      data: { tenantId, type, name: meta.name, active: true, config: encryptedConfig },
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
