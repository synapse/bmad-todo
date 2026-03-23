import { FastifyInstance } from 'fastify';
import { eq, and, asc, desc } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import { todos } from '../db/schema.js';
import {
  CreateTodoBody,
  UpdateTodoBody,
  TodoQueryParams,
  createTodoSchema,
  updateTodoSchema,
  todoQuerySchema,
} from '../types.js';

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

export async function todoRoutes(app: FastifyInstance) {
  app.get<{ Querystring: TodoQueryParams }>(
    '/api/todos',
    { schema: { querystring: todoQuerySchema } },
    async (request) => {
      const { status, priority, sortBy, sortOrder } = request.query;
      const conditions = [];

      if (status) conditions.push(eq(todos.status, status));
      if (priority) conditions.push(eq(todos.priority, priority));

      const where = conditions.length > 0 ? and(...conditions) : undefined;

      let orderBy;
      const direction = sortOrder === 'desc' ? desc : asc;
      switch (sortBy) {
        case 'priority':
          orderBy = direction(todos.priority);
          break;
        case 'dueDate':
          orderBy = direction(todos.dueDate);
          break;
        default:
          orderBy = direction(todos.createdAt);
      }

      const result = await app.db.select().from(todos).where(where).orderBy(orderBy);

      if (sortBy === 'priority') {
        result.sort((a, b) => {
          const aOrder = PRIORITY_ORDER[a.priority as keyof typeof PRIORITY_ORDER];
          const bOrder = PRIORITY_ORDER[b.priority as keyof typeof PRIORITY_ORDER];
          return sortOrder === 'desc' ? bOrder - aOrder : aOrder - bOrder;
        });
      }

      return result;
    },
  );

  app.get<{ Params: { id: string } }>('/api/todos/:id', async (request, reply) => {
    const { id } = request.params;
    const result = await app.db.select().from(todos).where(eq(todos.id, id));

    if (result.length === 0) {
      return reply.status(404).send({ statusCode: 404, error: 'Not Found', message: 'Todo not found' });
    }

    return result[0];
  });

  app.post<{ Body: CreateTodoBody }>(
    '/api/todos',
    { schema: { body: createTodoSchema } },
    async (request, reply) => {
      const { title, description, priority, dueDate } = request.body;
      const now = new Date().toISOString();
      const newTodo = {
        id: nanoid(),
        title,
        description: description ?? null,
        status: 'pending' as const,
        priority: (priority ?? 'medium') as 'low' | 'medium' | 'high',
        dueDate: dueDate ?? null,
        createdAt: now,
        updatedAt: now,
      };

      await app.db.insert(todos).values(newTodo);
      return reply.status(201).send(newTodo);
    },
  );

  app.put<{ Params: { id: string }; Body: UpdateTodoBody }>(
    '/api/todos/:id',
    { schema: { body: updateTodoSchema } },
    async (request, reply) => {
      const { id } = request.params;
      const existing = await app.db.select().from(todos).where(eq(todos.id, id));

      if (existing.length === 0) {
        return reply.status(404).send({ statusCode: 404, error: 'Not Found', message: 'Todo not found' });
      }

      const updates = {
        ...request.body,
        updatedAt: new Date().toISOString(),
      };

      await app.db.update(todos).set(updates).where(eq(todos.id, id));
      const updated = await app.db.select().from(todos).where(eq(todos.id, id));
      return updated[0];
    },
  );

  app.delete<{ Params: { id: string } }>('/api/todos/:id', async (request, reply) => {
    const { id } = request.params;
    const existing = await app.db.select().from(todos).where(eq(todos.id, id));

    if (existing.length === 0) {
      return reply.status(404).send({ statusCode: 404, error: 'Not Found', message: 'Todo not found' });
    }

    await app.db.delete(todos).where(eq(todos.id, id));
    return reply.status(204).send();
  });
}
