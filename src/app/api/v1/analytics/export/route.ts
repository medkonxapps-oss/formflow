import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function GET(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const searchParams = request.nextUrl.searchParams
  const formId = searchParams.get("formId")
  if (!formId) {
    return NextResponse.json({ error: "formId is required" }, { status: 400 })
  }

  const tenantMember = await prisma.tenantMember.findFirst({
    where: { userId: session.user.id },
    include: { tenant: { select: { plan: true } } }
  })
  
  if (!tenantMember) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (tenantMember.tenant.plan === "free") {
    return NextResponse.json({ error: "Premium feature locked" }, { status: 403 })
  }

  const form = await prisma.form.findFirst({
    where: { id: formId, tenantId: tenantMember.tenantId },
    select: { name: true }
  })

  if (!form) {
    return NextResponse.json({ error: "Form not found" }, { status: 404 })
  }

  const submissions = await prisma.submission.findMany({
    where: { formId, tenantId: tenantMember.tenantId },
    orderBy: { createdAt: "desc" },
  })

  // Generate CSV
  let csv = "ID,Created At,Status,Time to Complete (s),Country,City,Device,Browser,OS,UTM Source,UTM Medium,UTM Campaign,Payload Data\n"

  for (const sub of submissions) {
    const payloadStr = JSON.stringify(sub.payload).replace(/"/g, '""')
    const row = [
      sub.id,
      sub.createdAt.toISOString(),
      sub.status,
      sub.timeToComplete || "",
      sub.country || "",
      sub.city || "",
      sub.device || "",
      sub.browser || "",
      sub.os || "",
      sub.utmSource || "",
      sub.utmMedium || "",
      sub.utmCampaign || "",
      `"${payloadStr}"`
    ]
    csv += row.join(",") + "\n"
  }

  const fileName = `${form.name.replace(/\s+/g, '_').toLowerCase()}_report.csv`

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="${fileName}"`,
    },
  })
}
