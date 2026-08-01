import { PrismaClient } from "@prisma/client"
const prisma = new PrismaClient()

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
