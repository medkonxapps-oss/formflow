import { logger } from "@/lib/logger"
import NextAuth from "next-auth"
import Google from "next-auth/providers/google"
import Credentials from "next-auth/providers/credentials"
import { PrismaAdapter } from "@auth/prisma-adapter"
import prisma from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { verifyTOTP } from "@/lib/totp"

// Slugify a workspace name into a URL-safe, unique tenant slug
async function makeUniqueTenantSlug(base: string) {
  const root = base.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "workspace"
  let slug = root
  let i = 1
  while (await prisma.tenant.findUnique({ where: { slug } })) {
    slug = `${root}-${++i}`
  }
  return slug
}

// Ensures a signed-in user always has a workspace (Tenant) to operate in.
// Called after OAuth sign-in (Google) since those users skip our signup form.
export async function ensureTenantForUser(userId: string, name?: string | null, email?: string | null) {
  const existing = await prisma.tenantMember.findFirst({ where: { userId } })
  if (existing) return existing.tenantId

  const base = name || email?.split("@")[0] || "My Workspace"
  const slug = await makeUniqueTenantSlug(base)
  const tenant = await prisma.tenant.create({
    data: {
      name: `${base}'s Workspace`,
      slug,
      members: { create: { userId, role: "owner" } },
    },
  })
  return tenant.id
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      allowDangerousEmailAccountLinking: true,
      authorization: {
        params: {
          prompt: "select_account",
        },
      },
      profile(profile) {
        if (process.env.NODE_ENV === "development") {
          logger.info("================= GOOGLE OAUTH PROFILE =================")
          logger.info(profile)
          logger.info("========================================================")
        }
        return {
          id: profile.sub,
          name: profile.name,
          email: profile.email,
          image: profile.picture,
        }
      }
    }),
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        totp: { label: "2FA Code", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
        })

        if (!user || !user.passwordHash) {
          return null
        }

        const isValid = await bcrypt.compare(
          credentials.password as string,
          user.passwordHash
        )

        if (!isValid) {
          return null
        }

        // 2FA Enforcement
        if (user.twoFactorEnabled && user.twoFactorSecret) {
          const totpCode = credentials.totp as string
          if (!totpCode || totpCode.trim() === "") {
            throw new Error("2FA_REQUIRED") // Custom error string we can parse on the client
          }
          const isTotpValid = verifyTOTP(totpCode, user.twoFactorSecret)
          if (!isTotpValid) {
            throw new Error("INVALID_2FA")
          }
        }

        return user
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) {
        token.id = user.id
        // Every signed-in user must belong to a workspace. Credentials signups
        // create their tenant during signUp(); OAuth users get one here on first login.
        token.tenantId = await ensureTenantForUser(user.id, user.name, user.email)
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.tenantId = token.tenantId as string
      }
      return session
    },
  },
  pages: {
    signIn: "/login",
  },
})
