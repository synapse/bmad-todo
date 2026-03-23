import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Header } from '../src/components/Header';
import type { Todo } from '../src/types/todo';

const makeTodo = (overrides: Partial<Todo> = {}): Todo => ({
  id: '1',
  title: 'Test',
  description: null,
  status: 'pending',
  priority: 'medium',
  dueDate: null,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
  ...overrides,
});

describe('Header', () => {
  it('renders app title', () => {
    render(<Header todos={[]} />);
    expect(screen.getByText('BMAD Todo App')).toBeInTheDocument();
  });

  it('does not show count when no todos', () => {
    render(<Header todos={[]} />);
    expect(screen.queryByText(/completed/i)).not.toBeInTheDocument();
  });

  it('shows completed count when todos exist', () => {
    const todos = [
      makeTodo({ id: '1', status: 'completed' }),
      makeTodo({ id: '2', status: 'pending' }),
      makeTodo({ id: '3', status: 'completed' }),
    ];
    render(<Header todos={todos} />);
    expect(screen.getByText('2/3 completed')).toBeInTheDocument();
  });
});
