import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Header } from './components/Header';
import { TodoForm } from './components/TodoForm';
import { FilterBar } from './components/FilterBar';
import { TodoList } from './components/TodoList';
import { ErrorBoundary } from './components/ErrorBoundary';
import { useTodos } from './hooks/useTodos';
import type { TodoFilters } from './types/todo';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 5000 },
  },
});

function TodoApp() {
  const [filters, setFilters] = useState<TodoFilters>({
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });

  const { data: todos = [], isLoading, error } = useTodos(filters);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header todos={todos} />
      <main className="max-w-3xl mx-auto px-4 py-6 space-y-4">
        <TodoForm />
        <FilterBar filters={filters} onChange={setFilters} />
        <div aria-live="polite">
          <TodoList todos={todos} isLoading={isLoading} error={error} />
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <TodoApp />
      </ErrorBoundary>
    </QueryClientProvider>
  );
}
