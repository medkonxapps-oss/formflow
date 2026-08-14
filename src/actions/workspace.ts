"use server"
import { logger } from "@/lib/logger"

import prisma from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { requireActiveTenant, ACTIVE_TENANT_COOKIE } from "@/lib/tenant"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { cookies } from "next/headers"

/** Switch to a different workspace */
export async function switchWorkspace(tenantId: string) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")

  // Security: verify the user is actually a member of this tenant
  const membership = await prisma.tenantMember.findUnique({
    where: { userId_tenantId: { userId: session.user.id, tenantId } },
  })

  if (!membership) {
    throw new Error("Access denied")
  }

  const cookieStore = await cookies()
  cookieStore.set(ACTIVE_TENANT_COOKIE, tenantId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  })

  revalidatePath("/", "layout")
}

/** Get current active workspace ID */
export async function getActiveWorkspaceId() {
  try {
    const tenant = await requireActiveTenant()
    return tenant.tenantId
  } catch {
    return null
  }
}

/** List all workspaces the current user belongs to */
export async function listMyWorkspaces() {
  const session = await auth()
  if (!session?.user?.id) return []

  const memberships = await prisma.tenantMember.findMany({
    where: { userId: session.user.id },
    include: {
      tenant: {
        select: {
          id: true,
          name: true,
          slug: true,
          plan: true,
          logo: true,
          createdAt: true,
        },
      },
    },
    orderBy: { createdAt: "asc" },
  })

  return memberships.map((m: any) => ({
    ...m.tenant,
    role: m.role,
    membershipId: m.id,
  }))
}

/** Create a brand-new workspace and add the current user as owner */
export async function createWorkspace(name: string) {
  const session = await auth()
  if (!session?.user?.id) redirect("/login")

  const trimmed = name.trim()
  if (!trimmed) throw new Error("Workspace name cannot be empty")

  const base = trimmed.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "workspace"
  let slug = base
  let i = 1
  while (await prisma.tenant.findUnique({ where: { slug } })) {
    slug = `${base}-${++i}`
  }

  const tenant = await prisma.tenant.create({
    data: {
      name: trimmed,
      slug,
      members: {
        create: { userId: session.user.id, role: "owner" },
      },
    },
  })

  revalidatePath("/settings")
  return tenant
}

/**
 * Transfer ownership of the ACTIVE workspace to another user by email.
 * - The requesting user must be the current owner.
 * - The target user must already have a FormFlow account (no placeholder
 *   accounts are created to prevent email pre-registration).
 * - The target user gets "owner" role; caller becomes "admin".
 */
export async function transferOwnership(targetEmail: string) {
  const { tenantId, role } = await requireActiveTenant()

  if (role !== "owner") throw new Error("Only the owner can transfer workspace ownership")

  const session = await auth()
  if (!session?.user?.id) redirect("/login")

  const cleanEmail = targetEmail.trim().toLowerCase()
  if (!cleanEmail.includes("@")) throw new Error("Please enter a valid email address")

  // The target user must already have an account
  const targetUser = await prisma.user.findUnique({ where: { email: cleanEmail } })
  if (!targetUser) {
    throw new Error("No account found with this email. Ask them to sign up first.")
  }

  if (targetUser.id === session.user.id) {
    throw new Error("You are already the owner of this workspace")
  }

  // Generate transfer token
  const crypto = require("crypto")
  const token = crypto.randomBytes(32).toString("hex")

  // Clear any existing transfer tokens for this workspace
  await prisma.workspaceTransferToken.deleteMany({
    where: { tenantId }
  })

  // Create new transfer token, valid for 24 hours
  await prisma.workspaceTransferToken.create({
    data: {
      tenantId,
      email: cleanEmail,
      token,
      expires: new Date(Date.now() + 24 * 60 * 60 * 1000)
    }
  })

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  const transferLink = `${appUrl}/accept-transfer?token=${token}`
  // NOTE: the transfer link is deliberately NOT logged (it contains a one-time token)
  logger.info(`Workspace transfer link created for ${cleanEmail} (tenant ${tenantId})`)

  return { link: transferLink }
}

export async function acceptWorkspaceTransfer(token: string) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Not logged in")

  const transferToken = await prisma.workspaceTransferToken.findUnique({
    where: { token },
    include: { tenant: true }
  })

  if (!transferToken) throw new Error("Invalid or expired transfer link.")
  if (transferToken.expires < new Date()) {
    await prisma.workspaceTransferToken.delete({ where: { id: transferToken.id } })
    throw new Error("Transfer link has expired.")
  }

  // The accepting user must be the person the transfer was created for
  const sessionEmail = session.user.email?.trim().toLowerCase()
  if (!sessionEmail || sessionEmail !== transferToken.email) {
    throw new Error("This transfer link belongs to a different account.")
  }

  // Get current owner(s) and demote them
  const currentOwners = await prisma.tenantMember.findMany({
    where: { tenantId: transferToken.tenantId, role: "owner" }
  })

  await prisma.$transaction(async (tx: any) => {
    // Demote current owners -> admin
    for (const owner of currentOwners) {
      await tx.tenantMember.update({
        where: { id: owner.id },
        data: { role: "admin" }
      })
    }

    // Upsert target user membership -> owner
    await tx.tenantMember.upsert({
      where: { userId_tenantId: { userId: session.user.id, tenantId: transferToken.tenantId } },
      update: { role: "owner" },
      create: { userId: session.user.id, tenantId: transferToken.tenantId, role: "owner" },
    })

    // Delete token
    await tx.workspaceTransferToken.delete({ where: { id: transferToken.id } })
  })

  revalidatePath("/settings")
  revalidatePath("/team")
  
  return { success: true }
}

/** Leave a workspace (cannot leave if you are the sole owner) */
export async function leaveWorkspace(tenantId: string) {
  const session = await auth()
  if (!session?.user?.id) redirect("/login")

  const membership = await prisma.tenantMember.findUnique({
    where: { userId_tenantId: { userId: session.user.id, tenantId } },
  })
  if (!membership) throw new Error("You are not a member of this workspace")

  if (membership.role === "owner") {
    // Count other owners
    const otherOwners = await prisma.tenantMember.count({
      where: { tenantId, role: "owner", userId: { not: session.user.id } },
    })
    if (otherOwners === 0) {
      throw new Error("Cannot leave workspace: you are the sole owner. Transfer ownership first.")
    }
  }

  await prisma.tenantMember.delete({
    where: { userId_tenantId: { userId: session.user.id, tenantId } },
  })

  revalidatePath("/settings")
}
