import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { validateApiKey, corsHeaders } from "@/lib/api-auth"

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders })
}

// GET /api/v1/forms/:id/submissions — List submissions for a form
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<any> }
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

  const { searchParams } = new URL(request.url)
  const status = searchParams.get("status")
  const page = Math.max(1, parseInt(searchParams.get("page") || "1"))
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "20")))
  const skip = (page - 1) * limit
  const since = searchParams.get("since") // ISO date string

  const where = {
    formId: id,
    tenantId,
    ...(status ? { status } : {}),
    ...(since ? { createdAt: { gte: new Date(since) } } : {}),
  }

  const [submissions, total] = await Promise.all([
    prisma.submission.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      select: {
        id: true,
        payload: true,
        status: true,
        starred: true,
        tags: true,
        country: true,
        device: true,
        browser: true,
        source: true,
        createdAt: true,
      },
    }),
    prisma.submission.count({ where }),
  ])

  return NextResponse.json(
    { data: submissions, meta: { total, page, limit, pages: Math.ceil(total / limit) } },
    { headers: corsHeaders }
  )
}
