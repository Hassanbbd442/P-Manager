import Fastify from 'fastify';
import cors from '@fastify/cors';
import sensible from '@fastify/sensible';
import jwtPlugin from './auth/jwt.js';
import { env } from './plugins/env.js';
import { authRoutes } from './routes/authRoutes.js';
import { userRoutes } from './routes/userRoutes.js';
import { patientRoutes } from './routes/patientRoutes.js';
import { appointmentRoutes } from './routes/appointmentRoutes.js';
import { visitRoutes } from './routes/visitRoutes.js';
import { auditRoutes } from './routes/auditRoutes.js';

const app = Fastify({ logger: true });

app.register(cors, { origin: env.FRONTEND_URL });
app.register(sensible);
app.register(jwtPlugin);

app.setErrorHandler((error, _request, reply) => {
  if ('issues' in error) {
    return reply.badRequest((error as any).issues);
  }
  app.log.error(error);
  return reply.status(error.statusCode || 500).send({ message: error.message || 'Internal server error' });
});

app.get('/health', async () => ({ ok: true }));
app.register(authRoutes, { prefix: '/api' });
app.register(userRoutes, { prefix: '/api' });
app.register(patientRoutes, { prefix: '/api' });
app.register(appointmentRoutes, { prefix: '/api' });
app.register(visitRoutes, { prefix: '/api' });
app.register(auditRoutes, { prefix: '/api' });

app.listen({ port: env.PORT, host: '0.0.0.0' }).catch((err) => {
  app.log.error(err);
  process.exit(1);
});
