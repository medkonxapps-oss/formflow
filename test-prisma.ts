import 'dotenv/config'
import prisma from './src/lib/prisma'

async function main() {
  try {
    const res = await prisma.tenantMember.findFirst({
      where: { userId: "test", tenantId: "test" }
    })
    console.log("Success:", res)
  } catch (e) {
    console.error("Prisma error:", e)
  }
}

main()
