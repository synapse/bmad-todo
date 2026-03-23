import { test, expect } from '@playwright/test';

test.beforeEach(async ({ request }) => {
  const response = await request.get('http://localhost:3001/api/todos');
  const todos = await response.json();
  for (const todo of todos) {
    await request.delete(`http://localhost:3001/api/todos/${todo.id}`);
  }
});

test.describe('Todo App E2E', () => {
  test('shows empty state when no todos exist', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('No todos yet!')).toBeVisible();
    await expect(page.getByText('Create your first todo')).toBeVisible();
  });

  test('creates a new todo', async ({ page }) => {
    await page.goto('/');

    await page.getByLabel(/title/i).fill('Buy groceries');
    await page.getByLabel(/description/i).fill('Milk, eggs, bread');
    await page.getByLabel(/priority/i).selectOption('high');
    await page.getByRole('button', { name: /add todo/i }).click();

    await expect(page.getByText('Buy groceries')).toBeVisible();
    await expect(page.getByText('Milk, eggs, bread')).toBeVisible();
    await expect(page.getByLabel('Priority: high')).toBeVisible();

    await expect(page.getByText('No todos yet!')).not.toBeVisible();
  });

  test('completes a todo by clicking checkbox', async ({ page, request }) => {
    await request.post('http://localhost:3001/api/todos', {
      data: { title: 'Complete me' },
    });

    await page.goto('/');
    await expect(page.getByText('Complete me')).toBeVisible();

    const checkbox = page.getByRole('checkbox', { name: /mark "Complete me"/i });
    await expect(checkbox).toHaveAttribute('aria-checked', 'false');
    await checkbox.click();

    await expect(checkbox).toHaveAttribute('aria-checked', 'true');
  });

  test('edits an existing todo', async ({ page, request }) => {
    await request.post('http://localhost:3001/api/todos', {
      data: { title: 'Edit me', description: 'Original description' },
    });

    await page.goto('/');
    await expect(page.getByText('Edit me')).toBeVisible();

    await page.getByLabel(/edit "Edit me"/i).click();

    const titleInput = page.locator('input[id^="edit-title"]');
    await titleInput.clear();
    await titleInput.fill('Updated title');

    await page.getByRole('button', { name: /save/i }).click();

    await expect(page.getByText('Updated title')).toBeVisible();
    await expect(page.getByText('Edit me')).not.toBeVisible();
  });

  test('deletes a todo with confirmation', async ({ page, request }) => {
    await request.post('http://localhost:3001/api/todos', {
      data: { title: 'Remove this task' },
    });

    await page.goto('/');
    await expect(page.getByText('Remove this task')).toBeVisible();

    await page.getByLabel(/delete "Remove this task"/i).click();
    await expect(page.getByRole('alertdialog')).toBeVisible();

    await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();

    await expect(page.getByText('No todos yet!')).toBeVisible({ timeout: 5000 });
  });

  test('filters todos by status', async ({ page, request }) => {
    await request.post('http://localhost:3001/api/todos', {
      data: { title: 'Pending task' },
    });
    const completedRes = await request.post('http://localhost:3001/api/todos', {
      data: { title: 'Done task' },
    });
    const completedTodo = await completedRes.json();
    await request.put(`http://localhost:3001/api/todos/${completedTodo.id}`, {
      data: { status: 'completed' },
    });

    await page.goto('/');
    await expect(page.getByText('Pending task')).toBeVisible();
    await expect(page.getByText('Done task')).toBeVisible();

    await page.getByRole('button', { name: 'Completed' }).click();
    await expect(page.getByText('Done task')).toBeVisible();
    await expect(page.getByText('Pending task')).not.toBeVisible();

    await page.getByRole('button', { name: 'Pending' }).click();
    await expect(page.getByText('Pending task')).toBeVisible();
    await expect(page.getByText('Done task')).not.toBeVisible();

    await page.getByRole('button', { name: 'All' }).click();
    await expect(page.getByText('Pending task')).toBeVisible();
    await expect(page.getByText('Done task')).toBeVisible();
  });

  test('validates required title on form submission', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /add todo/i }).click();
    await expect(page.getByText(/title is required/i)).toBeVisible();
  });
});
