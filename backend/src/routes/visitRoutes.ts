import { AppointmentStatus, Role } from '@prisma/client';
import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../db/prisma.js';
import { requireRole } from '../middleware/requireRole.js';
import { audit } from '../services/auditService.js';

const visitSchema = z.object({
  appointmentId: z.string().uuid(),
  notes: z.string().min(3),
  vitals: z.object({
    temperatureC: z.number().min(30).max(45),
    bloodPressureSystolic: z.number().min(50).max(250),
    bloodPressureDiastolic: z.number().min(30).max(200),
    heartRate: z.number().min(30).max(250),
    weightKg: z.number().min(1).max(500),
  }),
});

export async function visitRoutes(app: FastifyInstance) {
  app.post('/visits', { preHandler: [app.authenticate, requireRole(Role.ADMIN, Role.CLINICIAN)] }, async (request, reply) => {
    const input = visitSchema.parse(request.body);
    const appointment = await prisma.appointment.findUniqueOrThrow({ where: { id: input.appointmentId } });

    if (request.user.role === Role.CLINICIAN && appointment.clinicianId !== request.user.id) {
      return reply.forbidden('Can only create visit for assigned appointments');
    }

    const visit = await prisma.visit.create({
      data: {
        appointmentId: appointment.id,
        patientId: appointment.patientId,
        clinicianId: appointment.clinicianId,
        notes: input.notes,
        vitals: { create: input.vitals },
      },
      include: { vitals: true },
    });

    await prisma.appointment.update({ where: { id: appointment.id }, data: { status: AppointmentStatus.IN_PROGRESS } });
    await audit(request.user.id, 'visit', visit.id, 'create', input);
    reply.code(201);
    return visit;
  });
}
