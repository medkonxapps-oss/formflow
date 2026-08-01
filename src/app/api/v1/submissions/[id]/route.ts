import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { validateApiKey, corsHeaders } from "@/lib/api-auth"

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders })
}

// GET /api/v1/submissions/:id — Get a single submission
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const tenantId = await validateApiKey(request)
  if (!tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: corsHeaders })
  }

  const { id } = await params
  const submission = await prisma.submission.findFirst({
    where: { id, tenantId },
    include: { form: { select: { name: true, slug: true } } },
  })

  if (!submission) {
    return NextResponse.json({ error: "Submission not found" }, { status: 404, headers: corsHeaders })
  }

  return NextResponse.json(submission, { headers: corsHeaders })
}

// PATCH /api/v1/submissions/:id — Update status, tags, notes
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const tenantId = await validateApiKey(request)
  if (!tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: corsHeaders })
  }

  const { id } = await params
  const existing = await prisma.submission.findFirst({ where: { id, tenantId } })
  if (!existing) {
    return NextResponse.json({ error: "Submission not found" }, { status: 404, headers: corsHeaders })
  }

  const body = await request.json()
  const allowed = ["status", "starred", "tags", "notes"]
  const patch: any = {}
  for (const key of allowed) {
    if (key in body) patch[key] = body[key]
  }

  const updated = await prisma.submission.update({ where: { id }, data: patch })
  return NextResponse.json(updated, { headers: corsHeaders })
}

// DELETE /api/v1/submissions/:id — Delete a submission
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const tenantId = await validateApiKey(request)
  if (!tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: corsHeaders })
  }

  const { id } = await params
  const existing = await prisma.submission.findFirst({ where: { id, tenantId } })
  if (!existing) {
    return NextResponse.json({ error: "Submission not found" }, { status: 404, headers: corsHeaders })
  }

  await prisma.submission.delete({ where: { id } })
  return NextResponse.json({ success: true }, { headers: corsHeaders })
}
