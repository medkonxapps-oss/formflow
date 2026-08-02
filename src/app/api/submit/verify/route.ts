import { logger } from "@/lib/logger"
import { NextRequest, NextResponse } from "next/server";
import { decrypt } from "@/lib/encryption";
import prisma from "@/lib/prisma";
import { applyAutomationRules, fireWebhooks } from "@/lib/automation";
import { sendSubmissionNotification } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    const { formId, sessionId, paymentId, orderId } = await request.json();

    if (!formId) {
      return NextResponse.json({ error: "Form ID is required" }, { status: 400 });
    }

    const form = await prisma.form.findUnique({
      where: { id: formId },
      include: { tenant: { include: { members: { include: { user: true } } } } },
    });

    if (!form) {
      return NextResponse.json({ error: "Form not found" }, { status: 404 });
    }

    let submission;

    if (sessionId) {
      // Stripe
      submission = await prisma.submission.findFirst({
        where: { formId, paymentId: sessionId },
      });
      if (!submission) {
        return NextResponse.json({ error: "Submission not found" }, { status: 404 });
      }

      // Check Stripe session status
      const integration = await prisma.integration.findFirst({
        where: { tenantId: form.tenantId, type: "stripe", active: true },
      });
      if (!integration) {
        return NextResponse.json({ error: "Stripe integration missing" }, { status: 400 });
      }

      let config = {} as any;
      try { config = JSON.parse(decrypt(integration.config as string)); }
      catch (e) { config = integration.config as any; }
      const res = await fetch(`https://api.stripe.com/v1/checkout/sessions/${sessionId}`, {
        headers: {
          Authorization: `Bearer ${config.secretKey}`,
        },
      });
      const data = await res.json();
      if (data.payment_status !== "paid") {
        return NextResponse.json({ error: "Payment not completed" }, { status: 400 });
      }
    } else if (paymentId && orderId) {
      // Razorpay
      submission = await prisma.submission.findFirst({
        where: { formId, paymentId: orderId },
      });
      if (!submission) {
        return NextResponse.json({ error: "Submission not found" }, { status: 404 });
      }

      // Check Razorpay payment status
      const integration = await prisma.integration.findFirst({
        where: { tenantId: form.tenantId, type: "razorpay", active: true },
      });
      if (!integration) {
        return NextResponse.json({ error: "Razorpay integration missing" }, { status: 400 });
      }

      let config = {} as any;
      try { config = JSON.parse(decrypt(integration.config as string)); }
      catch (e) { config = integration.config as any; }
      const res = await fetch(`https://api.razorpay.com/v1/payments/${paymentId}`, {
        headers: {
          Authorization: `Basic ${Buffer.from(config.keyId + ":" + config.keySecret).toString("base64")}`,
        },
      });
      const data = await res.json();
      
      if (data.status !== "captured") {
        return NextResponse.json({ error: "Payment not captured" }, { status: 400 });
      }
    } else {
      return NextResponse.json({ error: "Invalid payment parameters" }, { status: 400 });
    }

    // Check if it's already paid
    if (submission.paymentStatus === "paid") {
      return NextResponse.json({ success: true, message: "Already verified", submission });
    }

    // Update submission
    submission = await prisma.submission.update({
      where: { id: submission.id },
      data: { paymentStatus: "paid" },
    });

    // Run Automations and Webhooks since they were skipped
    const appUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
    applyAutomationRules(form.tenantId, submission.id, submission.payload as Record<string, any>, {
      country: submission.country,
      device: submission.device,
      source: submission.source,
    }, {
      formName: form.name,
      formId: form.id,
      dashboardUrl: `${appUrl}/submissions`
    }).catch((e) => logger.error("Automation error:", e));

    fireWebhooks(form.tenantId, "submission.created", {
      formId: form.id,
      submissionId: submission.id,
      formName: form.name,
      dashboardUrl: `${appUrl}/submissions`,
      payload: submission.payload,
      meta: {
        country: submission.country,
        device: submission.device,
        source: submission.source,
      },
    }).catch((e) => logger.error("Webhook error:", e));

    const ownerMember = form.tenant?.members?.[0];
    if (ownerMember?.user?.email) {
      sendSubmissionNotification({
        toEmail: ownerMember.user.email,
        toName: ownerMember.user.name,
        formName: form.name,
        submissionId: submission.id,
        fields: submission.payload as Record<string, any>,
        submittedAt: submission.createdAt,
        dashboardUrl: `${appUrl}/submissions`,
      }).catch((e) => logger.error("Email notification error:", e));
    }

    return NextResponse.json({ success: true, submission });
  } catch (error) {
    logger.error("Payment verification error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
