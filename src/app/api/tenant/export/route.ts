import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";

// Note: Replace this with your actual auth logic (e.g. auth() from Auth.js)
// import { auth } from "@/auth";

export async function GET(request: NextRequest) {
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

    // Verify user has access to this tenant
    // const member = await prisma.tenantMember.findUnique({
    //   where: { userId_tenantId: { userId: session.user.id, tenantId } }
    // });
    // if (!member || member.role !== "owner") {
    //   return NextResponse.json({ error: "Unauthorized or not owner" }, { status: 403 });
    // }

    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      include: {
        forms: {
          include: {
            submissions: true,
            analytics: true,
          }
        },
        members: true,
        automations: true,
        integrations: true,
        apiKeys: true,
        webhooks: true,
      }
    });

    if (!tenant) {
      return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
    }

    // Log the export action
    await prisma.auditLog.create({
      data: {
        tenantId,
        // userId: session.user.id,
        action: "tenant.data_export",
        meta: { exportedAt: new Date().toISOString() }
      }
    });

    return new NextResponse(JSON.stringify(tenant, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="tenant-export-${tenantId}.json"`
      }
    });

  } catch (error) {
    logger.error("Data export failed", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
