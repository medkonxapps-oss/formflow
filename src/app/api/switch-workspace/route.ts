import { logger } from "@/lib/logger"
import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { ACTIVE_TENANT_COOKIE } from "@/lib/tenant"

/**
 * POST /api/switch-workspace
 * Body: { tenantId: string }
 * 
 * Validates the user is a member of the target workspace, then sets the
 * active_tenant_id cookie so all subsequent server actions use that workspace.
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { tenantId } = await request.json()
    if (!tenantId || typeof tenantId !== "string") {
      return NextResponse.json({ error: "tenantId is required" }, { status: 400 })
    }

    // Security: verify the user is actually a member of this tenant
    const membership = await prisma.tenantMember.findUnique({
      where: { userId_tenantId: { userId: session.user.id, tenantId } },
    })

    if (!membership) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    const response = NextResponse.json({ success: true })
    response.cookies.set(ACTIVE_TENANT_COOKIE, tenantId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    })

    return response
  } catch (error) {
    logger.error("switch-workspace error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
