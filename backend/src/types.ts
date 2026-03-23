export interface CreateTodoBody {
  title: string;
  description?: string;
  priority?: 'low' | 'medium' | 'high';
  dueDate?: string;
}

export interface UpdateTodoBody {
  title?: string;
  description?: string | null;
  status?: 'pending' | 'completed';
  priority?: 'low' | 'medium' | 'high';
  dueDate?: string | null;
}

export interface TodoQueryParams {
  status?: 'pending' | 'completed';
  priority?: 'low' | 'medium' | 'high';
  sortBy?: 'createdAt' | 'priority' | 'dueDate';
  sortOrder?: 'asc' | 'desc';
}

export const createTodoSchema = {
  type: 'object' as const,
  required: ['title'],
  properties: {
    title: { type: 'string', minLength: 1, maxLength: 200 },
    description: { type: 'string', maxLength: 1000 },
    priority: { type: 'string', enum: ['low', 'medium', 'high'] },
    dueDate: { type: 'string' },
  },
  additionalProperties: false,
};

export const updateTodoSchema = {
  type: 'object' as const,
  properties: {
    title: { type: 'string', minLength: 1, maxLength: 200 },
    description: { type: ['string', 'null'] as const, maxLength: 1000 },
    status: { type: 'string', enum: ['pending', 'completed'] },
    priority: { type: 'string', enum: ['low', 'medium', 'high'] },
    dueDate: { type: ['string', 'null'] as const },
  },
  additionalProperties: false,
};

export const todoQuerySchema = {
  type: 'object' as const,
  properties: {
    status: { type: 'string', enum: ['pending', 'completed'] },
    priority: { type: 'string', enum: ['low', 'medium', 'high'] },
    sortBy: { type: 'string', enum: ['createdAt', 'priority', 'dueDate'] },
    sortOrder: { type: 'string', enum: ['asc', 'desc'] },
  },
  additionalProperties: false,
};
