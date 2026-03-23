import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TodoForm } from '../src/components/TodoForm';

function renderWithQuery(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

describe('TodoForm', () => {
  it('renders all form fields', () => {
    renderWithQuery(<TodoForm />);
    expect(screen.getByLabelText(/title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/priority/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/due date/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /add todo/i })).toBeInTheDocument();
  });

  it('shows validation error when submitting empty title', async () => {
    const user = userEvent.setup();
    renderWithQuery(<TodoForm />);

    await user.click(screen.getByRole('button', { name: /add todo/i }));
    expect(screen.getByText(/title is required/i)).toBeInTheDocument();
  });

  it('allows entering text in all fields', async () => {
    const user = userEvent.setup();
    renderWithQuery(<TodoForm />);

    const titleInput = screen.getByLabelText(/title/i);
    await user.type(titleInput, 'My new todo');
    expect(titleInput).toHaveValue('My new todo');

    const descInput = screen.getByLabelText(/description/i);
    await user.type(descInput, 'Some description');
    expect(descInput).toHaveValue('Some description');
  });

  it('has correct default priority', () => {
    renderWithQuery(<TodoForm />);
    expect(screen.getByLabelText(/priority/i)).toHaveValue('medium');
  });
});
