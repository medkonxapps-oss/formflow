import { logger } from "@/lib/logger"
import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id: notificationId } = await params

    // Fetch the notification to check tenantId
    const notification = await prisma.notification.findUnique({
      where: { id: notificationId }
    })

    if (!notification) {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }

    // Verify tenant access
    const member = await prisma.tenantMember.findUnique({
      where: { userId_tenantId: { userId: session.user.id, tenantId: notification.tenantId } }
    })

    if (!member) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    // Mark as read
    await prisma.notification.update({
      where: { id: notificationId },
      data: { read: true }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    logger.error("Failed to mark notification as read", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
