"use server"

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { requireActiveTenant } from "@/lib/tenant"

export async function getRules() {
  const { tenantId } = await requireActiveTenant()
  return prisma.automationRule.findMany({
    where: { tenantId },
    orderBy: { createdAt: "desc" },
  })
}

export async function getRule(id: string) {
  const { tenantId } = await requireActiveTenant()
  const rule = await prisma.automationRule.findFirst({
    where: { id, tenantId },
  })
  if (!rule) throw new Error("Rule not found")
  return rule
}

export async function createRule(input: {
  name: string
  conditions?: any[]
  actions?: any[]
  flow?: any
}) {
  const { tenantId } = await requireActiveTenant()
  const rule = await prisma.automationRule.create({
    data: {
      tenantId,
      name: input.name,
      conditions: input.flow?.nodes || input.conditions || [],
      actions: input.flow?.edges || input.actions || [],
      active: true,
    },
  })
  revalidatePath("/automation")
  return rule.id
}

export async function updateRuleFlow(ruleId: string, flow: { nodes: any[], edges: any[] }) {
  const { tenantId } = await requireActiveTenant()
  await prisma.automationRule.updateMany({
    where: { id: ruleId, tenantId },
    data: { 
      conditions: flow.nodes,
      actions: flow.edges
    },
  })
  revalidatePath("/automation")
  revalidatePath(`/automation/${ruleId}`)
}

export async function toggleRule(ruleId: string) {
  const { tenantId } = await requireActiveTenant()
  const rule = await prisma.automationRule.findFirst({ where: { id: ruleId, tenantId } })
  if (!rule) throw new Error("Rule not found")
  await prisma.automationRule.update({
    where: { id: ruleId },
    data: { active: !rule.active },
  })
  revalidatePath("/automation")
}

export async function deleteRule(ruleId: string) {
  const { tenantId } = await requireActiveTenant()
  await prisma.automationRule.deleteMany({ where: { id: ruleId, tenantId } })
  revalidatePath("/automation")
}
