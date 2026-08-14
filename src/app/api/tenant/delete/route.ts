import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { auth } from "@/lib/auth";

export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(request.url);
    const tenantId = url.searchParams.get("tenantId");

    if (!tenantId) {
      return NextResponse.json({ error: "Missing tenantId" }, { status: 400 });
    }

    // Verify the user is an owner of this tenant
    const member = await prisma.tenantMember.findUnique({
      where: { userId_tenantId: { userId: session.user.id, tenantId } }
    });
    if (!member || member.role !== "owner") {
      return NextResponse.json({ error: "Unauthorized or not owner" }, { status: 403 });
    }

    logger.info(`Tenant ${tenantId} deletion initiated by user ${session.user.id}`);

    await prisma.auditLog.create({
      data: {
        tenantId,
        userId: session.user.id,
        action: "tenant.deleted",
      },
    });

    // Perform full cascade deletion
    await prisma.tenant.delete({
      where: { id: tenantId }
    });

    return NextResponse.json({ success: true, message: "Tenant data deleted successfully" }, { status: 200 });

  } catch (error) {
    logger.error("Data deletion failed", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
