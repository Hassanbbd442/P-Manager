import { prisma } from '../db/prisma.js';

export async function audit(actorId: string, entityType: string, entityId: string, action: string, meta?: unknown) {
  await prisma.auditLog.create({
    data: {
      actorId,
      entityType,
      entityId,
      action,
      meta: meta as object | undefined,
    },
  });
}
