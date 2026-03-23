import type { Todo } from '../types/todo';

interface HeaderProps {
  todos: Todo[];
}

export function Header({ todos }: HeaderProps) {
  const completed = todos.filter((t) => t.status === 'completed').length;
  const total = todos.length;

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">BMAD Todo App</h1>
        {total > 0 && (
          <span className="text-sm text-gray-500" aria-label={`${completed} of ${total} todos completed`}>
            {completed}/{total} completed
          </span>
        )}
      </div>
    </header>
  );
}
