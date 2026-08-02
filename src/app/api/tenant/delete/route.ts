import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";

// Note: Replace this with your actual auth logic (e.g. auth() from Auth.js)
// import { auth } from "@/auth";

export async function DELETE(request: NextRequest) {
  try {
    // const session = await auth();
    // if (!session?.user?.id) {
    //   return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    // }

    const url = new URL(request.url);
    const tenantId = url.searchParams.get("tenantId");

    if (!tenantId) {
      return NextResponse.json({ error: "Missing tenantId" }, { status: 400 });
    }

    // Verify user has access to this tenant and is owner
    // const member = await prisma.tenantMember.findUnique({
    //   where: { userId_tenantId: { userId: session.user.id, tenantId } }
    // });
    // if (!member || member.role !== "owner") {
    //   return NextResponse.json({ error: "Unauthorized or not owner" }, { status: 403 });
    // }

    // Log the deletion intent before deleting the tenant
    // If the tenant is deleted, the cascade delete might remove this log depending on schema relation.
    // In many audit systems, audit logs for deletion should be kept or stored centrally.
    logger.info(`Tenant ${tenantId} deletion initiated by user`);
    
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
