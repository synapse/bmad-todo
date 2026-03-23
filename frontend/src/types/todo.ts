export interface Todo {
  id: string;
  title: string;
  description: string | null;
  status: 'pending' | 'completed';
  priority: 'low' | 'medium' | 'high';
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTodoInput {
  title: string;
  description?: string;
  priority?: 'low' | 'medium' | 'high';
  dueDate?: string;
}

export interface UpdateTodoInput {
  title?: string;
  description?: string | null;
  status?: 'pending' | 'completed';
  priority?: 'low' | 'medium' | 'high';
  dueDate?: string | null;
}

export interface TodoFilters {
  status?: 'pending' | 'completed';
  priority?: 'low' | 'medium' | 'high';
  sortBy: 'createdAt' | 'priority' | 'dueDate';
  sortOrder: 'asc' | 'desc';
}
