import fp from 'fastify-plugin';
import { FastifyInstance } from 'fastify';
import fastifyJwt from '@fastify/jwt';
import { env } from '../plugins/env.js';
import { AuthUser } from '../types.js';

declare module 'fastify' {
  interface FastifyRequest {
    user: AuthUser;
  }
}

export default fp(async function jwtPlugin(app: FastifyInstance) {
  app.register(fastifyJwt, { secret: env.JWT_SECRET });

  app.decorate('authenticate', async (request: any, reply: any) => {
    try {
      await request.jwtVerify();
    } catch {
      reply.unauthorized('Invalid or missing token');
    }
  });
});

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (request: any, reply: any) => Promise<void>;
  }
}
