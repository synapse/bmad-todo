import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { buildApp } from '../src/index.js';
import { FastifyInstance } from 'fastify';
import fs from 'fs';
import path from 'path';

const TEST_DB = path.join(import.meta.dirname, 'test.db');

let app: FastifyInstance;

beforeAll(async () => {
  app = await buildApp(TEST_DB);
  await app.ready();
});

afterAll(async () => {
  await app.close();
  try {
    fs.unlinkSync(TEST_DB);
    fs.unlinkSync(TEST_DB + '-wal');
    fs.unlinkSync(TEST_DB + '-shm');
  } catch {}
});

beforeEach(async () => {
  const { db } = await import('../src/db/index.js');
  const Database = (await import('better-sqlite3')).default;
  const sqlite = new Database(TEST_DB);
  sqlite.exec('DELETE FROM todos');
  sqlite.close();
});

describe('Health Check', () => {
  it('GET /api/health returns ok status', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/health' });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.status).toBe('ok');
    expect(body.timestamp).toBeDefined();
  });
});

describe('POST /api/todos', () => {
  it('creates a todo with title only', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/todos',
      payload: { title: 'Test todo' },
    });
    expect(res.statusCode).toBe(201);
    const todo = res.json();
    expect(todo.id).toBeDefined();
    expect(todo.title).toBe('Test todo');
    expect(todo.status).toBe('pending');
    expect(todo.priority).toBe('medium');
    expect(todo.createdAt).toBeDefined();
    expect(todo.updatedAt).toBeDefined();
  });

  it('creates a todo with all fields', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/todos',
      payload: {
        title: 'Full todo',
        description: 'A detailed description',
        priority: 'high',
        dueDate: '2026-12-31',
      },
    });
    expect(res.statusCode).toBe(201);
    const todo = res.json();
    expect(todo.title).toBe('Full todo');
    expect(todo.description).toBe('A detailed description');
    expect(todo.priority).toBe('high');
    expect(todo.dueDate).toBe('2026-12-31');
  });

  it('rejects todo without title', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/todos',
      payload: { description: 'No title' },
    });
    expect(res.statusCode).toBe(400);
  });

  it('rejects todo with empty title', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/todos',
      payload: { title: '' },
    });
    expect(res.statusCode).toBe(400);
  });

  it('rejects todo with title exceeding 200 characters', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/todos',
      payload: { title: 'a'.repeat(201) },
    });
    expect(res.statusCode).toBe(400);
  });

  it('rejects todo with invalid priority', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/todos',
      payload: { title: 'Test', priority: 'urgent' },
    });
    expect(res.statusCode).toBe(400);
  });
});

describe('GET /api/todos', () => {
  it('returns empty array when no todos exist', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/todos' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual([]);
  });

  it('returns all todos', async () => {
    await app.inject({ method: 'POST', url: '/api/todos', payload: { title: 'Todo 1' } });
    await app.inject({ method: 'POST', url: '/api/todos', payload: { title: 'Todo 2' } });

    const res = await app.inject({ method: 'GET', url: '/api/todos' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toHaveLength(2);
  });

  it('filters by status', async () => {
    await app.inject({ method: 'POST', url: '/api/todos', payload: { title: 'Pending' } });
    const created = await app.inject({ method: 'POST', url: '/api/todos', payload: { title: 'To complete' } });
    const id = created.json().id;
    await app.inject({ method: 'PUT', url: `/api/todos/${id}`, payload: { status: 'completed' } });

    const res = await app.inject({ method: 'GET', url: '/api/todos?status=completed' });
    expect(res.statusCode).toBe(200);
    const todos = res.json();
    expect(todos).toHaveLength(1);
    expect(todos[0].status).toBe('completed');
  });

  it('filters by priority', async () => {
    await app.inject({ method: 'POST', url: '/api/todos', payload: { title: 'High', priority: 'high' } });
    await app.inject({ method: 'POST', url: '/api/todos', payload: { title: 'Low', priority: 'low' } });

    const res = await app.inject({ method: 'GET', url: '/api/todos?priority=high' });
    expect(res.statusCode).toBe(200);
    const todos = res.json();
    expect(todos).toHaveLength(1);
    expect(todos[0].priority).toBe('high');
  });
});

describe('GET /api/todos/:id', () => {
  it('returns a single todo by id', async () => {
    const created = await app.inject({ method: 'POST', url: '/api/todos', payload: { title: 'Find me' } });
    const id = created.json().id;

    const res = await app.inject({ method: 'GET', url: `/api/todos/${id}` });
    expect(res.statusCode).toBe(200);
    expect(res.json().title).toBe('Find me');
  });

  it('returns 404 for non-existent todo', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/todos/nonexistent' });
    expect(res.statusCode).toBe(404);
  });
});

describe('PUT /api/todos/:id', () => {
  it('updates todo fields', async () => {
    const created = await app.inject({ method: 'POST', url: '/api/todos', payload: { title: 'Original' } });
    const id = created.json().id;

    const res = await app.inject({
      method: 'PUT',
      url: `/api/todos/${id}`,
      payload: { title: 'Updated', priority: 'high' },
    });
    expect(res.statusCode).toBe(200);
    const todo = res.json();
    expect(todo.title).toBe('Updated');
    expect(todo.priority).toBe('high');
  });

  it('updates todo status to completed', async () => {
    const created = await app.inject({ method: 'POST', url: '/api/todos', payload: { title: 'Toggle me' } });
    const id = created.json().id;

    const res = await app.inject({
      method: 'PUT',
      url: `/api/todos/${id}`,
      payload: { status: 'completed' },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().status).toBe('completed');
  });

  it('updates updatedAt on change', async () => {
    const created = await app.inject({ method: 'POST', url: '/api/todos', payload: { title: 'Timestamp' } });
    const id = created.json().id;
    const originalUpdatedAt = created.json().updatedAt;

    await new Promise((resolve) => setTimeout(resolve, 10));

    const res = await app.inject({
      method: 'PUT',
      url: `/api/todos/${id}`,
      payload: { title: 'Changed' },
    });
    expect(res.json().updatedAt).not.toBe(originalUpdatedAt);
  });

  it('returns 404 for non-existent todo', async () => {
    const res = await app.inject({
      method: 'PUT',
      url: '/api/todos/nonexistent',
      payload: { title: 'Nope' },
    });
    expect(res.statusCode).toBe(404);
  });
});

describe('DELETE /api/todos/:id', () => {
  it('deletes a todo', async () => {
    const created = await app.inject({ method: 'POST', url: '/api/todos', payload: { title: 'Delete me' } });
    const id = created.json().id;

    const res = await app.inject({ method: 'DELETE', url: `/api/todos/${id}` });
    expect(res.statusCode).toBe(204);

    const check = await app.inject({ method: 'GET', url: `/api/todos/${id}` });
    expect(check.statusCode).toBe(404);
  });

  it('returns 404 for non-existent todo', async () => {
    const res = await app.inject({ method: 'DELETE', url: '/api/todos/nonexistent' });
    expect(res.statusCode).toBe(404);
  });
});
