import type { Todo } from '../types/todo';
import { TodoItem } from './TodoItem';
import { EmptyState } from './EmptyState';

interface TodoListProps {
  todos: Todo[];
  isLoading: boolean;
  error: Error | null;
}

export function TodoList({ todos, isLoading, error }: TodoListProps) {
  if (isLoading) {
    return (
      <div className="text-center py-8" aria-live="polite">
        <div className="inline-block w-6 h-6 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" role="status">
          <span className="sr-only">Loading todos...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center" role="alert">
        <p className="text-sm text-red-600">Failed to load todos: {error.message}</p>
      </div>
    );
  }

  if (todos.length === 0) {
    return <EmptyState />;
  }

  return (
    <ul className="space-y-2" aria-label="Todo list">
      {todos.map((todo) => (
        <TodoItem key={todo.id} todo={todo} />
      ))}
    </ul>
  );
}
