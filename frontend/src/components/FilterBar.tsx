import type { TodoFilters } from '../types/todo';

interface FilterBarProps {
  filters: TodoFilters;
  onChange: (filters: TodoFilters) => void;
}

const statusOptions = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' },
] as const;

const sortOptions = [
  { value: 'createdAt', label: 'Date Created' },
  { value: 'priority', label: 'Priority' },
  { value: 'dueDate', label: 'Due Date' },
] as const;

export function FilterBar({ filters, onChange }: FilterBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 bg-white rounded-lg border border-gray-200 shadow-sm px-4 py-3">
      <fieldset className="flex items-center gap-1" role="group" aria-label="Filter by status">
        {statusOptions.map((opt) => {
          const isActive = (filters.status || '') === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() =>
                onChange({
                  ...filters,
                  status: opt.value ? (opt.value as 'pending' | 'completed') : undefined,
                })
              }
              className={`px-3 py-1 text-sm rounded-md font-medium transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
              aria-pressed={isActive}
            >
              {opt.label}
            </button>
          );
        })}
      </fieldset>

      <div className="flex items-center gap-2 ml-auto">
        <label htmlFor="sort-select" className="text-sm text-gray-500">
          Sort by
        </label>
        <select
          id="sort-select"
          value={filters.sortBy}
          onChange={(e) =>
            onChange({ ...filters, sortBy: e.target.value as TodoFilters['sortBy'] })
          }
          className="px-2 py-1 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          {sortOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() =>
            onChange({
              ...filters,
              sortOrder: filters.sortOrder === 'asc' ? 'desc' : 'asc',
            })
          }
          className="px-2 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-100 focus:ring-2 focus:ring-blue-500 transition-colors"
          aria-label={`Sort ${filters.sortOrder === 'asc' ? 'descending' : 'ascending'}`}
        >
          {filters.sortOrder === 'asc' ? '↑' : '↓'}
        </button>
      </div>
    </div>
  );
}
