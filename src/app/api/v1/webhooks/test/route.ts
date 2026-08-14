import { NextRequest, NextResponse } from "next/server"
import { corsHeaders, validateApiKey } from "@/lib/api-auth"
import { isIP } from "net"
import { lookup } from "dns/promises"

// ── SSRF protection helpers ───────────────────────────────────────────────

function isPrivateIPv4(ip: string): boolean {
  const parts = ip.split(".").map(Number)
  if (parts.length !== 4) return false
  const [a, b] = parts
  if (a === 10) return true                        // 10.0.0.0/8
  if (a === 172 && b >= 16 && b <= 31) return true // 172.16.0.0/12
  if (a === 192 && b === 168) return true          // 192.168.0.0/16
  if (a === 127) return true                       // loopback
  if (a === 169 && b === 254) return true          // link-local / cloud metadata
  if (a === 0) return true                         // "this" network
  if (a === 100 && b >= 64 && b <= 127) return true // CGNAT
  if (a === 198 && (b === 18 || b === 19)) return true // benchmarking
  if (a === 192 && b === 88 && parts[2] === 99) return true // deprecated 6to4 relay
  return false
}

function isPrivateIPv6(ip: string): boolean {
  const lower = ip.toLowerCase()
  if (lower === "::" || lower === "::1") return true
  if (lower.startsWith("fc") || lower.startsWith("fd")) return true // fc00::/7 ULA
  if (/^fe[89ab]/.test(lower)) return true         // fe80::/10 link-local
  if (lower.startsWith("::ffff:")) return true     // IPv4-mapped (checked separately)
  if (lower.startsWith("2001:db8")) return true    // documentation range
  return false
}

async function isPrivateTarget(urlStr: string): Promise<boolean> {
  const u = new URL(urlStr)
  if (u.protocol !== "http:" && u.protocol !== "https:") return true

  const hostname = u.hostname.replace(/^\[|\]$/g, "")
  if (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal") ||
    hostname.endsWith(".localdomain") ||
    hostname.endsWith(".lan")
  ) {
    return true
  }

  const ipType = isIP(hostname)
  if (ipType === 4) return isPrivateIPv4(hostname)
  if (ipType === 6) return isPrivateIPv6(hostname)

  try {
    const addresses = await lookup(hostname, { all: true, verbatim: true })
    return addresses.some((a) =>
      isIP(a.address) === 4 ? isPrivateIPv4(a.address) : isPrivateIPv6(a.address)
    )
  } catch {
    return true // unresolvable hostname — treat as unsafe
  }
}

// POST /api/v1/webhooks/test — Test a webhook URL with a sample payload
export async function POST(request: NextRequest) {
  try {
    const tenantId = await validateApiKey(request)
    if (!tenantId) {
      return NextResponse.json(
        { error: "Unauthorized. Provide a valid API key via Authorization: Bearer <key>" },
        { status: 401, headers: corsHeaders }
      )
    }

    const { url } = await request.json()
    if (!url || typeof url !== "string") {
      return NextResponse.json({ error: "Invalid URL" }, { status: 400 })
    }

    let target: URL
    try {
      target = new URL(url)
    } catch {
      return NextResponse.json({ error: "Invalid URL" }, { status: 400 })
    }

    // Block SSRF: private/loopback/link-local/metadata targets
    if (await isPrivateTarget(target.toString())) {
      return NextResponse.json(
        { error: "This URL is not allowed for security reasons." },
        { status: 403, headers: corsHeaders }
      )
    }

    const samplePayload = {
      event: "submission.created",
      timestamp: new Date().toISOString(),
      data: {
        formId: "test_form_id",
        submissionId: "test_submission_id",
        data: {
          name: "Test User",
          email: "test@example.com",
          message: "This is a test webhook from FormFlow",
        },
      },
    }

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 10000) // 10s timeout

    try {
      const res = await fetch(target.toString(), {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-FormFlow-Event": "test" },
        body: JSON.stringify(samplePayload),
        signal: controller.signal,
        redirect: "error", // do not follow redirects (SSRF via redirects)
      })
      clearTimeout(timeout)

      return NextResponse.json(
        {
          success: res.ok,
          statusCode: res.status,
          statusText: res.statusText,
          message: res.ok
            ? `Webhook delivered successfully (${res.status})`
            : `Webhook returned error status ${res.status}`,
        },
        { headers: corsHeaders }
      )
    } catch (fetchErr: any) {
      clearTimeout(timeout)
      const isTimeout = fetchErr.name === "AbortError"
      return NextResponse.json(
        {
          success: false,
          message: isTimeout ? "Request timed out after 10 seconds" : `Connection failed: ${fetchErr.message}`,
        },
        { status: 200, headers: corsHeaders }
      )
    }
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }
}
