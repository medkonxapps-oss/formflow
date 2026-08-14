import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { auth } from "@/lib/auth";

export async function GET(request: NextRequest) {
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

    // Redact secrets before export (webhook secrets, integration configs, api keys)
    const safeTenant = {
      ...tenant,
      apiKeys: tenant.apiKeys.map((k: any) => ({ ...k, key: "REDACTED", keyHash: "REDACTED" })),
      webhooks: tenant.webhooks.map((w: any) => ({ ...w, secret: "REDACTED" })),
      integrations: tenant.integrations.map((i: any) => ({ ...i, config: "REDACTED" })),
    };

    // Log the export action
    await prisma.auditLog.create({
      data: {
        tenantId,
        userId: session.user.id,
        action: "tenant.data_export",
        meta: { exportedAt: new Date().toISOString() }
      }
    });

    return new NextResponse(JSON.stringify(safeTenant, null, 2), {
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
