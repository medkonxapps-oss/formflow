import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { generateTOTPSecret, getTOTPAuthUri } from "@/lib/totp"

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id }
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Generate a new secret
    const secret = generateTOTPSecret()

    // Optionally you can store this secret temporarily (e.g. in redis) 
    // or directly on the user record but keep `twoFactorEnabled = false` until verified.
    await prisma.user.update({
      where: { id: user.id },
      data: {
        twoFactorSecret: secret,
        twoFactorEnabled: false // Remains false until they verify the first code!
      }
    })

    const uri = getTOTPAuthUri(secret, user.email || user.name || "User")

    return NextResponse.json({ 
      success: true, 
      secret,
      uri
    })

  } catch (error: any) {
    console.error("[2FA Generate]", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
