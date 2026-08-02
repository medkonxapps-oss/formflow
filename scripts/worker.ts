import { Worker } from 'bullmq'
import Redis from 'ioredis'
import { applyAutomationRules, fireWebhooks } from "../src/lib/automation"
import { triggerWebhooks } from "../src/lib/webhooks"
import { sendSubmissionNotification } from "../src/lib/email"

// Use environment variables or fallback to a local default
const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
console.log(`[Worker] Connecting to Redis at ${redisUrl}...`);
const connection = new Redis(redisUrl);

console.log("[Worker] Initializing submission-processing worker...");
export const worker = new Worker('submission-processing', async job => {
  const { type, data } = job.data
  
  console.log(`[Worker] Processing job ${job.id} of type ${type}...`);
  try {
    switch (type) {
      case 'automation':
        await applyAutomationRules(data.tenantId, data.submissionId, data.payload, data.meta, data.formInfo)
        break;
      case 'webhook':
        await fireWebhooks(data.tenantId, "submission.created", data.webhookData)
        break;
      case 'developer-webhook':
        await triggerWebhooks(data.tenantId, "form.submitted", data.devWebhookData)
        break;
      case 'email-notification':
        await sendSubmissionNotification(data.emailData)
        break;
      default:
        console.warn(`[Worker] Unknown job type: ${type}`);
    }
    console.log(`[Worker] Successfully processed job ${job.id}`);
  } catch (error) {
    console.error(`[Worker] Error processing job ${job.id}:`, error);
    throw error;
  }
}, { connection })

// Graceful shutdown handling
const gracefulShutdown = async (signal: string) => {
  console.log(`\n[Worker] Received ${signal}, initiating graceful shutdown...`);
  try {
    await worker.close();
    console.log("[Worker] Closed nicely. Exiting.");
    process.exit(0);
  } catch (err) {
    console.error("[Worker] Error during shutdown:", err);
    process.exit(1);
  }
};

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

worker.on('ready', () => {
  console.log("[Worker] Ready and listening for jobs!");
});
worker.on('error', err => {
  console.error("[Worker] Redis or BullMQ connection error:", err);
});
