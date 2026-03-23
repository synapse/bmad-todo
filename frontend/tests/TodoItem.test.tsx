import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TodoItem } from '../src/components/TodoItem';
import { Todo } from '../src/types/todo';

const mockTodo: Todo = {
  id: 'test-1',
  title: 'Test Todo',
  description: 'A test description',
  status: 'pending',
  priority: 'medium',
  dueDate: '2026-12-31',
  createdAt: '2026-03-16T00:00:00.000Z',
  updatedAt: '2026-03-16T00:00:00.000Z',
};

function renderWithQuery(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

describe('TodoItem', () => {
  it('renders todo title and description', () => {
    renderWithQuery(<TodoItem todo={mockTodo} />);
    expect(screen.getByText('Test Todo')).toBeInTheDocument();
    expect(screen.getByText('A test description')).toBeInTheDocument();
  });

  it('renders priority badge', () => {
    renderWithQuery(<TodoItem todo={mockTodo} />);
    expect(screen.getByText('medium')).toBeInTheDocument();
  });

  it('renders due date', () => {
    renderWithQuery(<TodoItem todo={mockTodo} />);
    expect(screen.getByText(/12\/31\/2026/)).toBeInTheDocument();
  });

  it('shows checkbox as unchecked for pending todo', () => {
    renderWithQuery(<TodoItem todo={mockTodo} />);
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toHaveAttribute('aria-checked', 'false');
  });

  it('shows checkbox as checked for completed todo', () => {
    const completedTodo = { ...mockTodo, status: 'completed' as const };
    renderWithQuery(<TodoItem todo={completedTodo} />);
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toHaveAttribute('aria-checked', 'true');
  });

  it('applies strikethrough for completed todo', () => {
    const completedTodo = { ...mockTodo, status: 'completed' as const };
    renderWithQuery(<TodoItem todo={completedTodo} />);
    const title = screen.getByText('Test Todo');
    expect(title.className).toContain('line-through');
  });

  it('shows edit and delete buttons', () => {
    renderWithQuery(<TodoItem todo={mockTodo} />);
    expect(screen.getByLabelText(/edit "Test Todo"/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/delete "Test Todo"/i)).toBeInTheDocument();
  });

  it('enters edit mode when edit button is clicked', async () => {
    const user = userEvent.setup();
    renderWithQuery(<TodoItem todo={mockTodo} />);
    await user.click(screen.getByLabelText(/edit "Test Todo"/i));
    expect(screen.getByDisplayValue('Test Todo')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
  });

  it('shows delete confirmation dialog', async () => {
    const user = userEvent.setup();
    renderWithQuery(<TodoItem todo={mockTodo} />);
    await user.click(screen.getByLabelText(/delete "Test Todo"/i));
    expect(screen.getByText(/are you sure/i)).toBeInTheDocument();
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    const dialog = screen.getByRole('alertdialog');
    expect(dialog.querySelector('button')).toBeTruthy();
  });
});
