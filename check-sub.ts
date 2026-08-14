import 'dotenv/config'
import prisma from './src/lib/prisma'

async function main() {
  const allSubmissions = await prisma.submission.findMany({
    select: { id: true, tenantId: true, formId: true, createdAt: true, form: { select: { tenantId: true } } }
  })
  console.log("Total Submissions:", allSubmissions.length)
  
  if (allSubmissions.length > 0) {
    const tenantId = allSubmissions[0].tenantId;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const c1 = await prisma.submission.count({
      where: { tenantId: tenantId }
    });
    const c2 = await prisma.submission.count({
      where: { form: { tenantId: tenantId } }
    });
    const c3 = await prisma.submission.count({
      where: { tenantId: tenantId, createdAt: { gte: startOfMonth } }
    });
    
    console.log({ c1, c2, c3, startOfMonth })
  }
}
main()
