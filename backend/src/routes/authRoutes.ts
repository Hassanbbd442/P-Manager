import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { prisma } from '../db/prisma.js';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export async function authRoutes(app: FastifyInstance) {
  app.post('/auth/login', async (request, reply) => {
    const { email, password } = loginSchema.parse(request.body);
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return reply.unauthorized('Invalid credentials');

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return reply.unauthorized('Invalid credentials');

    const token = await reply.jwtSign({
      id: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
    });

    return { token, user: { id: user.id, email: user.email, role: user.role, fullName: user.fullName } };
  });
}
