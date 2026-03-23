import Fastify from 'fastify';
import { BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import { createDb } from './db/index.js';
import { corsPlugin } from './plugins/cors.js';
import { healthRoutes } from './routes/health.js';
import { todoRoutes } from './routes/todos.js';
import * as schema from './db/schema.js';

declare module 'fastify' {
  interface FastifyInstance {
    db: BetterSQLite3Database<typeof schema>;
  }
}

export async function buildApp(dbPath?: string) {
  const app = Fastify({ logger: process.env.NODE_ENV !== 'test' });
  const { db } = createDb(dbPath);

  app.decorate('db', db);

  await app.register(corsPlugin);
  await app.register(healthRoutes);
  await app.register(todoRoutes);

  return app;
}

async function start() {
  const port = Number(process.env.PORT) || 3001;
  const host = process.env.HOST || '0.0.0.0';
  const app = await buildApp();

  try {
    await app.listen({ port, host });
    console.log(`Server running at http://${host}:${port}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

const isDirectRun =
  import.meta.url === `file://${process.argv[1]}` ||
  process.argv[1]?.endsWith('/index.js') ||
  process.argv[1]?.endsWith('/index.ts');

if (isDirectRun) {
  start();
}
