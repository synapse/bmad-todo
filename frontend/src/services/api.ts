import type { Todo, CreateTodoInput, UpdateTodoInput, TodoFilters } from '../types/todo';

const BASE_URL = import.meta.env.VITE_API_URL || '/api';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {};
  if (options?.body) {
    headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(`${BASE_URL}${url}`, {
    headers,
    ...options,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || `HTTP ${res.status}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  getTodos(filters?: Partial<TodoFilters>): Promise<Todo[]> {
    const params = new URLSearchParams();
    if (filters?.status) params.set('status', filters.status);
    if (filters?.priority) params.set('priority', filters.priority);
    if (filters?.sortBy) params.set('sortBy', filters.sortBy);
    if (filters?.sortOrder) params.set('sortOrder', filters.sortOrder);
    const qs = params.toString();
    return request<Todo[]>(`/todos${qs ? `?${qs}` : ''}`);
  },

  getTodo(id: string): Promise<Todo> {
    return request<Todo>(`/todos/${id}`);
  },

  createTodo(input: CreateTodoInput): Promise<Todo> {
    return request<Todo>('/todos', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  updateTodo(id: string, input: UpdateTodoInput): Promise<Todo> {
    return request<Todo>(`/todos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  },

  deleteTodo(id: string): Promise<void> {
    return request<void>(`/todos/${id}`, { method: 'DELETE' });
  },
};
