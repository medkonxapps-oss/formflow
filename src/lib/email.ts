import { logger } from "@/lib/logger"
import { Resend } from "resend"

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null

export interface SubmissionEmailPayload {
  toEmail: string
  toName?: string | null
  formName: string
  submissionId: string
  fields: Record<string, any>
  submittedAt: Date
  dashboardUrl: string
}

export async function sendSubmissionNotification(payload: SubmissionEmailPayload) {
  if (!resend) {
    // Resend not configured — skip silently, log in dev
    if (process.env.NODE_ENV === "development") {
      logger.info("[email] RESEND_API_KEY not set — skipping notification email for submission", payload.submissionId)
    }
    return
  }

  const from = process.env.RESEND_FROM_EMAIL || "FormFlow <notifications@formflow.app>"

  const fieldsHtml = Object.entries(payload.fields)
    .filter(([key]) => !key.startsWith("_"))
    .map(
      ([key, value]) => `
        <tr>
          <td style="padding:8px 12px;font-size:12px;color:#9498A2;text-transform:uppercase;letter-spacing:0.05em;border-bottom:1px solid #F3F4F6;width:140px;vertical-align:top;">${escapeHtml(key)}</td>
          <td style="padding:8px 12px;font-size:14px;color:#16181D;border-bottom:1px solid #F3F4F6;">${escapeHtml(String(value ?? ""))}</td>
        </tr>`
    )
    .join("")

  const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#F9FAFB;font-family:Inter,system-ui,-apple-system,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#F9FAFB;padding:40px 20px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;border:1px solid #E5E7EB;overflow:hidden;max-width:560px;width:100%;">
        <!-- Header -->
        <tr>
          <td style="background:#2F5DF2;padding:24px 32px;">
            <p style="margin:0;font-size:20px;font-weight:700;color:#fff;">FormFlow</p>
            <p style="margin:4px 0 0;font-size:13px;color:rgba(255,255,255,0.75);">New submission received</p>
          </td>
        </tr>
        <!-- Body -->
        <tr>
          <td style="padding:28px 32px;">
            <p style="margin:0 0 6px;font-size:18px;font-weight:600;color:#16181D;">
              New submission on <span style="color:#2F5DF2;">${escapeHtml(payload.formName)}</span>
            </p>
            <p style="margin:0 0 24px;font-size:13px;color:#9498A2;">
              ${payload.submittedAt.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })} at ${payload.submittedAt.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
            </p>
            <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #E5E7EB;border-radius:8px;overflow:hidden;">
              ${fieldsHtml}
            </table>
            <div style="margin-top:28px;text-align:center;">
              <a href="${payload.dashboardUrl}" style="display:inline-block;background:#2F5DF2;color:#fff;text-decoration:none;font-size:14px;font-weight:500;padding:10px 24px;border-radius:8px;">
                View in Dashboard →
              </a>
            </div>
          </td>
        </tr>
        <!-- Footer -->
        <tr>
          <td style="padding:16px 32px;background:#F9FAFB;border-top:1px solid #E5E7EB;">
            <p style="margin:0;font-size:12px;color:#9498A2;text-align:center;">
              You're receiving this because you own the form "<strong>${escapeHtml(payload.formName)}</strong>". 
              Manage notifications in your <a href="${payload.dashboardUrl.replace("/submissions", "/settings")}" style="color:#2F5DF2;">settings</a>.
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`

  const text = `New submission on "${payload.formName}"\n\n${Object.entries(payload.fields)
    .filter(([k]) => !k.startsWith("_"))
    .map(([k, v]) => `${k}: ${String(v ?? "")}`)
    .join("\n")}\n\nView in dashboard: ${payload.dashboardUrl}`

  await resend.emails.send({
    from,
    to: payload.toEmail,
    subject: `New submission on "${payload.formName}"`,
    html,
    text,
  })
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}
