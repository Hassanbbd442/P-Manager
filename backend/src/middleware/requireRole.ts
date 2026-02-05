import { Role } from '@prisma/client';
import { FastifyReply, FastifyRequest } from 'fastify';

export function requireRole(...roles: Role[]) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    if (!roles.includes(request.user.role)) {
      return reply.forbidden('Insufficient permissions');
    }
  };
}
