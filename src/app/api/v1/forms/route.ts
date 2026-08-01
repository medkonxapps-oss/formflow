import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { validateApiKey, corsHeaders } from "@/lib/api-auth"

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders })
}

// GET /api/v1/forms — List all forms for the authenticated tenant
export async function GET(request: NextRequest) {
  const tenantId = await validateApiKey(request)
  if (!tenantId) {
    return NextResponse.json(
      { error: "Unauthorized. Provide a valid API key via Authorization: Bearer <key>" },
      { status: 401, headers: corsHeaders }
    )
  }

  const { searchParams } = new URL(request.url)
  const status = searchParams.get("status") // draft | published | archived
  const page = Math.max(1, parseInt(searchParams.get("page") || "1"))
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "20")))
  const skip = (page - 1) * limit

  const where = {
    tenantId,
    ...(status ? { status } : {}),
  }

  const [forms, total] = await Promise.all([
    prisma.form.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      select: {
        id: true,
        name: true,
        slug: true,
        status: true,
        views: true,
        createdAt: true,
        updatedAt: true,
        _count: { select: { submissions: true } },
      },
    }),
    prisma.form.count({ where }),
  ])

  return NextResponse.json(
    {
      data: forms.map((f) => ({ ...f, submissions: f._count.submissions, _count: undefined })),
      meta: { total, page, limit, pages: Math.ceil(total / limit) },
    },
    { headers: corsHeaders }
  )
}
