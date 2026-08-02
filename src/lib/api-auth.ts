import { NextRequest } from "next/server"
import prisma from "@/lib/prisma"

import crypto from "crypto"

/**
 * Validates a Bearer API key from the Authorization header.
 * Returns tenantId if valid, null otherwise.
 */
export async function validateApiKey(request: NextRequest): Promise<string | null> {
  const auth = request.headers.get("authorization")
  if (!auth?.startsWith("Bearer ")) return null

  const key = auth.slice(7).trim()
  if (!key) return null

  const hashedKey = crypto.createHash("sha256").update(key).digest("hex")

  const apiKey = await prisma.apiKey.findUnique({
    where: { key: hashedKey },
    select: { tenantId: true, id: true },
  })
  if (!apiKey) return null

  // Update lastUsed timestamp (fire-and-forget)
  prisma.apiKey.update({
    where: { id: apiKey.id },
    data: { lastUsed: new Date() },
  }).catch(() => {})

  return apiKey.tenantId
}

export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
}
