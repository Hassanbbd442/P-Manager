import { AppointmentStatus, Role } from '@prisma/client';
import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import dayjs from 'dayjs';
import { stringify } from 'csv-stringify/sync';
import { prisma } from '../db/prisma.js';
import { requireRole } from '../middleware/requireRole.js';
import { audit } from '../services/auditService.js';

const appointmentSchema = z.object({
  patientId: z.string().uuid(),
  clinicianId: z.string().uuid(),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime(),
  reason: z.string().min(3),
});

async function ensureNoConflict(clinicianId: string, startsAt: Date, endsAt: Date, excludeId?: string) {
  const conflict = await prisma.appointment.findFirst({
    where: {
      clinicianId,
      id: excludeId ? { not: excludeId } : undefined,
      status: { not: AppointmentStatus.CANCELLED },
      startsAt: { lt: endsAt },
      endsAt: { gt: startsAt },
    },
  });
  if (conflict) throw new Error('Clinician has a conflicting appointment');
}

export async function appointmentRoutes(app: FastifyInstance) {
  app.get('/appointments/daily', { preHandler: [app.authenticate, requireRole(Role.ADMIN, Role.RECEPTIONIST, Role.CLINICIAN)] }, async (request) => {
    const { date } = z.object({ date: z.string().optional() }).parse(request.query);
    const d = date ? dayjs(date) : dayjs();
    const start = d.startOf('day').toDate();
    const end = d.endOf('day').toDate();

    const whereBase = { startsAt: { gte: start, lte: end } };
    const where = request.user.role === Role.CLINICIAN
      ? { ...whereBase, clinicianId: request.user.id }
      : whereBase;

    return prisma.appointment.findMany({
      where,
      include: {
        patient: true,
        clinician: { select: { id: true, fullName: true } },
      },
      orderBy: { startsAt: 'asc' },
    });
  });

  app.get('/appointments/daily/export', { preHandler: [app.authenticate, requireRole(Role.ADMIN, Role.RECEPTIONIST)] }, async (request, reply) => {
    const { date } = z.object({ date: z.string().optional() }).parse(request.query);
    const d = date ? dayjs(date) : dayjs();
    const start = d.startOf('day').toDate();
    const end = d.endOf('day').toDate();

    const rows = await prisma.appointment.findMany({
      where: { startsAt: { gte: start, lte: end } },
      include: { patient: true, clinician: true },
      orderBy: { startsAt: 'asc' },
    });

    const csv = stringify(rows.map((r) => ({
      time: dayjs(r.startsAt).format('HH:mm'),
      patient: `${r.patient.firstName} ${r.patient.lastName}`,
      clinician: r.clinician.fullName,
      status: r.status,
      reason: r.reason,
    })), { header: true });

    reply.header('Content-Type', 'text/csv');
    reply.header('Content-Disposition', `attachment; filename=appointments-${d.format('YYYY-MM-DD')}.csv`);
    return reply.send(csv);
  });

  app.post('/appointments', { preHandler: [app.authenticate, requireRole(Role.ADMIN, Role.RECEPTIONIST)] }, async (request, reply) => {
    const input = appointmentSchema.parse(request.body);
    const startsAt = new Date(input.startsAt);
    const endsAt = new Date(input.endsAt);
    if (startsAt >= endsAt) return reply.badRequest('Invalid time range');

    await ensureNoConflict(input.clinicianId, startsAt, endsAt);
    const appointment = await prisma.appointment.create({
      data: { ...input, startsAt, endsAt, createdById: request.user.id },
    });
    await audit(request.user.id, 'appointment', appointment.id, 'create', input);
    reply.code(201);
    return appointment;
  });

  app.put('/appointments/:id', { preHandler: [app.authenticate, requireRole(Role.ADMIN, Role.RECEPTIONIST)] }, async (request, reply) => {
    const { id } = z.object({ id: z.string().uuid() }).parse(request.params);
    const input = appointmentSchema.partial().extend({
      status: z.nativeEnum(AppointmentStatus).optional(),
      cancellationReason: z.string().optional(),
    }).parse(request.body);

    const startsAt = input.startsAt ? new Date(input.startsAt) : undefined;
    const endsAt = input.endsAt ? new Date(input.endsAt) : undefined;

    const current = await prisma.appointment.findUniqueOrThrow({ where: { id } });
    const nextStart = startsAt ?? current.startsAt;
    const nextEnd = endsAt ?? current.endsAt;
    const nextClinician = input.clinicianId ?? current.clinicianId;

    await ensureNoConflict(nextClinician, nextStart, nextEnd, id);

    const appointment = await prisma.appointment.update({
      where: { id },
      data: { ...input, startsAt, endsAt },
    });
    await audit(request.user.id, 'appointment', appointment.id, 'update', input);
    return appointment;
  });

  app.post('/appointments/:id/check-in', { preHandler: [app.authenticate, requireRole(Role.ADMIN, Role.RECEPTIONIST)] }, async (request) => {
    const { id } = z.object({ id: z.string().uuid() }).parse(request.params);
    const appointment = await prisma.appointment.update({
      where: { id },
      data: { status: AppointmentStatus.CHECKED_IN, checkedInAt: new Date() },
    });
    await audit(request.user.id, 'appointment', appointment.id, 'check_in');
    return appointment;
  });

  app.post('/appointments/:id/check-out', { preHandler: [app.authenticate, requireRole(Role.ADMIN, Role.RECEPTIONIST)] }, async (request) => {
    const { id } = z.object({ id: z.string().uuid() }).parse(request.params);
    const appointment = await prisma.appointment.update({
      where: { id },
      data: { status: AppointmentStatus.COMPLETED, checkedOutAt: new Date() },
    });
    await audit(request.user.id, 'appointment', appointment.id, 'check_out');
    return appointment;
  });
}
