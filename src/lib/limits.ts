import prisma from "./prisma";

export const PLAN_LIMITS: Record<string, { maxForms: number; maxSubmissionsPerMonth: number }> = {
  free: {
    maxForms: 3,
    maxSubmissionsPerMonth: 100,
  },
  starter: {
    maxForms: 25,
    maxSubmissionsPerMonth: 2000,
  },
  pro: {
    maxForms: 9999999, // Unlimited
    maxSubmissionsPerMonth: 20000,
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

  // Count all submissions across all user forms for the tenant
  const currentSubmissions = await prisma.submission.count({
    where: {
      tenantId: tenantId,
    },
  });

  return {
    allowed: currentSubmissions < limits.maxSubmissionsPerMonth,
    current: currentSubmissions,
    limit: limits.maxSubmissionsPerMonth,
    plan,
  };
}
