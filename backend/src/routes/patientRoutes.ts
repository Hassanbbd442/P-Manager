import { Role } from '@prisma/client';
import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../db/prisma.js';
import { requireRole } from '../middleware/requireRole.js';
import { audit } from '../services/auditService.js';

const patientSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  dateOfBirth: z.string().datetime(),
  phone: z.string().min(7),
  email: z.string().email().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
});

export async function patientRoutes(app: FastifyInstance) {
  app.get('/patients', { preHandler: [app.authenticate, requireRole(Role.ADMIN, Role.RECEPTIONIST, Role.CLINICIAN)] }, async (request) => {
    const query = z.object({ q: z.string().optional() }).parse(request.query);
    return prisma.patient.findMany({
      where: query.q
        ? {
            OR: [
              { firstName: { contains: query.q, mode: 'insensitive' } },
              { lastName: { contains: query.q, mode: 'insensitive' } },
              { phone: { contains: query.q, mode: 'insensitive' } },
            ],
          }
        : undefined,
      orderBy: { createdAt: 'desc' },
    });
  });

  app.post('/patients', { preHandler: [app.authenticate, requireRole(Role.ADMIN, Role.RECEPTIONIST)] }, async (request, reply) => {
    const input = patientSchema.parse(request.body);
    const patient = await prisma.patient.create({ data: { ...input, dateOfBirth: new Date(input.dateOfBirth) } });
    await audit(request.user.id, 'patient', patient.id, 'create', input);
    reply.code(201);
    return patient;
  });

  app.put('/patients/:id', { preHandler: [app.authenticate, requireRole(Role.ADMIN, Role.RECEPTIONIST)] }, async (request) => {
    const { id } = z.object({ id: z.string().uuid() }).parse(request.params);
    const input = patientSchema.partial().parse(request.body);
    const patient = await prisma.patient.update({
      where: { id },
      data: {
        ...input,
        dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth) : undefined,
      },
    });
    await audit(request.user.id, 'patient', patient.id, 'update', input);
    return patient;
  });

  app.get('/patients/:id', { preHandler: [app.authenticate, requireRole(Role.ADMIN, Role.RECEPTIONIST, Role.CLINICIAN)] }, async (request) => {
    const { id } = z.object({ id: z.string().uuid() }).parse(request.params);
    return prisma.patient.findUniqueOrThrow({
      where: { id },
      include: {
        visits: { include: { vitals: true, clinician: { select: { id: true, fullName: true } } }, orderBy: { createdAt: 'desc' } },
      },
    });
  });
}
