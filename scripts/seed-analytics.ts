import { PrismaClient } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import dotenv from "dotenv"
dotenv.config()

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log("Seeding mock analytics data...")

  // Get first tenant
  const tenant = await prisma.tenant.findFirst()
  if (!tenant) {
    console.log("No tenant found. Exiting.")
    return
  }

  // Ensure an Integration exists
  let integration = await prisma.integration.findFirst({ where: { tenantId: tenant.id } })
  if (!integration) {
    integration = await prisma.integration.create({
      data: {
        tenantId: tenant.id,
        name: "Mock Zapier",
        type: "zapier",
      }
    })
  }

  // Ensure an AutomationRule exists
  let rule = await prisma.automationRule.findFirst({ where: { tenantId: tenant.id } })
  if (!rule) {
    rule = await prisma.automationRule.create({
      data: {
        tenantId: tenant.id,
        name: "Mock Lead Alert",
      }
    })
  }

  // Ensure a Page exists
  let page = await prisma.page.findFirst({ where: { tenantId: tenant.id } })
  if (!page) {
    page = await prisma.page.create({
      data: {
        tenantId: tenant.id,
        title: "Mock Landing Page",
        slug: "mock-landing-page",
        content: "[]",
        theme: "{}",
      }
    })
  }

  // Generate data over the last 30 days
  const now = Date.now()
  const days = 30
  const msInDay = 24 * 60 * 60 * 1000

  console.log("Generating IntegrationLogs, AutomationRuns, and PageViews...")

  const automationRuns = []
  const integrationLogs = []
  const pageViews = []

  for (let i = 0; i < 200; i++) {
    // Random date within the last 30 days
    const randomDate = new Date(now - Math.floor(Math.random() * days * msInDay))
    
    automationRuns.push({
      tenantId: tenant.id,
      ruleId: rule.id,
      status: Math.random() > 0.1 ? "success" : "failure", // 90% success
      duration: Math.floor(Math.random() * 500) + 50,
      createdAt: randomDate,
    })

    integrationLogs.push({
      tenantId: tenant.id,
      integrationId: integration.id,
      status: Math.random() > 0.05 ? "success" : "failure", // 95% success
      statusCode: 200,
      endpoint: "https://hooks.zapier.com/hooks/catch/123",
      createdAt: randomDate,
    })

    pageViews.push({
      tenantId: tenant.id,
      pageId: page.id,
      device: Math.random() > 0.5 ? "Desktop" : "Mobile",
      country: Math.random() > 0.5 ? "US" : "UK",
      createdAt: randomDate,
    })
  }

  await prisma.automationRun.createMany({ data: automationRuns })
  await prisma.integrationLog.createMany({ data: integrationLogs })
  await prisma.pageView.createMany({ data: pageViews })

  console.log("Seed completed.")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
