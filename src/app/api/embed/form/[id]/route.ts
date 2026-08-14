import { logger } from "@/lib/logger"
import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"

export const dynamic = 'force-dynamic'

// OPTIONS handler for CORS preflight requests
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  })
}

// GET /api/embed/form/[id] — Public, cached form config for embed.js
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  if (!id) {
    return NextResponse.json({ error: "Form ID required" }, { status: 400 })
  }

  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  }

  try {
    const variant = request.nextUrl.searchParams.get("variant")

    const form = await prisma.form.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        fields: true,
        fieldsB: true,
        settings: true,
        abTestEnabled: true,
        status: true,
      }
    })

    if (!form) {
      return NextResponse.json(
        { error: "Form not found" },
        { status: 404, headers: corsHeaders }
      )
    }

    // Note: we allow draft forms to load so builders can preview their pages
    // before publishing the form. Only archived forms are blocked.
    if (form.status === "archived") {
      return NextResponse.json(
        { error: "Form is archived" },
        { status: 403, headers: corsHeaders }
      )
    }

    const isVariantB = form.abTestEnabled && variant === "B"
    const finalFields = (isVariantB && form.fieldsB) ? form.fieldsB : form.fields

    const config = {
      id: form.id,
      name: form.name,
      status: form.status,
      fields: finalFields,
      settings: form.settings,
    }

    // Best-effort view tracking — every time the embed loads a form's config counts as a view.
    prisma.form.update({ where: { id: form.id }, data: { views: { increment: 1 } } }).catch(() => {})

    return NextResponse.json(config, {
      headers: corsHeaders,
    })
  } catch (error) {
    logger.error("Embed API Error:", error)
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500, headers: corsHeaders }
    )
  }
}
