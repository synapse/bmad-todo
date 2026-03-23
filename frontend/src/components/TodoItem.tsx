import { useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import type { Todo } from '../types/todo';
import { useUpdateTodo, useDeleteTodo } from '../hooks/useTodos';
import { ConfirmDialog } from './ConfirmDialog';

interface TodoItemProps {
  todo: Todo;
}

const priorityStyles = {
  high: 'bg-red-100 text-red-700',
  medium: 'bg-amber-100 text-amber-700',
  low: 'bg-green-100 text-green-700',
};

export function TodoItem({ todo }: TodoItemProps) {
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);
  const [editDescription, setEditDescription] = useState(todo.description || '');
  const [editPriority, setEditPriority] = useState(todo.priority);
  const [editDueDate, setEditDueDate] = useState(todo.dueDate || '');
  const [showDelete, setShowDelete] = useState(false);

  const updateTodo = useUpdateTodo();
  const deleteTodo = useDeleteTodo();

  const isCompleted = todo.status === 'completed';

  const handleToggle = () => {
    updateTodo.mutate({
      id: todo.id,
      input: { status: isCompleted ? 'pending' : 'completed' },
    });
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!editTitle.trim()) return;
    updateTodo.mutate(
      {
        id: todo.id,
        input: {
          title: editTitle.trim(),
          description: editDescription.trim() || null,
          priority: editPriority,
          dueDate: editDueDate || null,
        },
      },
      { onSuccess: () => setEditing(false) },
    );
  };

  const handleDelete = () => {
    deleteTodo.mutate(todo.id, { onSuccess: () => setShowDelete(false) });
  };

  const handleEditKeyDown = (e: KeyboardEvent<HTMLFormElement>) => {
    if (e.key === 'Escape') {
      setEditing(false);
      setEditTitle(todo.title);
      setEditDescription(todo.description || '');
      setEditPriority(todo.priority);
      setEditDueDate(todo.dueDate || '');
    }
  };

  const isOverdue = todo.dueDate && !isCompleted && new Date(todo.dueDate) < new Date();

  if (editing) {
    return (
      <li className="bg-white rounded-lg border border-blue-300 shadow-sm p-4">
        <form onSubmit={handleSave} onKeyDown={handleEditKeyDown} className="space-y-3">
          <div>
            <label htmlFor={`edit-title-${todo.id}`} className="block text-sm font-medium text-gray-700 mb-1">
              Title
            </label>
            <input
              id={`edit-title-${todo.id}`}
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              maxLength={200}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              autoFocus
            />
          </div>
          <div>
            <label htmlFor={`edit-desc-${todo.id}`} className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              id={`edit-desc-${todo.id}`}
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              maxLength={1000}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm resize-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="flex gap-3">
            <div className="flex-1">
              <label htmlFor={`edit-priority-${todo.id}`} className="block text-sm font-medium text-gray-700 mb-1">
                Priority
              </label>
              <select
                id={`edit-priority-${todo.id}`}
                value={editPriority}
                onChange={(e) => setEditPriority(e.target.value as 'low' | 'medium' | 'high')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="flex-1">
              <label htmlFor={`edit-due-${todo.id}`} className="block text-sm font-medium text-gray-700 mb-1">
                Due Date
              </label>
              <input
                id={`edit-due-${todo.id}`}
                type="date"
                value={editDueDate}
                onChange={(e) => setEditDueDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!editTitle.trim() || updateTodo.isPending}
              className="px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:opacity-50 transition-colors"
            >
              {updateTodo.isPending ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li
      className={`bg-white rounded-lg border border-gray-200 shadow-sm p-4 flex items-start gap-3 transition-opacity ${
        isCompleted ? 'opacity-60' : ''
      }`}
    >
      <button
        type="button"
        role="checkbox"
        aria-checked={isCompleted}
        aria-label={`Mark "${todo.title}" as ${isCompleted ? 'pending' : 'completed'}`}
        onClick={handleToggle}
        className="mt-0.5 flex-shrink-0 w-5 h-5 rounded border-2 border-gray-300 flex items-center justify-center hover:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-colors"
      >
        {isCompleted && (
          <svg className="w-3 h-3 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clipRule="evenodd"
            />
          </svg>
        )}
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`text-base font-semibold ${isCompleted ? 'line-through text-gray-500' : 'text-gray-900'}`}>
            {todo.title}
          </span>
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${priorityStyles[todo.priority]}`}
            aria-label={`Priority: ${todo.priority}`}
          >
            {todo.priority}
          </span>
        </div>
        {todo.description && (
          <p className="mt-1 text-sm text-gray-500 line-clamp-2">{todo.description}</p>
        )}
        {todo.dueDate && (
          <p className={`mt-1 text-xs ${isOverdue ? 'text-red-600 font-medium' : 'text-gray-600'}`}>
            {isOverdue ? 'Overdue: ' : 'Due: '}
            {new Date(todo.dueDate).toLocaleDateString()}
          </p>
        )}
      </div>

      <div className="flex gap-1 flex-shrink-0">
        <button
          type="button"
          onClick={() => setEditing(true)}
          aria-label={`Edit "${todo.title}"`}
          className="p-1.5 text-gray-400 hover:text-blue-600 rounded-md hover:bg-gray-100 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => setShowDelete(true)}
          aria-label={`Delete "${todo.title}"`}
          className="p-1.5 text-gray-400 hover:text-red-600 rounded-md hover:bg-gray-100 focus:ring-2 focus:ring-red-500 focus:outline-none transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>

      <ConfirmDialog
        open={showDelete}
        title="Delete Todo"
        message={`Are you sure you want to delete "${todo.title}"? This action cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setShowDelete(false)}
      />
    </li>
  );
}
