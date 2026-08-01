// test-notification.mjs
import { PrismaClient } from "@prisma/client"
import { Pool } from "pg"
import { PrismaPg } from "@prisma/adapter-pg"

const connectionString = process.env.DATABASE_URL
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  const tenant = await prisma.tenant.findFirst()
  if (!tenant) {
    console.log("No tenant found!")
    return
  }

  await prisma.notification.create({
    data: {
      tenantId: tenant.id,
      title: "New Submission",
      message: "You just got a new form submission!",
      type: "info",
      link: "/dashboard"
    }
  })

  console.log("Notification created for tenant:", tenant.name)
}

main().catch(console.error).finally(() => prisma.$disconnect())
