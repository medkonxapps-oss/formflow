import 'dotenv/config'
import prisma from './src/lib/prisma'

async function main() {
  const allSubmissions = await prisma.submission.findMany({
    select: { id: true, tenantId: true, formId: true, createdAt: true }
  })
  
  const tenants = [...new Set(allSubmissions.map(s => s.tenantId))];
  
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  for (const tenantId of tenants) {
    const c1 = await prisma.submission.count({ where: { tenantId: tenantId } });
    const c2 = await prisma.submission.count({ where: { form: { tenantId: tenantId } } });
    const c3 = await prisma.submission.count({ where: { form: { tenantId: tenantId }, createdAt: { gte: startOfMonth } } });
    
    console.log(`Tenant ${tenantId}: Total=${c1}, viaForm=${c2}, thisMonth=${c3}`);
  }
}
main()
