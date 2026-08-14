/**
 * Best-effort client IP extraction that resists header spoofing.
 *
 * - `x-vercel-forwarded-for` is set by Vercel's edge proxy and cannot be
 *   forged by the client (it is overwritten), so it is preferred.
 * - `x-forwarded-for` is appended-to by trusted proxies, meaning the value
 *   *closest to the server* (rightmost) is the proxy-appended real IP.
 *   Taking the rightmost value prevents attackers from rotating the header
 *   to change their rate-limit key.
 */
export function getClientIp(request: { headers: Headers | { get(name: string): string | null } }): string {
  const vercelIp = request.headers.get("x-vercel-forwarded-for")
  if (vercelIp && vercelIp.trim()) {
    return vercelIp.trim()
  }

  const xff = request.headers.get("x-forwarded-for")
  if (xff) {
    const parts = xff
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
    if (parts.length > 0) {
      return parts[parts.length - 1]
    }
  }

  return "127.0.0.1"
}
