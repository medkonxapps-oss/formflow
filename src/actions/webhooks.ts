"use server"

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { requireActiveTenant } from "@/lib/tenant"
import crypto from "crypto"

export async function getWebhooks() {
  const { tenantId } = await requireActiveTenant()
  return prisma.webhook.findMany({
    where: { tenantId },
    orderBy: { createdAt: "desc" },
    include: {
      deliveries: {
        orderBy: { createdAt: "desc" },
        take: 5,
      },
    }
  })
}

export async function createWebhook(data: { name: string; url: string }) {
  const { tenantId } = await requireActiveTenant()
  
  // Validate URL
  try {
    new URL(data.url)
  } catch (e) {
    throw new Error("Invalid Webhook URL")
  }

  // Generate a cryptographically strong random secret for HMAC signing
  const secret = "whsec_" + crypto.randomBytes(24).toString("hex")

  await prisma.webhook.create({
    data: {
      tenantId,
      name: data.name,
      url: data.url,
      secret,
    },
  })

  revalidatePath("/settings")
}

export async function deleteWebhook(id: string) {
  const { tenantId } = await requireActiveTenant()

  await prisma.webhook.deleteMany({
    where: { id, tenantId },
  })

  revalidatePath("/settings")
}

export async function toggleWebhook(id: string, active: boolean) {
  const { tenantId } = await requireActiveTenant()

  // First verify ownership
  const webhook = await prisma.webhook.findFirst({
    where: { id, tenantId }
  })
  
  if (webhook) {
    await prisma.webhook.update({
      where: { id },
      data: { active }
    })
    revalidatePath("/settings")
  }
}
