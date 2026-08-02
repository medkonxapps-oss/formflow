import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { verifyTOTP } from "@/lib/totp"

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { code } = await request.json()

    if (!code || code.length !== 6) {
      return NextResponse.json({ error: "Invalid code format" }, { status: 400 })
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id }
    })

    if (!user || !user.twoFactorSecret) {
      return NextResponse.json({ error: "2FA is not setup for this user" }, { status: 400 })
    }

    const isValid = verifyTOTP(code, user.twoFactorSecret)

    if (!isValid) {
      return NextResponse.json({ error: "Incorrect verification code" }, { status: 400 })
    }

    // Mark 2FA as fully enabled now that they verified it
    await prisma.user.update({
      where: { id: user.id },
      data: { twoFactorEnabled: true }
    })

    return NextResponse.json({ success: true })

  } catch (error: any) {
    console.error("[2FA Verify]", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}

// A DELETE method to disable 2FA
export async function DELETE(request: NextRequest) {
  try {
    const session = await auth()
    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        twoFactorEnabled: false,
        twoFactorSecret: null
      }
    })

    return NextResponse.json({ success: true })

  } catch (error: any) {
    console.error("[2FA Disable]", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
