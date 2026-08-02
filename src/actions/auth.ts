"use server"
import { logger } from "@/lib/logger"

import prisma from "@/lib/prisma"
import bcrypt from "bcryptjs"
import crypto from "crypto"
import { Resend } from "resend"

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null

export async function signUp({
  name,
  email,
  password,
  workspace,
}: {
  name: string
  email: string
  password: string
  workspace: string
}) {
  const cleanEmail = email.trim().toLowerCase()

  if (!name.trim()) return { error: "Please enter your full name." }
  if (!cleanEmail.includes("@")) return { error: "Please enter a valid email address." }
  if (password.length < 8) return { error: "Password must be at least 8 characters." }
  if (!workspace.trim()) return { error: "Please give your workspace a name." }

  const existing = await prisma.user.findUnique({ where: { email: cleanEmail } })
  if (existing) return { error: "An account with this email already exists." }

  const passwordHash = await bcrypt.hash(password, 10)

  const base = workspace.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "workspace"
  let slug = base
  let i = 1
  while (await prisma.tenant.findUnique({ where: { slug } })) {
    slug = `${base}-${++i}`
  }

  await prisma.user.create({
    data: {
      name: name.trim(),
      email: cleanEmail,
      passwordHash,
      tenants: {
        create: {
          role: "owner",
          tenant: {
            create: { name: workspace.trim(), slug },
          },
        },
      },
    },
  })

  return { success: true }
}

export async function requestPasswordReset(email: string) {
  const cleanEmail = email.trim().toLowerCase()
  if (!cleanEmail.includes("@")) return { error: "Please enter a valid email address." }

  // Always return success to prevent email enumeration
  const user = await prisma.user.findUnique({ where: { email: cleanEmail } })
  if (!user) return { success: true }

  // Delete existing tokens for this email — use raw SQL to bypass Prisma client caching issues
  await prisma.$executeRaw`DELETE FROM "PasswordResetToken" WHERE email = ${cleanEmail}`

  // Create new token (1 hour expiry)
  const token = crypto.randomBytes(32).toString("hex")
  const expires = new Date(Date.now() + 60 * 60 * 1000)
  const id = `prt_${crypto.randomBytes(12).toString("hex")}`

  await prisma.$executeRaw`INSERT INTO "PasswordResetToken" (id, email, token, expires, "createdAt") VALUES (${id}, ${cleanEmail}, ${token}, ${expires}, NOW())`

  const appUrl = process.env.NEXTAUTH_URL || "http://localhost:3000"
  const resetUrl = `${appUrl}/reset-password?token=${token}`
  const from = process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev"

  if (resend) {
    const { error } = await resend.emails.send({
      from,
      to: cleanEmail,
      subject: "Reset your FormFlow password",
      html: `
        <div style="font-family:Inter,system-ui,sans-serif;max-width:560px;margin:0 auto;padding:40px 20px;">
          <div style="background:#2F5DF2;padding:24px 32px;border-radius:12px 12px 0 0;">
            <p style="color:#fff;font-size:20px;font-weight:700;margin:0;">FormFlow</p>
          </div>
          <div style="background:#fff;border:1px solid #E5E7EB;border-top:none;border-radius:0 0 12px 12px;padding:32px;">
            <h2 style="font-size:18px;font-weight:600;color:#16181D;margin:0 0 8px;">Reset your password</h2>
            <p style="font-size:13px;color:#61646C;margin:0 0 24px;">
              We received a request to reset the password for your FormFlow account associated with <strong>${cleanEmail}</strong>.
              Click the button below to set a new password. This link expires in 1 hour.
            </p>
            <a href="${resetUrl}" style="display:inline-block;background:#2F5DF2;color:#fff;text-decoration:none;font-size:14px;font-weight:500;padding:12px 28px;border-radius:8px;">
              Reset Password
            </a>
            <p style="font-size:12px;color:#9498A2;margin:24px 0 0;">
              If you didn't request this, you can safely ignore this email.
            </p>
          </div>
        </div>
      `,
      text: `Reset your FormFlow password\n\nClick this link to reset your password:\n${resetUrl}\n\nThis link expires in 1 hour. If you didn't request this, ignore this email.`,
    })
    
    if (error) {
      logger.error("Resend error:", error)
      return { error: "Failed to send reset email. " + error.message }
    }
  } else {
    // Dev fallback — log to console
    logger.info(`[dev] Password reset link for ${cleanEmail}:\n${resetUrl}`)
  }

  return { success: true }
}

export async function resetPassword(token: string, newPassword: string) {
  if (!token) return { error: "Invalid reset link." }
  if (newPassword.length < 8) return { error: "Password must be at least 8 characters." }

  const records = await prisma.$queryRaw<Array<{id: string, email: string, token: string, expires: Date}>>`
    SELECT id, email, token, expires FROM "PasswordResetToken" WHERE token = ${token} LIMIT 1
  `
  const record = records[0]

  if (!record) return { error: "This reset link is invalid or has already been used." }
  if (record.expires < new Date()) return { error: "This reset link has expired. Please request a new one." }

  const passwordHash = await bcrypt.hash(newPassword, 10)

  await prisma.user.update({
    where: { email: record.email },
    data: { passwordHash },
  })

  // Invalidate all reset tokens for this email
  await prisma.$executeRaw`DELETE FROM "PasswordResetToken" WHERE email = ${record.email}`

  return { success: true }
}
