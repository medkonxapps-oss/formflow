/**
 * src/lib/tenant.ts
 * 
 * Central helper to resolve the "active workspace" for a signed-in user.
 * 
 * Priority:
 *   1. Cookie `active_tenant_id`  (set when user switches workspace)
 *   2. The user's first (oldest) TenantMember record (default)
 * 
 * Always validates that the user is actually a member of the resolved tenant
 * so a forged cookie cannot give access to another workspace.
 */

import { cookies } from "next/headers"
import { auth } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { redirect } from "next/navigation"

export const ACTIVE_TENANT_COOKIE = "active_tenant_id"

export async function getActiveTenantId(userId: string): Promise<string> {
  const cookieStore = await cookies()
  const cookieTenantId = cookieStore.get(ACTIVE_TENANT_COOKIE)?.value

  if (cookieTenantId) {
    // Verify the user is actually a member of this tenant (security check)
    const membership = await prisma.tenantMember.findUnique({
      where: { userId_tenantId: { userId, tenantId: cookieTenantId } },
    })
    if (membership) return cookieTenantId
    // Cookie is stale/forged — fall through to default
  }

  // Default: first membership
  const first = await prisma.tenantMember.findFirst({
    where: { userId },
    orderBy: { createdAt: "asc" },
  })
  if (!first) throw new Error("No workspace found for user")
  return first.tenantId
}

/** Shorthand used in server actions — redirects to /login if not authenticated */
export async function requireActiveTenant() {
  const session = await auth()
  if (!session?.user?.id) redirect("/login")
  const userId = session.user.id

  const tenantId = await getActiveTenantId(userId)

  const membership = await prisma.tenantMember.findUnique({
    where: { userId_tenantId: { userId, tenantId } },
  })
  if (!membership) throw new Error("No workspace access")

  return { tenantId, role: membership.role, userId }
}
