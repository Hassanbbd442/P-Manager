import { Role } from '@prisma/client';
import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { prisma } from '../db/prisma.js';
import { requireRole } from '../middleware/requireRole.js';

const createUserSchema = z.object({
  email: z.string().email(),
  fullName: z.string().min(2),
  password: z.string().min(8),
  role: z.nativeEnum(Role),
});

export async function userRoutes(app: FastifyInstance) {
  app.get('/users', { preHandler: [app.authenticate, requireRole(Role.ADMIN)] }, async () => {
    return prisma.user.findMany({
      select: { id: true, email: true, fullName: true, role: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });
  });

  app.post('/users', { preHandler: [app.authenticate, requireRole(Role.ADMIN)] }, async (request, reply) => {
    const input = createUserSchema.parse(request.body);
    const passwordHash = await bcrypt.hash(input.password, 10);

    const user = await prisma.user.create({
      data: { ...input, passwordHash },
      select: { id: true, email: true, fullName: true, role: true, createdAt: true },
    });

    reply.code(201);
    return user;
  });
}
