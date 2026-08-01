import prisma from "./prisma";

export const PLAN_LIMITS: Record<string, { maxForms: number; maxSubmissionsPerMonth: number }> = {
  free: {
    maxForms: 3,
    maxSubmissionsPerMonth: 100,
  },
  pro: {
    maxForms: 10,
    maxSubmissionsPerMonth: 1000,
  },
  agency: {
    maxForms: 9999999, // Unlimited
    maxSubmissionsPerMonth: 9999999, // Unlimited
  },
};

export async function checkFormCreationLimit(tenantId: string): Promise<{ allowed: boolean; current: number; limit: number; plan: string }> {
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
    select: { plan: true, _count: { select: { forms: true } } },
  });

  if (!tenant) throw new Error("Tenant not found");

  const plan = tenant.plan || "free";
  const limits = PLAN_LIMITS[plan] || PLAN_LIMITS.free;
  const currentForms = tenant._count.forms;

  return {
    allowed: currentForms < limits.maxForms,
    current: currentForms,
    limit: limits.maxForms,
    plan,
  };
}

export async function checkSubmissionLimit(tenantId: string): Promise<{ allowed: boolean; current: number; limit: number; plan: string }> {
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
    select: { plan: true },
  });

  if (!tenant) throw new Error("Tenant not found");

  const plan = tenant.plan || "free";
  const limits = PLAN_LIMITS[plan] || PLAN_LIMITS.free;

  // Calculate start of current month
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  // Count submissions for all forms belonging to this tenant in the current month
  const currentSubmissions = await prisma.submission.count({
    where: {
      form: { tenantId },
      createdAt: { gte: startOfMonth },
    },
  });

  return {
    allowed: currentSubmissions < limits.maxSubmissionsPerMonth,
    current: currentSubmissions,
    limit: limits.maxSubmissionsPerMonth,
    plan,
  };
}
