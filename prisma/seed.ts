import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log("Seeding database...")

  const tenant = await prisma.tenant.upsert({
    where: { slug: "acme-corp" },
    update: {},
    create: {
      name: "Acme Corp",
      slug: "acme-corp",
      plan: "pro",
    },
  })
  console.log(`✅ Tenant created: ${tenant.name}`)

  const hashedPassword = await bcrypt.hash("password123", 10)
  const user = await prisma.user.upsert({
    where: { email: "admin@acme.com" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@acme.com",
      passwordHash: hashedPassword,
      tenants: {
        create: {
          tenantId: tenant.id,
          role: "owner",
        },
      },
    },
  })
  console.log(`✅ User created: ${user.email}`)

  const form = await prisma.form.upsert({
    where: { tenantId_slug: { tenantId: tenant.id, slug: "contact-form" } },
    update: {},
    create: {
      name: "Website Contact Form",
      slug: "contact-form",
      tenantId: tenant.id,
      fields: [
        { id: "name", type: "text", label: "Full Name", required: true, width: "full" },
        { id: "email", type: "email", label: "Email Address", required: true, width: "full" },
        { id: "message", type: "textarea", label: "Message", required: true, width: "full" },
      ],
      settings: {
        buttonText: "Send Message",
        successMessage: "Thank you! We'll get back to you shortly.",
      },
      status: "published",
    },
  })
  console.log(`✅ Form created: ${form.name}`)

  await prisma.submission.createMany({
    data: [
      {
        formId: form.id,
        tenantId: tenant.id,
        payload: { name: "Alice Johnson", email: "alice@example.com", message: "Love your product!" },
        status: "new",
      },
      {
        formId: form.id,
        tenantId: tenant.id,
        payload: { name: "Bob Smith", email: "bob@example.com", message: "Can I get a demo?" },
        status: "read",
      },
      {
        formId: form.id,
        tenantId: tenant.id,
        payload: { name: "Spam Bot", email: "buy@cheap.com", message: "Click here to buy" },
        status: "new",
        tags: ["spam"],
      },
    ],
  })
  console.log("✅ Sample submissions added")

  console.log("Seeding complete! 🚀")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
