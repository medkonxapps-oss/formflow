import 'dotenv/config'
import prisma from './src/lib/prisma'

async function main() {
  const subs = await prisma.submission.findMany({
    where: { tenantId: 'cms719bfo0001jsv02h7jiilk' },
    select: { id: true, createdAt: true, status: true, formId: true }
  })
  
  console.log("Tenant cms719bfo0001jsv02h7jiilk Submissions:");
  for (const s of subs) {
    console.log(`- ${s.id}: ${s.createdAt.toISOString()}`);
  }
}
main()
