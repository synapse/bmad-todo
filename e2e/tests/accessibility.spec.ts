import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.beforeEach(async ({ request }) => {
  const response = await request.get('http://localhost:3001/api/todos');
  const todos = await response.json();
  for (const todo of todos) {
    await request.delete(`http://localhost:3001/api/todos/${todo.id}`);
  }
});

test.describe('Accessibility', () => {
  test('empty state has no critical accessibility violations', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('No todos yet!')).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    const critical = results.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    );
    expect(critical).toHaveLength(0);
  });

  test('page with todos has no critical accessibility violations', async ({ page, request }) => {
    await request.post('http://localhost:3001/api/todos', {
      data: { title: 'Accessible todo', priority: 'high', dueDate: '2026-12-31' },
    });
    await request.post('http://localhost:3001/api/todos', {
      data: { title: 'Completed todo', description: 'Done' },
    });

    await page.goto('/');
    await expect(page.getByText('Accessible todo')).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    const critical = results.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    );
    expect(critical).toHaveLength(0);
  });
});
