import { Role } from '@prisma/client';
import { FastifyInstance } from 'fastify';
import { requireRole } from '../middleware/requireRole.js';
import { prisma } from '../db/prisma.js';

export async function auditRoutes(app: FastifyInstance) {
  app.get('/audit-logs', { preHandler: [app.authenticate, requireRole(Role.ADMIN)] }, async () => {
    return prisma.auditLog.findMany({
      include: { actor: { select: { id: true, fullName: true, email: true } } },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
  });
}
