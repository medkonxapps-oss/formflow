import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { validateApiKey, corsHeaders } from "@/lib/api-auth"

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders })
}

// GET /api/v1/forms/:id — Get a single form
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const tenantId = await validateApiKey(request)
  if (!tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: corsHeaders })
  }

  const { id } = await params
  const form = await prisma.form.findFirst({
    where: { id, tenantId },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      status: true,
      fields: true,
      settings: true,
      views: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { submissions: true } },
    },
  })

  if (!form) {
    return NextResponse.json({ error: "Form not found" }, { status: 404, headers: corsHeaders })
  }

  return NextResponse.json(
    { ...form, submissions: form._count.submissions, _count: undefined },
    { headers: corsHeaders }
  )
}

// DELETE /api/v1/forms/:id — Delete a form
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const tenantId = await validateApiKey(request)
  if (!tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: corsHeaders })
  }

  const { id } = await params
  const form = await prisma.form.findFirst({ where: { id, tenantId } })
  if (!form) {
    return NextResponse.json({ error: "Form not found" }, { status: 404, headers: corsHeaders })
  }

  await prisma.form.delete({ where: { id } })
  return NextResponse.json({ success: true }, { headers: corsHeaders })
}
