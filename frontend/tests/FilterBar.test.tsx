import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FilterBar } from '../src/components/FilterBar';
import type { TodoFilters } from '../src/types/todo';

const defaultFilters: TodoFilters = {
  sortBy: 'createdAt',
  sortOrder: 'desc',
};

describe('FilterBar', () => {
  it('renders status filter buttons', () => {
    const onChange = vi.fn();
    render(<FilterBar filters={defaultFilters} onChange={onChange} />);
    expect(screen.getByRole('button', { name: 'All' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pending' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Completed' })).toBeInTheDocument();
  });

  it('renders sort dropdown', () => {
    const onChange = vi.fn();
    render(<FilterBar filters={defaultFilters} onChange={onChange} />);
    expect(screen.getByLabelText(/sort by/i)).toBeInTheDocument();
  });

  it('calls onChange when status filter is clicked', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<FilterBar filters={defaultFilters} onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: 'Pending' }));
    expect(onChange).toHaveBeenCalledWith({ ...defaultFilters, status: 'pending' });
  });

  it('calls onChange when Completed filter is clicked', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<FilterBar filters={defaultFilters} onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: 'Completed' }));
    expect(onChange).toHaveBeenCalledWith({ ...defaultFilters, status: 'completed' });
  });

  it('clears status when All is clicked', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<FilterBar filters={{ ...defaultFilters, status: 'pending' }} onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: 'All' }));
    expect(onChange).toHaveBeenCalledWith({ ...defaultFilters, status: undefined });
  });

  it('calls onChange when sort dropdown changes', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<FilterBar filters={defaultFilters} onChange={onChange} />);
    await user.selectOptions(screen.getByLabelText(/sort by/i), 'priority');
    expect(onChange).toHaveBeenCalledWith({ ...defaultFilters, sortBy: 'priority' });
  });

  it('toggles sort order when arrow button is clicked', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<FilterBar filters={defaultFilters} onChange={onChange} />);
    await user.click(screen.getByLabelText(/sort ascending/i));
    expect(onChange).toHaveBeenCalledWith({ ...defaultFilters, sortOrder: 'asc' });
  });

  it('highlights active status filter', () => {
    const onChange = vi.fn();
    render(<FilterBar filters={{ ...defaultFilters, status: 'pending' }} onChange={onChange} />);
    const pendingBtn = screen.getByRole('button', { name: 'Pending' });
    expect(pendingBtn).toHaveAttribute('aria-pressed', 'true');
  });
});
