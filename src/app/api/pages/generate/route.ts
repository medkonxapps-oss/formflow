import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getAIProvider, PageContentSchema } from "@/lib/ai/provider"
import crypto from "crypto"
import { requireActiveTenant } from "@/lib/tenant"
import prisma from "@/lib/prisma"

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { prompt, stylePreset, mode } = body

    if (!prompt) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const { tenantId } = await requireActiveTenant()

    // ── Code Editor Mode: skip AI, create blank page ───────────────────────
    if (mode === "code_editor") {
      const slug = `page-${crypto.randomBytes(4).toString("hex")}`
      const page = await prisma.page.create({
        data: {
          tenantId,
          slug,
          title: "Untitled Code Page",
          content: {
            mode: "code_editor",
            html: "",
            css: "",
            js: "",
          },
          theme: { color: "blue", radius: "md" },
          generationPrompt: prompt,
          aiModel: "code-editor",
        }
      })
      return NextResponse.json({ success: true, pageId: page.id, slug: page.slug })
    }

    // TODO: Validate plan-tier generation quota here (using lib/limits.ts logic)

    const provider = getAIProvider()
    const aiDraft = await provider.generatePage(prompt, { stylePreset })

    // Validate generated output against schema
    const validation = PageContentSchema.safeParse(aiDraft)
    let finalContent = aiDraft

    if (!validation.success) {
      console.error("AI returned invalid structure:", validation.error)
      throw new Error(`AI generated invalid schema: ${validation.error.message}`)
    }

    // Create the page draft in database
    const slug = `page-${crypto.randomBytes(4).toString('hex')}`

    const page = await prisma.page.create({
      data: {
        tenantId,
        slug,
        title: "Untitled Page",
        content: finalContent,
        theme: {
          color: "blue",
          radius: "md"
        },
        generationPrompt: prompt,
        aiModel: "mock-v1"
      }
    })

    return NextResponse.json({ success: true, pageId: page.id, slug: page.slug })

  } catch (error: any) {
    console.error("[Pages Generate]", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}

