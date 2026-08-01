import { NextRequest, NextResponse } from "next/server"
import { corsHeaders } from "@/lib/api-auth"

// POST /api/v1/webhooks/test — Test a webhook URL with a sample payload
export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json()
    if (!url || !url.startsWith("http")) {
      return NextResponse.json({ error: "Invalid URL" }, { status: 400 })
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
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-FormFlow-Event": "test" },
        body: JSON.stringify(samplePayload),
        signal: controller.signal,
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
