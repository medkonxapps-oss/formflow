"use server"

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { requireActiveTenant } from "@/lib/tenant"

export async function getTeam() {
  const { tenantId } = await requireActiveTenant()
  const members = await prisma.tenantMember.findMany({
    where: { tenantId },
    include: { user: { select: { id: true, name: true, email: true, avatarUrl: true } } },
    orderBy: { createdAt: "asc" },
  })
  return members
}

export async function inviteMember(email: string, role: string) {
  const { tenantId, role: myRole, userId } = await requireActiveTenant()
  if (myRole !== "owner" && myRole !== "admin") {
    throw new Error("Only owners and admins can invite team members")
  }

  const cleanEmail = email.trim().toLowerCase()
  if (!cleanEmail.includes("@")) throw new Error("Please enter a valid email address")

  // The invited person must already have a FormFlow account.
  // Creating placeholder accounts allows email pre-registration (an attacker
  // could squat emails) and blocks the real user from signing up later.
  const user = await prisma.user.findUnique({ where: { email: cleanEmail } })
  if (!user) {
    throw new Error("No account found with this email. Ask them to sign up first, then invite again.")
  }

  const existingMembership = await prisma.tenantMember.findUnique({
    where: { userId_tenantId: { userId: user.id, tenantId } },
  })
  if (existingMembership) throw new Error("This person is already a member of your workspace")

  await prisma.tenantMember.create({
    data: { userId: user.id, tenantId, role },
  })

  revalidatePath("/team")
}

export async function updateMemberRole(memberId: string, role: string) {
  const { tenantId, role: myRole } = await requireActiveTenant()
  if (myRole !== "owner" && myRole !== "admin") {
    throw new Error("Only owners and admins can change roles")
  }
  await prisma.tenantMember.updateMany({
    where: { id: memberId, tenantId },
    data: { role },
  })
  revalidatePath("/team")
}

export async function removeMember(memberId: string) {
  const { tenantId, role: myRole } = await requireActiveTenant()
  if (myRole !== "owner" && myRole !== "admin") {
    throw new Error("Only owners and admins can remove team members")
  }
  const member = await prisma.tenantMember.findFirst({ where: { id: memberId, tenantId } })
  if (member?.role === "owner") throw new Error("Cannot remove the workspace owner")
  await prisma.tenantMember.deleteMany({ where: { id: memberId, tenantId } })
  revalidatePath("/team")
}
