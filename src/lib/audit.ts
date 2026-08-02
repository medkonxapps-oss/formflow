import prisma from "@/lib/prisma"
import { logger } from "@/lib/logger"

type AuditLogParams = {
  tenantId: string
  userId?: string
  action: string
  resource?: string
  meta?: Record<string, any>
}

export async function createAuditLog({ tenantId, userId, action, resource, meta }: AuditLogParams) {
  try {
    await prisma.auditLog.create({
      data: {
        tenantId,
        userId,
        action,
        resource,
        meta: meta || {},
      }
    })
  } catch (error) {
    // We log the error but do not throw, to prevent audit logging from breaking main flows
    logger.error("Failed to create audit log", error)
  }
}
