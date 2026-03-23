import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TodoList } from '../src/components/TodoList';
import { Todo } from '../src/types/todo';

const mockTodos: Todo[] = [
  {
    id: '1',
    title: 'First todo',
    description: null,
    status: 'pending',
    priority: 'high',
    dueDate: null,
    createdAt: '2026-03-16T00:00:00.000Z',
    updatedAt: '2026-03-16T00:00:00.000Z',
  },
  {
    id: '2',
    title: 'Second todo',
    description: 'With description',
    status: 'completed',
    priority: 'low',
    dueDate: '2026-06-01',
    createdAt: '2026-03-15T00:00:00.000Z',
    updatedAt: '2026-03-15T00:00:00.000Z',
  },
];

function renderWithQuery(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

describe('TodoList', () => {
  it('shows loading spinner when loading', () => {
    renderWithQuery(<TodoList todos={[]} isLoading={true} error={null} />);
    expect(screen.getByText(/loading todos/i)).toBeInTheDocument();
  });

  it('shows error message on error', () => {
    renderWithQuery(
      <TodoList todos={[]} isLoading={false} error={new Error('Network error')} />,
    );
    expect(screen.getByText(/failed to load todos/i)).toBeInTheDocument();
    expect(screen.getByText(/network error/i)).toBeInTheDocument();
  });

  it('shows empty state when no todos', () => {
    renderWithQuery(<TodoList todos={[]} isLoading={false} error={null} />);
    expect(screen.getByText(/no todos yet/i)).toBeInTheDocument();
  });

  it('renders todo items', () => {
    renderWithQuery(<TodoList todos={mockTodos} isLoading={false} error={null} />);
    expect(screen.getByText('First todo')).toBeInTheDocument();
    expect(screen.getByText('Second todo')).toBeInTheDocument();
  });

  it('renders the list with correct role', () => {
    renderWithQuery(<TodoList todos={mockTodos} isLoading={false} error={null} />);
    expect(screen.getByRole('list', { name: /todo list/i })).toBeInTheDocument();
  });
});
