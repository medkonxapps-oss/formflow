import { logger } from "@/lib/logger"
import { applyAutomationRules, fireWebhooks } from "@/lib/automation"
import { sendSubmissionNotification } from "@/lib/email"
import { triggerWebhooks } from "@/lib/webhooks"

type SubmissionJob =
  | {
      type: "automation"
      data: {
        tenantId: string
        submissionId: string
        payload: Record<string, unknown>
        meta: Record<string, unknown>
        formInfo: { formName: string; dashboardUrl: string; formId: string }
      }
    }
  | {
      type: "webhook"
      data: {
        tenantId: string
        webhookData: Record<string, unknown>
      }
    }
  | {
      type: "developer-webhook"
      data: {
        tenantId: string
        devWebhookData: Record<string, unknown>
      }
    }
  | {
      type: "email-notification"
      data: {
        emailData: Parameters<typeof sendSubmissionNotification>[0]
      }
    }

async function processSubmissionJob(job: SubmissionJob) {
  switch (job.type) {
    case "automation":
      await applyAutomationRules(
        job.data.tenantId,
        job.data.submissionId,
        job.data.payload,
        job.data.meta,
        job.data.formInfo
      )
      return
    case "webhook":
      await fireWebhooks(job.data.tenantId, "submission.created", job.data.webhookData)
      return
    case "developer-webhook":
      await triggerWebhooks(job.data.tenantId, "form.submitted", job.data.devWebhookData)
      return
    case "email-notification":
      await sendSubmissionNotification(job.data.emailData)
      return
  }
}

export const submissionQueue = {
  async add(_name: string, job: SubmissionJob, options?: unknown) {
    void options
    await processSubmissionJob(job).catch((error) => {
      logger.error("[Queue] Failed to process submission job", error)
    })
  },
}
