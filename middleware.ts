import { getToken } from "next-auth/jwt"
import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"
import { Ratelimit } from "@upstash/ratelimit"
import { Redis } from "@upstash/redis"
import { getClientIp } from "@/lib/ip"

// Initialize rate limiter if Upstash is configured
const redisUrl = process.env.UPSTASH_REDIS_REST_URL
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN

let ratelimit: Ratelimit | null = null
let submitRatelimit: Ratelimit | null = null

if (redisUrl && redisToken) {
  const redis = new Redis({ url: redisUrl, token: redisToken })
  // General API rate limit (100 req per 10s per IP)
  ratelimit = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(100, "10 s"),
  })
  // Strict submit rate limit (10 req per minute per IP)
  submitRatelimit = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, "1 m"),
  })
}

// Public routes that don't require authentication
const publicRoutes = [
  "/login", 
  "/signup", 
  "/forgot-password", 
  "/reset-password", 
  "/home", 
  "/api/submit", 
  "/api/embed", 
  "/api/webhooks/stripe", 
  "/api/v1", 
  "/f/", 
  "/api-docs"
]

export default async function middleware(req: NextRequest) {
  const { nextUrl } = req
  const isApiAuthRoute = nextUrl.pathname.startsWith("/api/auth")
  const isPublicRoute = publicRoutes.some(route => nextUrl.pathname.startsWith(route))

  if (isApiAuthRoute) {
    return NextResponse.next()
  }

  // ─── Custom Domain Routing ────────────────────────────────────────────────
  const hostname = req.headers.get("host") || ""
  const isCustomDomain = 
    !hostname.includes("localhost") && 
    !hostname.includes("formflow.app") && 
    !hostname.includes("vercel.app")

  if (isCustomDomain) {
    // API or embed script routes: just pass along the domain in query params
    if (nextUrl.pathname.startsWith("/api/") || nextUrl.pathname.startsWith("/f/")) {
      const url = new URL(nextUrl.pathname, req.url)
      url.searchParams.set("domain", hostname)
      return NextResponse.rewrite(url)
    }
    // Public form view: map root or slug to /forms/[slug]
    const slug = nextUrl.pathname === "/" ? "" : nextUrl.pathname
    const url = new URL(`/forms${slug}`, req.url)
    url.searchParams.set("domain", hostname)
    return NextResponse.rewrite(url)
  }
  // ──────────────────────────────────────────────────────────────────────────

  // Rate Limiting Logic
  if (nextUrl.pathname.startsWith("/api/")) {
    const ip = getClientIp(req)
    
    if (nextUrl.pathname.startsWith("/api/submit") && submitRatelimit) {
      const { success, pending, limit, reset, remaining } = await submitRatelimit.limit(`submit_${ip}`)
      if (!success) {
        return NextResponse.json({ error: "Too many submissions. Please try again later." }, { status: 429 })
      }
    } else if (ratelimit) {
      const { success, pending, limit, reset, remaining } = await ratelimit.limit(`api_${ip}`)
      if (!success) {
        return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 })
      }
    }
  }

  const sessionCookie = 
    req.cookies.get("authjs.session-token") || 
    req.cookies.get("__Secure-authjs.session-token") || 
    req.cookies.get("next-auth.session-token") || 
    req.cookies.get("__Secure-next-auth.session-token")
    
  const isLoggedIn = !!sessionCookie

  if (!isLoggedIn && !isPublicRoute) {
    let callbackUrl = nextUrl.pathname
    if (nextUrl.search) {
      callbackUrl += nextUrl.search
    }
    const encodedCallbackUrl = encodeURIComponent(callbackUrl)
    return NextResponse.redirect(new URL(`/login?callbackUrl=${encodedCallbackUrl}`, nextUrl))
  }

  if (isLoggedIn && (nextUrl.pathname === "/login" || nextUrl.pathname === "/signup")) {
    return NextResponse.redirect(new URL("/", nextUrl))
  }

  return NextResponse.next()
}

// Optionally, don't invoke Middleware on some paths
export const config = {
  matcher: ["/((?!.+\\.[\\w]+$|_next).*)", "/", "/(api|trpc)(.*)"],
}
