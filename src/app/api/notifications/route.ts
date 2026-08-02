import { logger } from "@/lib/logger"
import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    let tenantId = searchParams.get("tenantId")

    if (!tenantId) {
      // Infer from user's memberships
      const memberships = await prisma.tenantMember.findMany({
        where: { userId: session.user.id },
        select: { tenantId: true }
      })
      if (memberships.length === 0) {
        return NextResponse.json({ error: "No tenant found for user" }, { status: 400 })
      }
      tenantId = memberships[0].tenantId
    } else {
      // Verify tenant access
      const member = await prisma.tenantMember.findUnique({
        where: { userId_tenantId: { userId: session.user.id, tenantId } }
      })

      if (!member) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
      }
    }

    const notifications = await prisma.notification.findMany({
      where: { tenantId },
      orderBy: { createdAt: "desc" },
      take: 50 // Limit to recent 50
    })

    return NextResponse.json(notifications)
  } catch (error) {
    logger.error("Failed to fetch notifications", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()
    let { tenantId } = body

    if (!tenantId) {
      // Infer from user's memberships
      const memberships = await prisma.tenantMember.findMany({
        where: { userId: session.user.id },
        select: { tenantId: true }
      })
      if (memberships.length === 0) {
        return NextResponse.json({ error: "No tenant found for user" }, { status: 400 })
      }
      tenantId = memberships[0].tenantId
    } else {
      // Verify tenant access
      const member = await prisma.tenantMember.findUnique({
        where: { userId_tenantId: { userId: session.user.id, tenantId } }
      })

      if (!member) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
      }
    }

    // Mark all as read
    await prisma.notification.updateMany({
      where: { tenantId, read: false },
      data: { read: true }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    logger.error("Failed to mark notifications as read", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
